"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Lightbulb,
  Plus,
  RotateCcw,
  Trash2,
  Undo2,
  Users,
  X,
} from "lucide-react";
import { useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { DifficultyBadge } from "@/components/drawings/difficulty-badge";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { SaveDrawingButton } from "@/components/drawings/save-drawing-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { scrollElementToResults } from "@/lib/scroll";
import {
  buildDefaultWheelShortlist,
  computeWheelTargetRotation,
  MAX_WHEEL_ENTRIES,
  MAX_WHEEL_PLAYERS,
  MIN_WHEEL_PLAYERS,
  pickWheelWinner,
  truncateWheelLabel,
  WHEEL_SEGMENT_COLORS,
  type WheelHistorySnapshot,
} from "@/lib/wheel";
import type { CatalogIndexEntry, PublicDrawingCard } from "@/types/content";

export interface WhatToDrawWheelProps {
  catalogIndex: readonly CatalogIndexEntry[];
  drawingCards: readonly PublicDrawingCard[];
  categoryNames: Readonly<Record<string, string>>;
}

const SPIN_DURATION_MS = 2800;
const WHEEL_CX = 180;
const WHEEL_CY = 180;
const WHEEL_R = 166;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  // 0° at 12 o'clock, increasing clockwise
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: Number((cx + r * Math.cos(rad)).toFixed(2)),
    y: Number((cy + r * Math.sin(rad)).toFixed(2)),
  };
}

function buildWedgePath(startDeg: number, endDeg: number): string {
  const start = polarToCartesian(WHEEL_CX, WHEEL_CY, WHEEL_R, startDeg);
  const end = polarToCartesian(WHEEL_CX, WHEEL_CY, WHEEL_R, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${WHEEL_CX} ${WHEEL_CY}`,
    `L ${start.x} ${start.y}`,
    `A ${WHEEL_R} ${WHEEL_R} 0 ${largeArc} 1 ${end.x} ${end.y}`,
    "Z",
  ].join(" ");
}

/**
 * Interactive What to Draw Wheel operating strictly on published drawing IDs
 * in local client state. Chooses the winning index once before animation,
 * supports reduced motion, guards rapid taps, and pairs the wheel with a
 * visible editable text list, Undo/Reset, Remove Winner, and optional group turns.
 */
export function WhatToDrawWheel({
  catalogIndex,
  drawingCards,
  categoryNames,
}: WhatToDrawWheelProps) {
  const { openDrawing } = useDrawingDialog();

  const cardsById = useMemo(
    () => new Map(drawingCards.map((c) => [c.id, c])),
    [drawingCards],
  );
  const eligiblePool = useMemo(
    () => catalogIndex.filter((entry) => cardsById.has(entry.id)),
    [catalogIndex, cardsById],
  );
  const defaultIds = useMemo(
    () => buildDefaultWheelShortlist(eligiblePool, 6),
    [eligiblePool],
  );

  const [shortlistIds, setShortlistIds] = useState<string[]>(defaultIds);
  const [winnerId, setWinnerId] = useState<string | null>(
    defaultIds[0] ?? null,
  );
  const [hasSpun, setHasSpun] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [history, setHistory] = useState<WheelHistorySnapshot[]>([]);
  const [addSelection, setAddSelection] = useState("");
  const [groupMode, setGroupMode] = useState(false);
  const [playerCount, setPlayerCount] = useState(2);
  const [playerIndex, setPlayerIndex] = useState(0);
  const [lastTurnPlayer, setLastTurnPlayer] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const spinningRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const spinButtonRef = useRef<HTMLButtonElement>(null);
  const winnerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const shortlistCards = useMemo(
    () =>
      shortlistIds
        .map((id) => cardsById.get(id))
        .filter((card): card is PublicDrawingCard => Boolean(card)),
    [shortlistIds, cardsById],
  );

  const addableChoices = useMemo(() => {
    const inList = new Set(shortlistIds);
    return drawingCards.filter((card) => !inList.has(card.id));
  }, [drawingCards, shortlistIds]);

  const activeWinner = winnerId ? cardsById.get(winnerId) ?? null : null;
  const wheelFull = shortlistCards.length >= MAX_WHEEL_ENTRIES;
  const wheelEmpty = shortlistCards.length === 0;
  const wheelSingle = shortlistCards.length === 1;

  const announce = (msg: string) => {
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(msg));
  };

  const pushSnapshot = () => {
    setHistory((prev) =>
      [...prev, { shortlistIds: [...shortlistIds], winnerId, playerIndex }].slice(
        -20,
      ),
    );
  };

  const finalizeSpin = (chosen: PublicDrawingCard, turnPlayer: number) => {
    spinningRef.current = false;
    setIsSpinning(false);
    setWinnerId(chosen.id);
    setHasSpun(true);
    if (groupMode) {
      setLastTurnPlayer(turnPlayer);
      setPlayerIndex((turnPlayer + 1) % playerCount);
    }
    const turnNote = groupMode ? ` Player ${turnPlayer + 1} draws` : "";
    announce(
      `Landed on ${chosen.title}.${turnNote} First mark: ${chosen.startingTip}`,
    );
    spinButtonRef.current?.focus();
    scrollElementToResults(winnerRef.current, { onlyIfOutsideViewport: true });
  };

  const handleSpin = () => {
    if (spinningRef.current || shortlistCards.length === 0) return;

    const winnerIdx = pickWheelWinner(shortlistCards.length, Math.random);
    if (winnerIdx === null) return;
    const chosen = shortlistCards[winnerIdx];
    const currentTurn = playerIndex;

    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (shortlistCards.length === 1 || prefersReduced) {
      const target =
        shortlistCards.length === 1
          ? 0
          : computeWheelTargetRotation(
              rotationDeg,
              winnerIdx,
              shortlistCards.length,
              1,
            );
      setRotationDeg(target);
      finalizeSpin(chosen, currentTurn);
      return;
    }

    spinningRef.current = true;
    setIsSpinning(true);
    announce("Spinning the wheel…");

    const targetRotation = computeWheelTargetRotation(
      rotationDeg,
      winnerIdx,
      shortlistCards.length,
      5,
    );
    setRotationDeg(targetRotation);

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      finalizeSpin(chosen, currentTurn);
    }, SPIN_DURATION_MS + 40);
  };

  const handleAddDrawing = () => {
    if (isSpinning || !addSelection || wheelFull) return;
    const card = cardsById.get(addSelection);
    if (!card || shortlistIds.includes(card.id)) return;
    pushSnapshot();
    const next = [...shortlistIds, card.id];
    setShortlistIds(next);
    if (!winnerId) setWinnerId(card.id);
    setAddSelection("");
    announce(`Added ${card.title} to the wheel (${next.length} total).`);
  };

  const handleRemoveById = (id: string, announceReason = "Removed") => {
    if (isSpinning || !shortlistIds.includes(id)) return;
    const card = cardsById.get(id);
    pushSnapshot();
    const next = shortlistIds.filter((item) => item !== id);
    setShortlistIds(next);
    if (winnerId === id) {
      setWinnerId(next[0] ?? null);
      setHasSpun(false);
    }
    if (card) {
      announce(
        `${announceReason} ${card.title}. ${next.length} ${next.length === 1 ? "drawing" : "drawings"} left.`,
      );
    }
  };

  const handleUndo = () => {
    if (isSpinning || history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setShortlistIds(prev.shortlistIds);
    setWinnerId(prev.winnerId);
    setPlayerIndex(prev.playerIndex);
    announce("Undid last wheel change.");
  };

  const handleClear = () => {
    if (isSpinning || shortlistIds.length === 0) return;
    pushSnapshot();
    setShortlistIds([]);
    setWinnerId(null);
    setHasSpun(false);
    setRotationDeg(0);
    announce("Cleared all drawings from the wheel.");
  };

  const handleReset = () => {
    if (isSpinning) return;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    spinningRef.current = false;
    setIsSpinning(false);
    setShortlistIds(defaultIds);
    setWinnerId(defaultIds[0] ?? null);
    setHasSpun(false);
    setRotationDeg(0);
    setHistory([]);
    setPlayerIndex(0);
    setLastTurnPlayer(null);
    setAddSelection("");
    announce("Wheel reset to the starter shortlist.");
  };

  const handlePlayerCountChange = (count: number) => {
    setPlayerCount(count);
    setPlayerIndex((prev) => prev % count);
  };

  const sliceAngle =
    shortlistCards.length > 0 ? 360 / shortlistCards.length : 360;
  const maxLabelChars =
    shortlistCards.length <= 4
      ? 16
      : shortlistCards.length <= 8
        ? 13
        : 10;

  return (
    <div className="flex flex-col gap-6">
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </div>

      {/* Main Wheel + Winner Reference Card */}
      <div className="grid grid-cols-1 items-center gap-6 rounded-card-lg border border-ink/10 bg-surface p-5 shadow-card lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:gap-8 lg:p-7">
        {/* Wheel column */}
        <div className="flex flex-col items-center gap-4">
          {groupMode && (
            <div className="inline-flex items-center gap-2 rounded-pill border border-teal/30 bg-mint/60 px-3.5 py-1.5 text-xs font-extrabold text-ink">
              <Users className="size-3.5 text-teal" aria-hidden="true" />
              <span>Player {playerIndex + 1}&apos;s turn</span>
            </div>
          )}

          <div className="relative mx-auto w-full max-w-[340px]">
            {/* Fixed top pointer */}
            <svg
              aria-hidden="true"
              viewBox="0 0 36 28"
              fill="none"
              className="pointer-events-none absolute -top-2.5 left-1/2 z-10 h-7 w-9 -translate-x-1/2 drop-shadow-sm"
            >
              <path
                d="M18 26 L3 3 L33 3 Z"
                fill="#14645d"
                stroke="#222849"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </svg>

            <div className="aspect-square w-full overflow-hidden rounded-full border-[3px] border-ink bg-paper shadow-card">
              {wheelEmpty ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center">
                  <p className="font-display text-lg font-extrabold text-ink">
                    Wheel is empty
                  </p>
                  <p className="text-sm text-ink-secondary">
                    Add a drawing below or restore the starter shortlist.
                  </p>
                </div>
              ) : (
                <svg
                  role="img"
                  aria-label={`Drawing wheel with ${shortlistCards.length} ${shortlistCards.length === 1 ? "option" : "options"}: ${shortlistCards.map((c) => c.shortTitle).join(", ")}`}
                  viewBox="0 0 360 360"
                  className="h-full w-full"
                  style={{
                    transform: `rotate(${rotationDeg}deg)`,
                    transition: isSpinning
                      ? `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.16, 1, 0.3, 1)`
                      : "none",
                  }}
                >
                  {wheelSingle ? (
                    <circle
                      cx={WHEEL_CX}
                      cy={WHEEL_CY}
                      r={WHEEL_R}
                      fill={WHEEL_SEGMENT_COLORS[0]}
                      stroke="#222849"
                      strokeWidth="2.5"
                    />
                  ) : (
                    shortlistCards.map((card, i) => {
                      const start = i * sliceAngle;
                      const end = start + sliceAngle;
                      const fill =
                        WHEEL_SEGMENT_COLORS[i % WHEEL_SEGMENT_COLORS.length];
                      return (
                        <path
                          key={card.id}
                          d={buildWedgePath(start, end)}
                          fill={fill}
                          stroke="#222849"
                          strokeWidth="2.5"
                          strokeLinejoin="round"
                        />
                      );
                    })
                  )}

                  {shortlistCards.map((card, i) => {
                    const labelText = truncateWheelLabel(
                      card.shortTitle,
                      maxLabelChars,
                    );
                    if (wheelSingle) {
                      return (
                        <text
                          key={card.id}
                          x={WHEEL_CX}
                          y={WHEEL_CY - 78}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fill="#222849"
                          fontSize="16"
                          fontWeight="800"
                        >
                          {labelText}
                        </text>
                      );
                    }
                    const midAngle = i * sliceAngle + sliceAngle / 2;
                    const textAngle = midAngle - 90;
                    const flip = midAngle > 180;
                    const radius = 104;
                    const pos = polarToCartesian(
                      WHEEL_CX,
                      WHEEL_CY,
                      radius,
                      midAngle,
                    );
                    return (
                      <text
                        key={card.id}
                        x={pos.x}
                        y={pos.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#222849"
                        fontSize={shortlistCards.length > 8 ? "11.5" : "13"}
                        fontWeight="800"
                        transform={`rotate(${flip ? textAngle + 180 : textAngle} ${pos.x} ${pos.y})`}
                      >
                        {labelText}
                      </text>
                    );
                  })}

                  {/* Center hub */}
                  <circle
                    cx={WHEEL_CX}
                    cy={WHEEL_CY}
                    r="24"
                    fill="#ffffff"
                    stroke="#222849"
                    strokeWidth="3.5"
                  />
                  <circle cx={WHEEL_CX} cy={WHEEL_CY} r="8" fill="#14645d" />
                </svg>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button
              ref={spinButtonRef}
              variant="primary"
              size="lg"
              disabled={wheelEmpty || isSpinning}
              onClick={handleSpin}
            >
              {isSpinning
                ? "Spinning…"
                : hasSpun
                  ? "Spin Again"
                  : "Spin the Wheel"}
            </Button>

            {wheelEmpty && (
              <Button variant="secondary" size="md" onClick={handleReset}>
                Restore Starter 6
              </Button>
            )}
          </div>

          {wheelSingle && (
            <p className="text-center text-xs font-semibold text-ink-secondary">
              Only 1 drawing on the wheel — add more below for variety.
            </p>
          )}
        </div>

        {/* Winner / Reference card */}
        <div
          ref={winnerRef}
          className="flex min-w-0 flex-col gap-4 rounded-card-lg border border-ink/10 bg-paper/70 p-4 sm:p-5"
        >
          {activeWinner ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={hasSpun ? "yellow" : "mint"} size="sm">
                    {isSpinning
                      ? "Picking next…"
                      : hasSpun
                        ? groupMode && lastTurnPlayer !== null
                          ? `Landed · Player ${lastTurnPlayer + 1}`
                          : "Winner"
                        : "On the wheel"}
                  </Badge>
                  <DifficultyBadge
                    difficulty={activeWinner.difficulty}
                    size="sm"
                  />
                </div>
                <span className="text-xs font-bold text-ink-secondary">
                  {categoryNames[activeWinner.category] ?? activeWinner.category}
                </span>
              </div>

              <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)]">
                <div className="mx-auto w-full max-w-[220px] overflow-hidden rounded-card border border-ink/10 bg-surface shadow-subtle">
                  <DrawingImage
                    image={activeWinner.image}
                    variant="generator-reference"
                    eager
                    fetchPriority="high"
                    className="rounded-none p-2.5"
                  />
                </div>

                <div className="flex min-w-0 flex-col gap-3">
                  <h2 className="font-display text-2xl leading-7 font-extrabold text-ink [overflow-wrap:anywhere]">
                    {activeWinner.title}
                  </h2>
                  <p className="flex items-start gap-2 text-sm leading-5 text-ink-secondary">
                    <Lightbulb
                      className="mt-0.5 size-4 shrink-0 text-teal"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="font-bold text-ink">First mark:</strong>{" "}
                      {activeWinner.startingTip}
                    </span>
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<BookOpen className="size-4" />}
                      onClick={() => openDrawing(activeWinner.id)}
                    >
                      Show Me How
                    </Button>
                    <SaveDrawingButton
                      drawingId={activeWinner.id}
                      drawingTitle={activeWinner.title}
                      variant="pill"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isSpinning || wheelEmpty}
                  leftIcon={<Trash2 className="size-4" />}
                  onClick={() =>
                    handleRemoveById(activeWinner.id, "Removed winner")
                  }
                >
                  Remove Winner
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isSpinning || history.length === 0}
                  leftIcon={<Undo2 className="size-4" />}
                  onClick={handleUndo}
                >
                  Undo
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isSpinning}
                  leftIcon={<RotateCcw className="size-4" />}
                  onClick={handleReset}
                >
                  Reset Wheel
                </Button>
              </div>
            </>
          ) : (
            <div className="flex min-h-[18rem] flex-col items-center justify-center gap-3 p-4 text-center">
              <p className="font-display text-xl font-extrabold text-ink">
                Add a drawing to get started
              </p>
              <p className="max-w-[38ch] text-sm text-ink-secondary">
                Choose drawings from the shortlist picker below or restore the
                starter 6 across all subjects.
              </p>
              <Button variant="secondary" size="sm" onClick={handleReset}>
                Restore Starter 6
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Editable Shortlist & Group Turns */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {/* Text Shortlist */}
        <section
          aria-labelledby="wheel-shortlist-heading"
          className="flex flex-col gap-4 rounded-card-lg border border-border bg-surface p-5 shadow-subtle"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="wheel-shortlist-heading"
                className="font-display text-xl font-extrabold text-ink"
              >
                Wheel Shortlist ({shortlistCards.length}/{MAX_WHEEL_ENTRIES})
              </h2>
              <p className="text-xs font-medium text-ink-secondary">
                Only published drawings appear here. Edit any time between spins.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={isSpinning}
                onClick={handleReset}
              >
                Starter 6
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={isSpinning || wheelEmpty}
                onClick={handleClear}
              >
                Clear All
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="wheel-add-select" className="sr-only">
              Choose a published drawing to add to the wheel
            </label>
            <select
              id="wheel-add-select"
              value={addSelection}
              disabled={isSpinning || wheelFull || addableChoices.length === 0}
              onChange={(e) => setAddSelection(e.target.value)}
              className="min-h-10 min-w-0 flex-1 rounded-button-sm border border-border bg-paper px-3 text-sm font-bold text-ink focus-visible:outline-2 focus-visible:outline-teal"
            >
              <option value="">
                {wheelFull
                  ? `Wheel is full (${MAX_WHEEL_ENTRIES} max)`
                  : addableChoices.length === 0
                    ? "All published drawings are on the wheel"
                    : "Add a published drawing…"}
              </option>
              {addableChoices.map((card) => (
                <option key={card.id} value={card.id}>
                  {card.title} ({categoryNames[card.category] ?? card.category})
                </option>
              ))}
            </select>
            <Button
              variant="secondary"
              size="md"
              disabled={isSpinning || !addSelection || wheelFull}
              leftIcon={<Plus className="size-4" />}
              onClick={handleAddDrawing}
            >
              Add
            </Button>
          </div>

          {shortlistCards.length === 0 ? (
            <p className="rounded-card border border-dashed border-border-strong bg-paper/60 px-4 py-5 text-center text-sm text-ink-secondary">
              No drawings selected yet. Add one above or press Starter 6.
            </p>
          ) : (
            <ul
              role="list"
              className="grid grid-cols-1 gap-2 sm:grid-cols-2"
              aria-label="Current drawings on the wheel"
            >
              {shortlistCards.map((card, i) => {
                const isWinner = winnerId === card.id && hasSpun;
                const swatch =
                  WHEEL_SEGMENT_COLORS[i % WHEEL_SEGMENT_COLORS.length];
                return (
                  <li
                    key={card.id}
                    className={cn(
                      "flex min-w-0 items-center justify-between gap-2 rounded-card border px-3 py-2",
                      isWinner
                        ? "border-teal bg-mint/40"
                        : "border-border bg-paper/60",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="size-3.5 shrink-0 rounded-full border border-ink/50"
                        style={{ backgroundColor: swatch }}
                      />
                      <div className="min-w-0">
                        <p className="text-sm leading-5 font-bold text-ink [overflow-wrap:anywhere]">
                          {card.title}
                        </p>
                        <p className="text-[11px] font-semibold text-ink-secondary">
                          {categoryNames[card.category] ?? card.category}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={isSpinning}
                      onClick={() => handleRemoveById(card.id, "Removed")}
                      aria-label={`Remove ${card.title} from wheel`}
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-button-sm text-ink-secondary transition-colors [@media(hover:hover)]:hover:bg-surface [@media(hover:hover)]:hover:text-ink disabled:opacity-40"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Group turns card */}
        <section
          aria-labelledby="wheel-turns-heading"
          className="flex flex-col gap-4 rounded-card-lg border border-border bg-yellow/25 p-5 shadow-subtle"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="wheel-turns-heading"
                className="font-display text-xl font-extrabold text-ink"
              >
                Group Turns
              </h2>
              <p className="text-xs leading-5 font-medium text-ink-secondary">
                Drawing with friends or a class? Track whose turn is next
                automatically after each spin.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={groupMode}
              onClick={() => {
                setGroupMode((prev) => !prev);
                setLastTurnPlayer(null);
              }}
              className={cn(
                "inline-flex min-h-9 shrink-0 items-center rounded-pill border px-3.5 text-xs font-extrabold transition-colors",
                groupMode
                  ? "border-teal bg-teal text-on-teal"
                  : "border-border bg-surface text-ink",
              )}
            >
              {groupMode ? "On" : "Off"}
            </button>
          </div>

          {groupMode && (
            <div className="flex flex-col gap-3 rounded-card border border-ink/10 bg-surface p-4">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="wheel-player-count"
                  className="text-sm font-bold text-ink"
                >
                  Number of players
                </label>
                <select
                  id="wheel-player-count"
                  value={playerCount}
                  onChange={(e) =>
                    handlePlayerCountChange(Number(e.target.value))
                  }
                  className="min-h-10 rounded-button-sm border border-border bg-paper px-3 text-sm font-bold text-ink"
                >
                  {Array.from(
                    { length: MAX_WHEEL_PLAYERS - MIN_WHEEL_PLAYERS + 1 },
                    (_, idx) => MIN_WHEEL_PLAYERS + idx,
                  ).map((n) => (
                    <option key={n} value={n}>
                      {n} players
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-sm font-semibold text-teal">
                Up next: Player {playerIndex + 1} of {playerCount}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setPlayerIndex(0);
                  setLastTurnPlayer(null);
                  announce("Turn counter reset to Player 1.");
                }}
              >
                Reset to Player 1
              </Button>
            </div>
          )}

          <p className="mt-auto text-xs leading-5 text-ink-secondary">
            Your shortlist and turn order stay strictly in this browser tab — no
            sign-in or saved tracking required.
          </p>
        </section>
      </div>
    </div>
  );
}
