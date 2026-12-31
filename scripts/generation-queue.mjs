import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import assert from "node:assert/strict";

const ROOT = process.cwd();
const DEFAULT_MANIFEST = path.join(ROOT, "docs/review/production-200-manifest.json");
const PUBLIC_IMAGES_DIR = path.join(ROOT, "public/images/drawings");
const STAGING_DIR = path.join(ROOT, "staging");

const BASE_BACKOFF_SECONDS = [30, 90, 180];
const MAX_TRANSIENT_RETRIES = 3;
const SUCCESSES_TO_RAMP = 3;
const MAX_CONCURRENCY = 2;
const CIRCUIT_BREAKER_THRESHOLD = 3;
const CIRCUIT_BREAKER_BASE_MS = 15 * 60 * 1000;
const CIRCUIT_BREAKER_MAX_MS = 60 * 60 * 1000;
const DEFAULT_QUOTA_COOLDOWN_MS = 4 * 60 * 60 * 1000;
const PRIORITY_FIRST_ID = "potted-cactus";

function writeFileAtomic(targetPath, content) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, content, "utf8");
  fs.renameSync(tmpPath, targetPath);
}

/**
 * Parses Retry-After / reset duration strings such as:
 * - "120" (seconds)
 * - "4h54m4s"
 * - "retry in 45s" / "try again in 12m"
 * - HTTP date string
 */
export function parseRetryAfterMs(input, nowMs = Date.now()) {
  if (input == null) return null;
  const raw = String(input).trim();
  if (!raw) return null;

  if (/^\d+(\.\d+)?$/.test(raw)) {
    return Math.round(Number(raw) * 1000);
  }

  // Compound Go/Google duration e.g. 4h54m4s
  const compound = raw.match(/(?:(\d+)h)?(?:(\d+)m)?(?:(\d+(?:\.\d+)?)s)?/i);
  if (compound && (compound[1] || compound[2] || compound[3]) && /^\s*(\d+h)?(\d+m)?(\d+(\.\d+)?s)?\s*$/i.test(raw)) {
    const h = Number(compound[1] || 0);
    const m = Number(compound[2] || 0);
    const s = Number(compound[3] || 0);
    return Math.round((h * 3600 + m * 60 + s) * 1000);
  }

  const prose = raw.match(/(?:retry|reset|try again)\s+(?:after|in)\s+(?:(\d+)\s*h(?:ours?)?\s*)?(?:(\d+)\s*m(?:in(?:ute)?s?)?\s*)?(?:(\d+)\s*s(?:ec(?:ond)?s?)?)?/i);
  if (prose && (prose[1] || prose[2] || prose[3])) {
    const h = Number(prose[1] || 0);
    const m = Number(prose[2] || 0);
    const s = Number(prose[3] || 0);
    return Math.round((h * 3600 + m * 60 + s) * 1000);
  }

  const parsedDate = Date.parse(raw);
  if (!Number.isNaN(parsedDate) && parsedDate > nowMs) {
    return parsedDate - nowMs;
  }

  return null;
}

/**
 * Classifies provider failures into 7 explicit categories.
 * Crucially, HTTP 503 server capacity errors are NEVER treated as daily quota exhaustion.
 */
export function classifyError(errorMessage = "", httpStatus = null, retryAfterHeader = null, nowMs = Date.now()) {
  const msg = String(errorMessage || "");
  const lower = msg.toLowerCase();
  const status = httpStatus != null ? Number(httpStatus) : (() => {
    const match = msg.match(/\b(?:http|status|code)\s*[:=]?\s*(400|401|403|404|405|408|429|500|501|502|503|504)\b/i);
    return match ? Number(match[1]) : null;
  })();
  const retryAfterMs = parseRetryAfterMs(retryAfterHeader, nowMs) ?? parseRetryAfterMs(msg, nowMs);

  // 4. Authentication / authorization failures
  if (
    status === 401 ||
    status === 403 ||
    /\b(unauthenticated|unauthorized|permission_denied|invalid api key|api key not valid|forbidden)\b/i.test(lower)
  ) {
    return { errorClass: "auth_error", retryable: false, haltQueue: true, retryAfterMs, httpStatus: status };
  }

  // 7. Unsupported operations / unknown model
  if (
    status === 404 ||
    status === 405 ||
    status === 501 ||
    /\b(unimplemented|unsupported|not supported|model not found|unknown model|method not allowed)\b/i.test(lower)
  ) {
    return { errorClass: "unsupported_operation", retryable: false, haltQueue: true, retryAfterMs, httpStatus: status };
  }

  // 5. Invalid requests / safety / malformed prompts
  if (
    status === 400 ||
    /\b(invalid_argument|invalid request|malformed|safety|content policy|blocked by safety|bad request)\b/i.test(lower)
  ) {
    return { errorClass: "invalid_request", retryable: false, haltQueue: false, retryAfterMs, httpStatus: status };
  }

  // 3. Explicit daily/plan quota exhaustion vs 2. Short-window rate limit
  // Checked BEFORE capacity_unavailable because HTTP 429 quota messages may say "exhausted your capacity on this model".
  const hasExplicitQuotaExhaustion =
    /\b(daily quota|quota exhausted|quota exceeded|exhausted.*quota|billing|plan limit|per day|quota will reset)\b/i.test(lower) ||
    ((status === 429 || lower.includes("resource_exhausted")) && (retryAfterMs != null && retryAfterMs >= 10 * 60 * 1000));

  if (hasExplicitQuotaExhaustion) {
    return {
      errorClass: "quota_exhausted",
      retryable: false,
      haltQueue: true,
      retryAfterMs: retryAfterMs ?? DEFAULT_QUOTA_COOLDOWN_MS,
      httpStatus: status ?? 429,
    };
  }

  // 1. Temporary server capacity errors (NEVER daily quota exhaustion)
  if (
    status === 503 ||
    /\b(no capacity available|capacity|overloaded|server busy|temporarily unavailable|unavailable)\b/i.test(lower)
  ) {
    return { errorClass: "capacity_unavailable", retryable: true, haltQueue: false, retryAfterMs, httpStatus: status ?? 503 };
  }

  if (
    status === 429 ||
    /\b(rate limit|too many requests|requests per minute|resource_exhausted|throttl)/i.test(lower)
  ) {
    return { errorClass: "rate_limit", retryable: true, haltQueue: false, retryAfterMs, httpStatus: status ?? 429 };
  }

  // 6. Network timeouts & transient transport errors
  if (
    status === 408 ||
    status === 502 ||
    status === 504 ||
    /\b(etimedout|econnreset|econnrefused|enotfound|eai_again|timeout|timed out|socket hang up|fetch failed|network error|bad gateway|gateway timeout)\b/i.test(lower)
  ) {
    return { errorClass: "network_timeout", retryable: true, haltQueue: false, retryAfterMs, httpStatus: status };
  }

  // Fallback: conservative non-quota transient capacity classification if HTTP 5xx, otherwise invalid/manual
  if (status != null && status >= 500) {
    return { errorClass: "capacity_unavailable", retryable: true, haltQueue: false, retryAfterMs, httpStatus: status };
  }
  return { errorClass: "invalid_request", retryable: false, haltQueue: false, retryAfterMs, httpStatus: status };
}

/**
 * Bounded exponential backoff with +-15% jitter:
 * Retry 1: ~30s, Retry 2: ~90s, Retry 3: ~180s.
 * Always respects provider-supplied Retry-After when longer.
 */
export function computeRetryDelayMs(transientAttemptNumber, retryAfterMs = null, rng = Math.random) {
  const idx = Math.max(0, Math.min(BASE_BACKOFF_SECONDS.length - 1, transientAttemptNumber - 1));
  const baseMs = BASE_BACKOFF_SECONDS[idx] * 1000;
  const jitterFactor = 0.85 + rng() * 0.30; // +-15%
  const jitteredMs = Math.round(baseMs * jitterFactor);
  if (retryAfterMs != null && retryAfterMs > jitteredMs) {
    return retryAfterMs;
  }
  return jitteredMs;
}

function defaultOrchestrationState() {
  return {
    provider: "gemini-nano-banana-3",
    priorityFirstId: PRIORITY_FIRST_ID,
    currentConcurrency: 1,
    maxConcurrency: MAX_CONCURRENCY,
    successesToRamp: SUCCESSES_TO_RAMP,
    consecutiveSuccesses: 0,
    consecutiveCapacityErrors: 0,
    retryPolicy: {
      baseBackoffSeconds: BASE_BACKOFF_SECONDS,
      jitterFraction: 0.15,
      maxTransientRetries: MAX_TRANSIENT_RETRIES,
    },
    circuitBreaker: {
      state: "closed", // closed | open | half-open
      threshold: CIRCUIT_BREAKER_THRESHOLD,
      tripCount: 0,
      openUntil: null,
      lastTrippedAt: null,
    },
    quotaCooldownUntil: null,
    haltedReason: null,
    lastUpdatedAt: null,
  };
}

function ensureItemFields(item) {
  const isPublished = item.status === "published";
  const isStaged = item.status === "awaiting-review";
  if (item.generationStatus == null) {
    item.generationStatus = isPublished || isStaged ? "completed" : "pending";
  }
  if (item.attemptCount == null) item.attemptCount = isPublished || isStaged ? 1 : 0;
  if (item.transientRetryCount == null) item.transientRetryCount = 0;
  if (!("lastError" in item)) item.lastError = null;
  if (!("lastErrorClass" in item)) item.lastErrorClass = null;
  if (!("lastAttemptAt" in item)) item.lastAttemptAt = null;
  if (!("nextEligibleRetryAt" in item)) item.nextEligibleRetryAt = null;
  if (item.qaStatus == null) {
    item.qaStatus = isPublished ? "approved" : (isStaged ? "pending-review" : "not-started");
  }
  if (item.integrationStatus == null) {
    item.integrationStatus = isPublished ? "published" : (isStaged ? "awaiting-review" : "not-started");
  }
  return item;
}

export function loadManifest(manifestPath = DEFAULT_MANIFEST) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  manifest.orchestration = {
    ...defaultOrchestrationState(),
    ...(manifest.orchestration || {}),
    retryPolicy: {
      ...defaultOrchestrationState().retryPolicy,
      ...(manifest.orchestration?.retryPolicy || {}),
    },
    circuitBreaker: {
      ...defaultOrchestrationState().circuitBreaker,
      ...(manifest.orchestration?.circuitBreaker || {}),
    },
  };
  for (const item of manifest.items || []) {
    ensureItemFields(item);
  }
  return manifest;
}

export function saveManifest(manifest, manifestPath = DEFAULT_MANIFEST, nowIso = new Date().toISOString()) {
  manifest.orchestration.lastUpdatedAt = nowIso;
  writeFileAtomic(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
}

function getPublishedIds() {
  const ids = new Set();
  const dir = path.join(ROOT, "src/data/drawings");
  if (!fs.existsSync(dir)) return ids;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".json")) continue;
    for (const d of JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))) {
      ids.add(d.id);
    }
  }
  return ids;
}

export function findExistingArtifact(item, opts = {}) {
  const pubDir = opts.publicImagesDir || PUBLIC_IMAGES_DIR;
  const stgDir = opts.stagingDir || STAGING_DIR;
  const pubPath = path.join(pubDir, item.category, `${item.id}.webp`);
  if (fs.existsSync(pubPath)) {
    return { kind: "published", path: path.relative(ROOT, pubPath) };
  }
  const stgPath = path.join(stgDir, item.category, `${item.id}.webp`);
  if (fs.existsSync(stgPath)) {
    return { kind: "staged", path: path.relative(ROOT, stgPath) };
  }
  if (opts.artifactsDir && fs.existsSync(opts.artifactsDir)) {
    const snake = item.id.replace(/-/g, "_");
    const kebab = item.id;
    for (const f of fs.readdirSync(opts.artifactsDir)) {
      if (!/\.(jpg|jpeg|png|webp)$/i.test(f)) continue;
      const lower = f.toLowerCase();
      if (lower.startsWith(`${snake}_`) || lower.startsWith(`${kebab}_`) || lower.startsWith(`${kebab}.`) || lower.startsWith(`${snake}.`)) {
        return { kind: "artifact", path: path.join(opts.artifactsDir, f) };
      }
    }
  }
  return null;
}

export function syncManifestWithCatalog(manifest, opts = {}) {
  const pubIds = opts.publishedIds || getPublishedIds();
  const nowIso = opts.nowIso || new Date().toISOString();
  let promotedSynced = 0;

  for (const item of manifest.items) {
    ensureItemFields(item);
    if (pubIds.has(item.id)) {
      if (item.status !== "published" || item.integrationStatus !== "published") {
        item.status = "published";
        item.generationStatus = "completed";
        item.qaStatus = "approved";
        item.integrationStatus = "published";
        item.assetPath = `/images/drawings/${item.category}/${item.id}.webp`;
        item.nextEligibleRetryAt = null;
        item.updatedAt = nowIso;
        promotedSynced += 1;
      }
    }
  }
  return promotedSynced;
}

export function selectNextItems(manifest, opts = {}) {
  const nowMs = opts.nowMs ?? Date.now();
  const orch = manifest.orchestration;

  // 1. Check hard queue halt (auth / unsupported)
  if (orch.haltedReason) {
    return {
      canGenerate: false,
      reason: `halted:${orch.haltedReason}`,
      concurrency: 1,
      nextEligibleRetryAt: null,
      selected: [],
      skippedExistingArtifacts: [],
    };
  }

  // 2. Check active quota cooldown
  if (orch.quotaCooldownUntil) {
    const untilMs = Date.parse(orch.quotaCooldownUntil);
    if (!Number.isNaN(untilMs) && untilMs > nowMs) {
      return {
        canGenerate: false,
        reason: "quota_cooldown_active",
        concurrency: 1,
        nextEligibleRetryAt: orch.quotaCooldownUntil,
        selected: [],
        skippedExistingArtifacts: [],
      };
    }
    orch.quotaCooldownUntil = null;
  }

  // 3. Check circuit breaker
  if (orch.circuitBreaker.state === "open" && orch.circuitBreaker.openUntil) {
    const openUntilMs = Date.parse(orch.circuitBreaker.openUntil);
    if (!Number.isNaN(openUntilMs) && openUntilMs > nowMs) {
      return {
        canGenerate: false,
        reason: "circuit_breaker_open",
        concurrency: 1,
        nextEligibleRetryAt: orch.circuitBreaker.openUntil,
        selected: [],
        skippedExistingArtifacts: [],
      };
    }
    // Cooldown elapsed: move to half-open, probe strictly with concurrency = 1
    orch.circuitBreaker.state = "half-open";
    orch.currentConcurrency = 1;
  }

  const maxBatch = orch.circuitBreaker.state === "half-open"
    ? 1
    : Math.max(1, Math.min(MAX_CONCURRENCY, orch.currentConcurrency || 1));

  // Build candidate order with PRIORITY_FIRST_ID first
  const candidates = [...manifest.items].sort((a, b) => {
    if (a.id === orch.priorityFirstId) return -1;
    if (b.id === orch.priorityFirstId) return 1;
    return 0;
  });

  const selected = [];
  const skippedExistingArtifacts = [];
  let earliestFutureRetryMs = null;

  for (const item of candidates) {
    ensureItemFields(item);
    if (item.status === "published" || item.status === "awaiting-review") continue;
    if (item.generationStatus === "completed" || item.generationStatus === "blocked") continue;
    if (item.generationStatus === "needs-manual-retry") continue;

    // Artifact-before-retry guard
    const existing = findExistingArtifact(item, opts);
    if (existing) {
      skippedExistingArtifacts.push({ id: item.id, ...existing });
      continue;
    }

    if (item.nextEligibleRetryAt) {
      const retryMs = Date.parse(item.nextEligibleRetryAt);
      if (!Number.isNaN(retryMs) && retryMs > nowMs) {
        if (earliestFutureRetryMs == null || retryMs < earliestFutureRetryMs) {
          earliestFutureRetryMs = retryMs;
        }
        continue;
      }
    }

    selected.push({
      id: item.id,
      title: item.title,
      category: item.category,
      difficulty: item.difficulty,
      poseBrief: item.poseBrief,
      attemptCount: item.attemptCount,
      transientRetryCount: item.transientRetryCount,
    });

    if (selected.length >= maxBatch) break;
  }

  if (selected.length === 0) {
    return {
      canGenerate: false,
      reason: earliestFutureRetryMs != null ? "all_pending_in_retry_backoff" : "no_eligible_items",
      concurrency: maxBatch,
      nextEligibleRetryAt: earliestFutureRetryMs != null ? new Date(earliestFutureRetryMs).toISOString() : null,
      selected: [],
      skippedExistingArtifacts,
    };
  }

  return {
    canGenerate: true,
    reason: orch.circuitBreaker.state === "half-open" ? "circuit_breaker_half_open_probe" : "ready",
    concurrency: maxBatch,
    nextEligibleRetryAt: null,
    selected,
    skippedExistingArtifacts,
  };
}

export function recordAttempt(manifest, params) {
  const {
    id,
    result,
    error = "",
    httpStatus = null,
    retryAfter = null,
    assetPath = null,
    nowMs = Date.now(),
    rng = Math.random,
  } = params;

  const item = manifest.items.find((i) => i.id === id);
  if (!item) throw new Error(`Unknown item ID: ${id}`);
  ensureItemFields(item);

  const orch = manifest.orchestration;
  const nowIso = new Date(nowMs).toISOString();
  item.attemptCount += 1;
  item.lastAttemptAt = nowIso;
  item.updatedAt = nowIso;

  if (result === "success") {
    item.generationStatus = "completed";
    item.status = "awaiting-review";
    item.qaStatus = "pending-review";
    item.integrationStatus = "awaiting-review";
    item.lastError = null;
    item.lastErrorClass = null;
    item.nextEligibleRetryAt = null;
    item.transientRetryCount = 0;
    if (assetPath) item.assetPath = assetPath;

    orch.consecutiveSuccesses += 1;
    orch.consecutiveCapacityErrors = 0;
    orch.haltedReason = null;
    orch.circuitBreaker.state = "closed";
    orch.circuitBreaker.openUntil = null;
    orch.circuitBreaker.tripCount = 0;

    if (orch.currentConcurrency < orch.maxConcurrency && orch.consecutiveSuccesses >= orch.successesToRamp) {
      orch.currentConcurrency = Math.min(orch.maxConcurrency, orch.currentConcurrency + 1);
    }

    return { item, classification: null, delayMs: 0 };
  }

  // Error path
  const classification = classifyError(error, httpStatus, retryAfter, nowMs);
  item.lastError = String(error || classification.errorClass);
  item.lastErrorClass = classification.errorClass;
  orch.consecutiveSuccesses = 0;

  if (classification.errorClass === "capacity_unavailable" || classification.errorClass === "rate_limit") {
    orch.currentConcurrency = 1;
  }

  if (classification.errorClass === "capacity_unavailable") {
    orch.consecutiveCapacityErrors += 1;
  } else if (classification.errorClass !== "network_timeout") {
    orch.consecutiveCapacityErrors = 0;
  }

  let delayMs = 0;

  if (classification.errorClass === "quota_exhausted") {
    delayMs = classification.retryAfterMs ?? DEFAULT_QUOTA_COOLDOWN_MS;
    const untilIso = new Date(nowMs + delayMs).toISOString();
    orch.quotaCooldownUntil = untilIso;
    orch.currentConcurrency = 1;
    item.generationStatus = "retry-scheduled";
    item.nextEligibleRetryAt = untilIso;
  } else if (!classification.retryable) {
    item.generationStatus = "blocked";
    item.nextEligibleRetryAt = null;
    if (classification.haltQueue) {
      orch.haltedReason = classification.errorClass;
    }
  } else {
    item.transientRetryCount += 1;
    if (item.transientRetryCount > MAX_TRANSIENT_RETRIES) {
      item.generationStatus = "needs-manual-retry";
      item.nextEligibleRetryAt = null;
    } else {
      delayMs = computeRetryDelayMs(item.transientRetryCount, classification.retryAfterMs, rng);
      item.generationStatus = "retry-scheduled";
      item.nextEligibleRetryAt = new Date(nowMs + delayMs).toISOString();
    }
  }

  // Circuit breaker check for repeated capacity failures
  if (
    classification.errorClass === "capacity_unavailable" &&
    (orch.circuitBreaker.state === "half-open" || orch.consecutiveCapacityErrors >= orch.circuitBreaker.threshold)
  ) {
    orch.circuitBreaker.tripCount += 1;
    const cbMs = Math.min(
      CIRCUIT_BREAKER_MAX_MS,
      CIRCUIT_BREAKER_BASE_MS * Math.pow(2, orch.circuitBreaker.tripCount - 1),
    );
    orch.circuitBreaker.state = "open";
    orch.circuitBreaker.lastTrippedAt = nowIso;
    orch.circuitBreaker.openUntil = new Date(nowMs + cbMs).toISOString();
    orch.currentConcurrency = 1;
  }

  manifest.quotaLog = manifest.quotaLog || [];
  manifest.quotaLog.push({
    recordedAt: nowIso,
    provider: orch.provider,
    errorClass: classification.errorClass,
    httpStatus: classification.httpStatus,
    error: item.lastError,
    attemptedIds: [id],
    succeededIds: [],
    failedIds: [id],
    nextEligibleRetryAt: item.nextEligibleRetryAt || orch.circuitBreaker.openUntil || orch.quotaCooldownUntil || null,
    circuitBreakerState: orch.circuitBreaker.state,
    concurrencyAfter: orch.currentConcurrency,
  });

  return { item, classification, delayMs };
}

function parseFlags(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        out[key] = next;
        i += 1;
      } else {
        out[key] = true;
      }
    }
  }
  return out;
}

function runSelfTest() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ttd-genq-test-"));
  const now0 = Date.parse("2026-12-29T15:00:00Z");
  const fixedRng = () => 0.5; // middle of jitter range => exact 30s, 90s, 180s

  try {
    // 1. All 7 error classes
    assert.equal(classifyError("UNAVAILABLE (code 503): No capacity available for model gemini-nano-banana-3").errorClass, "capacity_unavailable");
    assert.equal(classifyError("HTTP 429 Too many requests, rate limit reached").errorClass, "rate_limit");
    assert.equal(classifyError("HTTP 429 RESOURCE_EXHAUSTED reset after 4h54m4s").errorClass, "quota_exhausted");
    assert.equal(classifyError("You have exhausted your capacity on this model. Your quota will reset after 4h48m51s.: RESOURCE_EXHAUSTED (code 429)", 429, "4h48m51s").errorClass, "quota_exhausted");
    assert.equal(classifyError("HTTP 401 invalid api key").errorClass, "auth_error");
    assert.equal(classifyError("HTTP 400 INVALID_ARGUMENT malformed prompt").errorClass, "invalid_request");
    assert.equal(classifyError("fetch failed: ETIMEDOUT socket hang up").errorClass, "network_timeout");
    assert.equal(classifyError("HTTP 501 UNIMPLEMENTED model not supported").errorClass, "unsupported_operation");

    // 2. Retry-After parser
    assert.equal(parseRetryAfterMs("120", now0), 120000);
    assert.equal(parseRetryAfterMs("4h54m4s", now0), ((4 * 3600) + (54 * 60) + 4) * 1000);
    assert.equal(parseRetryAfterMs("retry in 200s", now0), 200000);

    // 3. Backoff bounds (30s, 90s, 180s +-15% and Retry-After override)
    assert.equal(computeRetryDelayMs(1, null, fixedRng), 30000);
    assert.equal(computeRetryDelayMs(2, null, fixedRng), 90000);
    assert.equal(computeRetryDelayMs(3, null, fixedRng), 180000);
    assert.equal(computeRetryDelayMs(1, 120000, fixedRng), 120000);
    const min1 = computeRetryDelayMs(1, null, () => 0);
    const max1 = computeRetryDelayMs(1, null, () => 1);
    assert.ok(min1 >= 25500 && max1 <= 34500, `jitter out of range: ${min1}..${max1}`);

    // 4. Priority ordering + concurrency ramp + circuit breaker + artifact guard
    const manifest = {
      schemaVersion: 1,
      quotaLog: [],
      orchestration: defaultOrchestrationState(),
      items: [
        ensureItemFields({ id: "puffin-on-a-rock", title: "Puffin", category: "animals", difficulty: "easy", status: "brief-ready", poseBrief: "a" }),
        ensureItemFields({ id: "potted-cactus", title: "Potted Cactus", category: "nature", difficulty: "easy", status: "brief-ready", poseBrief: "b" }),
        ensureItemFields({ id: "fern-frond", title: "Fern Frond", category: "nature", difficulty: "easy", status: "brief-ready", poseBrief: "c" }),
        ensureItemFields({ id: "mountain-lake", title: "Mountain Lake", category: "nature", difficulty: "easy", status: "brief-ready", poseBrief: "d" }),
        ensureItemFields({ id: "sun-behind-a-cloud", title: "Sun Behind a Cloud", category: "nature", difficulty: "easy", status: "brief-ready", poseBrief: "e" }),
      ],
    };

    const pick1 = selectNextItems(manifest, { nowMs: now0, publicImagesDir: tmpDir, stagingDir: tmpDir });
    assert.equal(pick1.canGenerate, true);
    assert.equal(pick1.concurrency, 1);
    assert.equal(pick1.selected[0].id, "potted-cactus");

    // 3 consecutive successes ramp concurrency 1 -> 2
    recordAttempt(manifest, { id: "potted-cactus", result: "success", nowMs: now0 });
    assert.equal(manifest.orchestration.currentConcurrency, 1);
    recordAttempt(manifest, { id: "puffin-on-a-rock", result: "success", nowMs: now0 + 1000 });
    assert.equal(manifest.orchestration.currentConcurrency, 1);
    recordAttempt(manifest, { id: "fern-frond", result: "success", nowMs: now0 + 2000 });
    assert.equal(manifest.orchestration.currentConcurrency, 2);

    // Capacity error drops concurrency 2 -> 1 and schedules ~30s backoff
    const err1 = recordAttempt(manifest, { id: "mountain-lake", result: "error", error: "HTTP 503 UNAVAILABLE No capacity available", nowMs: now0 + 3000, rng: fixedRng });
    assert.equal(err1.classification.errorClass, "capacity_unavailable");
    assert.equal(err1.delayMs, 30000);
    assert.equal(manifest.orchestration.currentConcurrency, 1);
    assert.equal(manifest.orchestration.circuitBreaker.state, "closed");

    // 2nd and 3rd consecutive capacity errors trip circuit breaker (90s, then 180s + 15m open)
    const err2 = recordAttempt(manifest, { id: "mountain-lake", result: "error", error: "HTTP 503 No capacity", nowMs: now0 + 35000, rng: fixedRng });
    assert.equal(err2.delayMs, 90000);
    const err3 = recordAttempt(manifest, { id: "mountain-lake", result: "error", error: "HTTP 503 No capacity", nowMs: now0 + 130000, rng: fixedRng });
    assert.equal(err3.delayMs, 180000);
    assert.equal(manifest.orchestration.circuitBreaker.state, "open");

    // Blocked during circuit breaker cooldown
    const blocked = selectNextItems(manifest, { nowMs: now0 + 140000, publicImagesDir: tmpDir, stagingDir: tmpDir });
    assert.equal(blocked.canGenerate, false);
    assert.equal(blocked.reason, "circuit_breaker_open");

    // Half-open probe strictly concurrency=1 after 15m cooldown
    const probe = selectNextItems(manifest, { nowMs: now0 + 130000 + CIRCUIT_BREAKER_BASE_MS + 1000, publicImagesDir: tmpDir, stagingDir: tmpDir });
    assert.equal(probe.canGenerate, true);
    assert.equal(probe.reason, "circuit_breaker_half_open_probe");
    assert.equal(probe.concurrency, 1);

    // Artifact-before-retry guard skips already-saved image
    const artDir = path.join(tmpDir, "artifacts");
    fs.mkdirSync(artDir, { recursive: true });
    fs.writeFileSync(path.join(artDir, "mountain_lake_12345.jpg"), "x");
    const afterArt = selectNextItems(manifest, { nowMs: now0 + 130000 + CIRCUIT_BREAKER_BASE_MS + 1000, publicImagesDir: tmpDir, stagingDir: tmpDir, artifactsDir: artDir });
    assert.ok(afterArt.skippedExistingArtifacts.some((s) => s.id === "mountain-lake"));
    assert.equal(afterArt.selected[0].id, "sun-behind-a-cloud");

    // Quota exhaustion halts queue until reset
    recordAttempt(manifest, { id: "sun-behind-a-cloud", result: "error", error: "HTTP 429 RESOURCE_EXHAUSTED reset after 4h54m4s", nowMs: now0 });
    const qBlocked = selectNextItems(manifest, { nowMs: now0 + 60000, publicImagesDir: tmpDir, stagingDir: tmpDir });
    assert.equal(qBlocked.canGenerate, false);
    assert.equal(qBlocked.reason, "quota_cooldown_active");

    console.log("generation-queue self-test PASSED (7 error classes, Retry-After, backoff+jitter, priority, concurrency 1->2->1, circuit breaker, artifact guard, quota cooldown).");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const flags = parseFlags(rest);
  const manifestPath = flags.manifest ? path.resolve(ROOT, flags.manifest) : DEFAULT_MANIFEST;

  if (cmd === "self-test") {
    runSelfTest();
    return;
  }

  if (cmd === "classify") {
    const res = classifyError(flags.error || "", flags["http-status"], flags["retry-after"]);
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  const manifest = loadManifest(manifestPath);
  const nowMs = flags.now ? Date.parse(flags.now) : Date.now();

  if (cmd === "sync") {
    const promoted = syncManifestWithCatalog(manifest, { nowIso: new Date(nowMs).toISOString() });
    saveManifest(manifest, manifestPath, new Date(nowMs).toISOString());
    console.log(`Synced generation queue manifest (${promoted} newly published items updated).`);
    return;
  }

  if (cmd === "status") {
    const byGen = {};
    const byInt = {};
    for (const it of manifest.items) {
      byGen[it.generationStatus] = (byGen[it.generationStatus] || 0) + 1;
      byInt[it.integrationStatus] = (byInt[it.integrationStatus] || 0) + 1;
    }
    const next = selectNextItems(manifest, { nowMs, artifactsDir: flags["artifacts-dir"] });
    console.log(JSON.stringify({
      orchestration: manifest.orchestration,
      generationCounts: byGen,
      integrationCounts: byInt,
      nextPreview: next,
    }, null, 2));
    return;
  }

  if (cmd === "next") {
    const next = selectNextItems(manifest, { nowMs, artifactsDir: flags["artifacts-dir"] });
    if (manifest.orchestration.circuitBreaker.state === "half-open") {
      saveManifest(manifest, manifestPath, new Date(nowMs).toISOString());
    }
    console.log(JSON.stringify(next, null, 2));
    return;
  }

  if (cmd === "record-attempt") {
    if (!flags.id || !flags.result) {
      throw new Error("Usage: record-attempt --id <id> --result <success|error> [--error <msg>] [--http-status <code>] [--retry-after <val>] [--asset-path <path>]");
    }
    const out = recordAttempt(manifest, {
      id: flags.id,
      result: flags.result,
      error: flags.error || "",
      httpStatus: flags["http-status"],
      retryAfter: flags["retry-after"],
      assetPath: flags["asset-path"],
      nowMs,
    });
    saveManifest(manifest, manifestPath, new Date(nowMs).toISOString());
    console.log(JSON.stringify({
      id: out.item.id,
      generationStatus: out.item.generationStatus,
      attemptCount: out.item.attemptCount,
      transientRetryCount: out.item.transientRetryCount,
      lastErrorClass: out.item.lastErrorClass,
      nextEligibleRetryAt: out.item.nextEligibleRetryAt,
      delayMs: out.delayMs,
      concurrency: manifest.orchestration.currentConcurrency,
      circuitBreaker: manifest.orchestration.circuitBreaker,
      quotaCooldownUntil: manifest.orchestration.quotaCooldownUntil,
      haltedReason: manifest.orchestration.haltedReason,
    }, null, 2));
    return;
  }

  console.error("Usage: node scripts/generation-queue.mjs <sync|status|next|record-attempt|classify|self-test>");
  process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
