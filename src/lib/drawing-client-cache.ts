import type { PublicDrawingDetail } from "@/types/content";

const detailCache = new Map<string, PublicDrawingDetail>();
const preloadedImageSrcs = new Set<string>();
const inflightDetails = new Map<string, Promise<PublicDrawingDetail>>();

export function preloadDrawingImage(src: string): void {
  if (typeof window === "undefined" || !src || preloadedImageSrcs.has(src)) {
    return;
  }
  preloadedImageSrcs.add(src);
  const img = new window.Image();
  img.decoding = "async";
  img.src = src;
}

export function prefetchDrawingDetail(id: string, imageSrc?: string): void {
  if (imageSrc) preloadDrawingImage(imageSrc);
  if (detailCache.has(id) || inflightDetails.has(id)) return;
  const req = fetchDrawingDetail(id).catch(() => undefined);
  void req;
}

export function seedDrawingCache(
  details: readonly PublicDrawingDetail[],
): void {
  for (const detail of details) {
    detailCache.set(detail.id, detail);
  }
}

export function getCachedDrawingDetail(
  id: string,
): PublicDrawingDetail | undefined {
  return detailCache.get(id);
}

export function clearDrawingClientCacheForTests(): void {
  detailCache.clear();
  preloadedImageSrcs.clear();
  inflightDetails.clear();
}

/**
 * Fetches a single drawing detail payload from the read-only API endpoint,
 * using the in-memory client cache when available. Supports cancellation via
 * `AbortSignal` and deduplicates concurrent requests.
 */
export async function fetchDrawingDetail(
  id: string,
  signal?: AbortSignal,
): Promise<PublicDrawingDetail> {
  const cached = detailCache.get(id);
  if (cached) return cached;

  const existing = inflightDetails.get(id);
  if (existing && !signal) return existing;

  const req = (async () => {
    try {
      const response = await fetch(`/api/drawings/${encodeURIComponent(id)}`, {
        signal,
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Could not load drawing "${id}" (${response.status})`);
      }

      const data = (await response.json()) as PublicDrawingDetail;
      detailCache.set(data.id, data);
      if (data.image?.src) preloadDrawingImage(data.image.src);
      return data;
    } finally {
      if (!signal) inflightDetails.delete(id);
    }
  })();

  if (!signal) inflightDetails.set(id, req);
  return req;
}

/**
 * Hydrates multiple drawing details across page boundaries in a single batched
 * request, skipping IDs already present in cache.
 */
export async function fetchDrawingBatch(
  ids: readonly string[],
  signal?: AbortSignal,
): Promise<PublicDrawingDetail[]> {
  const uniqueIds = Array.from(new Set(ids));
  const missing = uniqueIds.filter((id) => !detailCache.has(id));

  if (missing.length > 0) {
    const chunkSize = 40;
    for (let i = 0; i < missing.length; i += chunkSize) {
      const chunk = missing.slice(i, i + chunkSize);
      const query = encodeURIComponent(chunk.join(","));
      const response = await fetch(`/api/drawings/batch?ids=${query}`, {
        signal,
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Could not load drawing details (${response.status})`);
      }

      const payload = (await response.json()) as {
        items: PublicDrawingDetail[];
      };
      for (const item of payload.items) {
        detailCache.set(item.id, item);
      }
    }
  }

  return uniqueIds
    .map((id) => detailCache.get(id))
    .filter((item): item is PublicDrawingDetail => Boolean(item));
}
