/* Hallmark · component: prompt-scene-composer · genre: playful · theme: sketchbook-v1
 * states: default · hover · focus · active · disabled · error · success
 * contrast: pass (uses locked ink/teal/surface/yellow/mint/coral/border tokens)
 */
"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Lock,
  LockOpen,
  RotateCcw,
  Shuffle,
} from "lucide-react";
import { useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { scrollElementToResults } from "@/lib/scroll";
import {
  composePromptText,
  createInitialComposerState,
  getEligibleCombinations,
  isCompatibleCombination,
  resolveSelectionParts,
  rollPromptComposer,
  type PromptComposerState,
  type PromptLocks,
} from "@/lib/prompt-composer";
import type { PromptVocabulary } from "@/schemas/prompt-composer.schema";
import type { PublicDrawingCard } from "@/types/content";

export interface PromptSceneComposerProps {
  vocabulary: PromptVocabulary;
  referenceDrawings: readonly PublicDrawingCard[];
  rollHref?: string;
}

/**
 * Interactive text scene composer combining a Subject (+ action), Place, and
 * Twist constraint with independent slot locks, honest subject-only thumbnail
 * labeling, zero-match recovery, and accessible clipboard fallback.
 */
export function PromptSceneComposer({
  vocabulary,
  referenceDrawings,
  rollHref = "/random-things-to-draw",
}: PromptSceneComposerProps) {
  const { openDrawing } = useDrawingDialog();
  const [state, setState] = useState<PromptComposerState>(() =>
    createInitialComposerState(vocabulary),
  );
  const [noMatchMessage, setNoMatchMessage] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "fallback">(
    "idle",
  );
  const [announcement, setAnnouncement] = useState("");
  const rollButtonRef = useRef<HTMLButtonElement>(null);
  const fallbackTextareaRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const drawingsById = useMemo(
    () => new Map(referenceDrawings.map((d) => [d.id, d])),
    [referenceDrawings],
  );

  const parts = resolveSelectionParts(vocabulary, state.selection);
  const promptText = composePromptText(
    parts.subject,
    parts.setting,
    parts.constraint,
  );
  const currentlyCompatible = isCompatibleCombination(
    parts.subject,
    parts.setting,
    parts.constraint,
  );
  const eligibleCount = useMemo(
    () => getEligibleCombinations(vocabulary, state.selection, state.locks).length,
    [vocabulary, state.selection, state.locks],
  );
  const allLocked =
    state.locks.subject && state.locks.setting && state.locks.constraint;
  const referenceCard = parts.subject.exampleId
    ? drawingsById.get(parts.subject.exampleId) ?? null
    : null;

  const announce = (msg: string) => {
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(msg));
  };

  const handleToggleLock = (slot: keyof PromptLocks) => {
    setNoMatchMessage(null);
    setCopyStatus("idle");
    setState((prev) => {
      const nextLocked = !prev.locks[slot];
      const slotLabel =
        slot === "subject" ? "Subject" : slot === "setting" ? "Place" : "Twist";
      announce(`${slotLabel} ${nextLocked ? "locked" : "unlocked"}.`);
      return {
        ...prev,
        locks: { ...prev.locks, [slot]: nextLocked },
      };
    });
  };

  const handleSelectChange = (
    slot: "subjectId" | "settingId" | "constraintId",
    value: string,
  ) => {
    setCopyStatus("idle");
    setNoMatchMessage(null);
    setState((prev) => {
      const nextSelection = { ...prev.selection, [slot]: value };
      const nextParts = resolveSelectionParts(vocabulary, nextSelection);
      if (
        !isCompatibleCombination(
          nextParts.subject,
          nextParts.setting,
          nextParts.constraint,
        )
      ) {
        setNoMatchMessage(
          "No matching scene fits those locked choices together. Unlock one part or reset to keep rolling.",
        );
      }
      return { ...prev, selection: nextSelection };
    });
  };

  const handleRoll = () => {
    setCopyStatus("idle");
    const result = rollPromptComposer(state, vocabulary);
    if (result.status === "no-match") {
      const msg =
        "No matching scene fits those locked choices. Unlock one part or press Reset.";
      setNoMatchMessage(msg);
      announce(msg);
      return;
    }

    setNoMatchMessage(null);
    setState(result.state);
    announce(`New scene prompt: ${result.promptText}`);
    rollButtonRef.current?.focus();
    scrollElementToResults(resultRef.current, { onlyIfOutsideViewport: true });
  };

  const handleReset = () => {
    const initial = createInitialComposerState(vocabulary);
    const initialParts = resolveSelectionParts(vocabulary, initial.selection);
    const initialText = composePromptText(
      initialParts.subject,
      initialParts.setting,
      initialParts.constraint,
    );
    setState(initial);
    setNoMatchMessage(null);
    setCopyStatus("idle");
    announce(`Reset to default prompt: ${initialText}`);
  };

  const handleCopy = async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.writeText !== "function"
    ) {
      setCopyStatus("fallback");
      announce("Automatic copy is unavailable. Select the text box to copy manually.");
      requestAnimationFrame(() => fallbackTextareaRef.current?.select());
      return;
    }

    try {
      await navigator.clipboard.writeText(promptText);
      setCopyStatus("copied");
      announce("Scene prompt copied to clipboard.");
    } catch {
      setCopyStatus("fallback");
      announce("Copy blocked by browser. Select the text box to copy manually.");
      requestAnimationFrame(() => fallbackTextareaRef.current?.select());
    }
  };

  const lockButtonClass = (locked: boolean) =>
    cn(
      "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-pill border px-3 text-xs font-extrabold whitespace-nowrap transition-colors [@media(pointer:coarse)]:min-h-10",
      locked
        ? "border-teal bg-teal text-on-teal"
        : "border-border bg-surface text-ink-secondary [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:text-ink",
    );

  return (
    <div className="flex flex-col gap-5 rounded-card-lg border border-ink/10 bg-surface p-5 shadow-card sm:p-6 lg:p-7">
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </div>

      {/* Assembled prompt output + honest subject reference thumbnail */}
      <div
        ref={resultRef}
        className="grid grid-cols-1 items-center gap-5 md:grid-cols-[minmax(0,1fr)_184px] md:gap-6"
      >
        <div className="flex min-w-0 flex-col gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={currentlyCompatible ? "mint" : "coral"}>
              {currentlyCompatible
                ? `${eligibleCount} compatible ${eligibleCount === 1 ? "combo" : "combos"}`
                : "Locked pairing conflicts"}
            </Badge>
            {allLocked && (
              <Badge variant="yellow">All 3 parts locked</Badge>
            )}
          </div>

          <p
            data-testid="composed-prompt"
            className="font-display text-2xl leading-8 font-extrabold text-ink [overflow-wrap:anywhere] sm:text-3xl sm:leading-10"
          >
            {promptText}
          </p>

          <p className="text-sm font-medium text-ink-secondary">
            Lock any part you want to keep, then re-roll the rest.
          </p>
        </div>

        {referenceCard ? (
          <figure className="mx-auto flex w-full max-w-[184px] flex-col items-center gap-1.5 rounded-card border border-ink/10 bg-paper p-2.5 text-center shadow-subtle">
            <div className="w-full overflow-hidden rounded-card-sm bg-surface">
              <DrawingImage
                image={referenceCard.image}
                variant="category-preview"
                className="rounded-none p-2"
              />
            </div>
            <figcaption className="text-[11px] leading-4 font-bold text-ink-secondary">
              Subject reference only ({referenceCard.shortTitle})
            </figcaption>
          </figure>
        ) : (
          <div className="mx-auto flex aspect-square w-full max-w-[184px] flex-col items-center justify-center gap-1 rounded-card border border-dashed border-border-strong bg-paper/70 px-3 text-center">
            <span className="font-display text-sm font-extrabold text-ink">
              Imagine it fresh
            </span>
            <span className="text-xs leading-4 text-ink-secondary">
              No card illustration yet for this subject.
            </span>
          </div>
        )}
      </div>

      {/* Zero-match / conflict notice */}
      {noMatchMessage && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-coral bg-coral/25 px-4 py-3 text-sm font-semibold text-ink"
        >
          <span>{noMatchMessage}</span>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setNoMatchMessage(null);
                setState((prev) => ({
                  ...prev,
                  locks: { ...prev.locks, setting: false },
                }));
              }}
            >
              Unlock Place
            </Button>
            <Button variant="ghost" size="sm" onClick={handleReset}>
              Reset
            </Button>
          </div>
        </div>
      )}

      {/* Three independent lockable slots */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {/* Subject */}
        <div
          className={cn(
            "flex min-w-0 flex-col gap-2.5 rounded-card border p-3.5 transition-colors",
            state.locks.subject
              ? "border-teal bg-mint/30"
              : "border-border bg-paper/65",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="composer-subject-select"
              className="text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase"
            >
              Subject
            </label>
            <button
              type="button"
              aria-pressed={state.locks.subject}
              aria-label={
                state.locks.subject ? "Unlock subject" : "Lock subject"
              }
              onClick={() => handleToggleLock("subject")}
              className={lockButtonClass(state.locks.subject)}
            >
              {state.locks.subject ? (
                <Lock className="size-3.5" aria-hidden="true" />
              ) : (
                <LockOpen className="size-3.5" aria-hidden="true" />
              )}
              <span>{state.locks.subject ? "Locked" : "Lock"}</span>
            </button>
          </div>
          <select
            id="composer-subject-select"
            value={state.selection.subjectId}
            onChange={(e) => handleSelectChange("subjectId", e.target.value)}
            className="min-h-10 w-full min-w-0 rounded-button-sm border border-border bg-surface px-2.5 text-sm font-bold text-ink focus-visible:outline-2 focus-visible:outline-teal"
          >
            {vocabulary.subjects.map((subject) => (
              <option key={subject.subjectId} value={subject.subjectId}>
                {subject.label}
              </option>
            ))}
          </select>
          <p className="text-xs leading-4 text-ink-secondary">
            Action: {parts.subject.action}
          </p>
        </div>

        {/* Place */}
        <div
          className={cn(
            "flex min-w-0 flex-col gap-2.5 rounded-card border p-3.5 transition-colors",
            state.locks.setting
              ? "border-teal bg-mint/30"
              : "border-border bg-paper/65",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="composer-setting-select"
              className="text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase"
            >
              Place
            </label>
            <button
              type="button"
              aria-pressed={state.locks.setting}
              aria-label={state.locks.setting ? "Unlock place" : "Lock place"}
              onClick={() => handleToggleLock("setting")}
              className={lockButtonClass(state.locks.setting)}
            >
              {state.locks.setting ? (
                <Lock className="size-3.5" aria-hidden="true" />
              ) : (
                <LockOpen className="size-3.5" aria-hidden="true" />
              )}
              <span>{state.locks.setting ? "Locked" : "Lock"}</span>
            </button>
          </div>
          <select
            id="composer-setting-select"
            value={state.selection.settingId}
            onChange={(e) => handleSelectChange("settingId", e.target.value)}
            className="min-h-10 w-full min-w-0 rounded-button-sm border border-border bg-surface px-2.5 text-sm font-bold text-ink focus-visible:outline-2 focus-visible:outline-teal"
          >
            {vocabulary.settings.map((setting) => (
              <option key={setting.id} value={setting.id}>
                {setting.label}
              </option>
            ))}
          </select>
        </div>

        {/* Twist / Constraint */}
        <div
          className={cn(
            "flex min-w-0 flex-col gap-2.5 rounded-card border p-3.5 transition-colors",
            state.locks.constraint
              ? "border-teal bg-mint/30"
              : "border-border bg-paper/65",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="composer-constraint-select"
              className="text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase"
            >
              Twist
            </label>
            <button
              type="button"
              aria-pressed={state.locks.constraint}
              aria-label={
                state.locks.constraint ? "Unlock twist" : "Lock twist"
              }
              onClick={() => handleToggleLock("constraint")}
              className={lockButtonClass(state.locks.constraint)}
            >
              {state.locks.constraint ? (
                <Lock className="size-3.5" aria-hidden="true" />
              ) : (
                <LockOpen className="size-3.5" aria-hidden="true" />
              )}
              <span>{state.locks.constraint ? "Locked" : "Lock"}</span>
            </button>
          </div>
          <select
            id="composer-constraint-select"
            value={state.selection.constraintId}
            onChange={(e) =>
              handleSelectChange("constraintId", e.target.value)
            }
            className="min-h-10 w-full min-w-0 rounded-button-sm border border-border bg-surface px-2.5 text-sm font-bold text-ink focus-visible:outline-2 focus-visible:outline-teal"
          >
            {vocabulary.constraints.map((constraint) => (
              <option key={constraint.id} value={constraint.id}>
                {constraint.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Primary actions */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <Button
          ref={rollButtonRef}
          variant="primary"
          size="md"
          leftIcon={<Shuffle className="size-4" />}
          onClick={handleRoll}
          disabled={allLocked && currentlyCompatible}
        >
          {state.rollCount === 0 ? "Roll Unlocked Parts" : "Roll Again"}
        </Button>

        <Button
          variant="secondary"
          size="md"
          leftIcon={
            copyStatus === "copied" ? (
              <Check className="size-4" />
            ) : (
              <Copy className="size-4" />
            )
          }
          onClick={handleCopy}
        >
          {copyStatus === "copied" ? "Copied" : "Copy Prompt"}
        </Button>

        <Button
          variant="ghost"
          size="md"
          leftIcon={<RotateCcw className="size-4" />}
          onClick={handleReset}
        >
          Reset
        </Button>

        {referenceCard && (
          <Button
            variant="outline"
            size="md"
            leftIcon={<BookOpen className="size-4" />}
            onClick={() => openDrawing(referenceCard.id)}
          >
            Draw This Subject
          </Button>
        )}
      </div>

      {/* Accessible manual copy fallback when Clipboard API is unavailable/denied */}
      {copyStatus === "fallback" && (
        <div
          data-testid="copy-fallback"
          className="flex flex-col gap-1.5 rounded-card border border-border-strong bg-yellow/25 p-3.5"
        >
          <label
            htmlFor="prompt-copy-fallback"
            className="text-xs font-extrabold text-ink"
          >
            Clipboard access was blocked — select the prompt below and press
            Ctrl+C (or Cmd+C) to copy:
          </label>
          <textarea
            ref={fallbackTextareaRef}
            id="prompt-copy-fallback"
            readOnly
            rows={2}
            value={promptText}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full resize-none rounded-button-sm border border-border bg-surface px-3 py-2 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-teal"
          />
        </div>
      )}

      {/* Hand-off for visitors who want one single picture instead */}
      <div className="border-t border-border pt-3 text-sm font-semibold text-ink-secondary">
        Want one simple picture instead of a full scene?{" "}
        <Link
          href={rollHref}
          className="inline-flex items-center gap-1 font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
        >
          <span>Try Roll a Drawing</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
