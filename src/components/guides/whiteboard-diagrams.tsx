import { cn } from "@/lib/cn";

/**
 * Shared tiny whiteboard frame chrome (rounded glossy panel + subtle tray strip).
 */
function BoardFrame({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative rounded-card border-2 border-ink/20 bg-white p-3 shadow-subtle",
        className,
      )}
    >
      {children}
      {/* Subtle marker tray bar along bottom edge */}
      <div
        aria-hidden="true"
        className="mx-auto mt-2 flex h-2 w-24 items-center justify-center gap-1.5 rounded-full bg-ink/10"
      >
        <span className="h-1 w-6 rounded-full bg-ink/60" />
        <span className="h-1 w-5 rounded-full bg-teal/70" />
      </div>
    </div>
  );
}

/**
 * Shared single-line robot outer contour for Stages 1–3 so head, torso, left arm,
 * and legs remain pixel-locked when the right arm is erased and redrawn waving.
 */
const ROBOT_BASE_STROKE =
  "M 84 62 H 136 V 92 H 122 V 102 H 146"; // stops cleanly at right shoulder!
const ROBOT_BODY_REST =
  "M 146 134 V 164 H 124 V 196 H 114 V 164 H 106 V 196 H 96 V 164 H 74 V 126 H 50 V 146 H 40 V 102 H 98 V 92 H 84 V 62";

/**
 * Three-frame whiteboard sequence: single-line robot -> erase one section ->
 * redraw the right arm raised in a wave.
 */
export function WhiteboardRobotSequence({ className }: { className?: string }) {
  const frames = [
    {
      step: 1,
      tag: "1. Single-line robot",
      caption: "Trace the head, neck, torso, arms, and legs in one continuous dry-erase loop. Lift only for eyes and mouth.",
      state: "idle" as const,
    },
    {
      step: 2,
      tag: "2. Erase one section",
      caption: "Wipe away only the right arm from shoulder to hand. Leave the head, torso, and legs completely untouched.",
      state: "erased" as const,
    },
    {
      step: 3,
      tag: "3. Change the pose",
      caption: "Redraw that single arm raised upward in teal marker and add two quick motion ticks to make it wave.",
      state: "waving" as const,
    },
  ];

  return (
    <div className={cn("grid grid-cols-1 gap-4 md:grid-cols-3", className)}>
      {frames.map((frame) => (
        <figure
          key={frame.step}
          className="flex flex-col gap-3 rounded-card-lg border border-ink/10 bg-surface p-4 shadow-card"
        >
          <BoardFrame>
            <svg
              role="img"
              aria-label={`${frame.tag}: ${frame.caption}`}
              viewBox="0 0 220 218"
              fill="none"
              className="mx-auto w-full max-w-[210px]"
            >
              <desc>{frame.caption}</desc>

              {/* Soft dry-erase fill silhouette (subtle tint so single line stands out) */}
              <rect x="84" y="62" width="52" height="30" rx="2" fill="#FFF3DB" opacity="0.4" />
              <rect x="74" y="102" width="72" height="62" rx="2" fill="#D9F2E8" opacity="0.4" />

              {/* Unchanged continuous single-line body (head -> left arm -> legs -> torso -> right shoulder) */}
              <path
                d={`${ROBOT_BASE_STROKE} ${ROBOT_BODY_REST}`}
                stroke="#222849"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Frame 1: original lowered right arm */}
              {frame.state === "idle" && (
                <path
                  d="M 146 102 H 180 V 146 H 170 V 126 H 146"
                  stroke="#222849"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Frame 2: faint dashed eraser zone showing the wiped arm */}
              {frame.state === "erased" && (
                <g>
                  <rect
                    x="148"
                    y="92"
                    width="46"
                    height="62"
                    rx="8"
                    fill="#FFFEFA"
                    stroke="#6E788E"
                    strokeWidth="1.8"
                    strokeDasharray="4 4"
                    opacity="0.7"
                  />
                  <path
                    d="M 150 104 H 180 V 144 H 170 V 126 H 150"
                    stroke="#6E788E"
                    strokeWidth="2.4"
                    strokeDasharray="4 5"
                    opacity="0.45"
                  />
                </g>
              )}

              {/* Frame 3: redrawn raised waving arm in teal marker + motion ticks */}
              {frame.state === "waving" && (
                <g>
                  <path
                    d="M 146 102 L 176 74 L 188 84 L 164 114 L 146 134"
                    stroke="#14645D"
                    strokeWidth="4.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Waving motion ticks */}
                  <path d="M 192 64 L 200 58" stroke="#14645D" strokeWidth="3" strokeLinecap="round" />
                  <path d="M 196 76 L 206 74" stroke="#14645D" strokeWidth="3" strokeLinecap="round" />
                </g>
              )}

              {/* Minimal face dots + mouth */}
              <circle cx="99" cy="75" r="3.4" fill="#222849" />
              <circle cx="121" cy="75" r="3.4" fill="#222849" />
              {frame.state === "waving" ? (
                <path d="M 102 83 Q 110 89 118 83" stroke="#14645D" strokeWidth="3" strokeLinecap="round" />
              ) : (
                <line x1="103" y1="84" x2="117" y2="84" stroke="#222849" strokeWidth="3" strokeLinecap="round" />
              )}

              {/* Simple chest button square */}
              <rect x="98" y="118" width="24" height="16" rx="3" stroke="#222849" strokeWidth="2.8" />
            </svg>
          </BoardFrame>

          <figcaption className="flex flex-col gap-1">
            <span className="font-display text-xs font-extrabold tracking-[0.04em] text-teal uppercase">
              {frame.tag}
            </span>
            <p className="text-sm leading-5 text-ink-secondary">{frame.caption}</p>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/**
 * Common mistake comparison: erasing the entire robot vs. wiping just one joint.
 */
export function WhiteboardMistakePair({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      <figure className="flex flex-col gap-3 rounded-card-lg border border-coral/60 bg-coral/15 p-5 shadow-subtle">
        <BoardFrame>
          <svg
            role="img"
            aria-label="Mistake: faint smudged outline where the entire robot was wiped away leaving nothing anchored"
            viewBox="0 0 220 140"
            fill="none"
            className="mx-auto w-full max-w-[200px]"
          >
            <desc>Erasing the whole board forces you to re-measure the head, torso, and legs from scratch.</desc>
            <ellipse cx="110" cy="72" rx="68" ry="44" fill="#6E788E" opacity="0.12" />
            <rect x="84" y="34" width="52" height="28" stroke="#6E788E" strokeWidth="2.6" strokeDasharray="5 5" opacity="0.4" />
            <rect x="74" y="68" width="72" height="44" stroke="#6E788E" strokeWidth="2.6" strokeDasharray="5 5" opacity="0.35" />
            <text x="110" y="76" textAnchor="middle" fill="#C43B2B" fontSize="11" fontWeight="800">
              lost proportions
            </text>
          </svg>
        </BoardFrame>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Mistake: Wiping the Whole Robot
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Clearing everything to move one arm leaves a smudgy ghost and forces
            you to re-measure the body every time.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col gap-3 rounded-card-lg border border-teal/40 bg-mint/25 p-5 shadow-subtle">
        <BoardFrame>
          <svg
            role="img"
            aria-label="Fix: crisp locked body with only the single shoulder-to-hand arm section cleared cleanly"
            viewBox="0 0 220 140"
            fill="none"
            className="mx-auto w-full max-w-[200px]"
          >
            <desc>Pinch a dry eraser corner to wipe only one arm while the head and torso stay crisp.</desc>
            <rect x="84" y="20" width="52" height="28" fill="#FFF3DB" stroke="#222849" strokeWidth="3.6" />
            <rect x="74" y="54" width="72" height="52" fill="#D9F2E8" stroke="#222849" strokeWidth="3.6" />
            <line x1="146" y1="54" x2="146" y2="82" stroke="#FFFFFF" strokeWidth="6" />
            <path d="M 146 54 L 180 32 L 188 42 L 158 72" stroke="#14645D" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="92" y="106" width="10" height="20" stroke="#222849" strokeWidth="3.4" />
            <rect x="118" y="106" width="10" height="20" stroke="#222849" strokeWidth="3.4" />
          </svg>
        </BoardFrame>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Fix: Wipe Only One Joint
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Use the corner of the eraser to clear just the shoulder-to-hand
            line, then redraw the new pose straight onto the locked body.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

/**
 * Four-turn group pass-the-marker relay progression shown across four mini boards.
 */
export function PassTheMarkerSequence({ className }: { className?: string }) {
  const turns = [
    { num: 1, title: "Turn 1 · Base", color: "#222849", desc: "Draw the plain robot body in dark marker." },
    { num: 2, title: "Turn 2 · Pose", color: "#14645D", desc: "Erase one arm and redraw it waving or reaching." },
    { num: 3, title: "Turn 3 · Prop", color: "#C43B2B", desc: "Add one tiny prop: a tilted antenna or balloon." },
    { num: 4, title: "Turn 4 · Mood", color: "#6F78D8", desc: "Swap the mouth line and add one sparkle beside it." },
  ] as const;

  return (
    <ol className={cn("grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {turns.map((turn) => (
        <li
          key={turn.num}
          className="flex flex-col gap-2.5 rounded-card-lg border border-border bg-surface p-3.5 shadow-subtle"
        >
          <BoardFrame className="p-2.5">
            <svg
              role="img"
              aria-label={`Pass the marker ${turn.title}: ${turn.desc}`}
              viewBox="0 0 180 150"
              fill="none"
              className="mx-auto w-full max-w-[165px]"
            >
              <desc>{turn.desc}</desc>
              {/* Base robot stays consistent across all 4 turns */}
              <rect x="66" y="46" width="48" height="28" fill="#FFF3DB" fillOpacity="0.55" stroke="#222849" strokeWidth="3.2" />
              <rect x="58" y="80" width="64" height="44" fill="#D9F2E8" fillOpacity="0.55" stroke="#222849" strokeWidth="3.2" />
              <line x1="78" y1="124" x2="78" y2="142" stroke="#222849" strokeWidth="3.4" strokeLinecap="round" />
              <line x1="102" y1="124" x2="102" y2="142" stroke="#222849" strokeWidth="3.4" strokeLinecap="round" />
              <line x1="58" y1="86" x2="36" y2="104" stroke="#222849" strokeWidth="3.4" strokeLinecap="round" />
              <circle cx="80" cy="58" r="2.8" fill="#222849" />
              <circle cx="100" cy="58" r="2.8" fill="#222849" />

              {turn.num === 1 && (
                <>
                  <line x1="122" y1="86" x2="144" y2="104" stroke="#222849" strokeWidth="3.4" strokeLinecap="round" />
                  <line x1="82" y1="67" x2="98" y2="67" stroke="#222849" strokeWidth="2.8" strokeLinecap="round" />
                </>
              )}
              {turn.num >= 2 && (
                <>
                  <line x1="122" y1="86" x2="146" y2="60" stroke="#14645D" strokeWidth="3.6" strokeLinecap="round" />
                  {turn.num === 2 && (
                    <line x1="82" y1="67" x2="98" y2="67" stroke="#222849" strokeWidth="2.8" strokeLinecap="round" />
                  )}
                </>
              )}
              {turn.num >= 3 && (
                <>
                  <line x1="90" y1="46" x2="104" y2="24" stroke="#C43B2B" strokeWidth="3.2" strokeLinecap="round" />
                  <circle cx="106" cy="21" r="5" fill="#FFAD95" stroke="#C43B2B" strokeWidth="2.4" />
                  {turn.num === 3 && (
                    <line x1="82" y1="67" x2="98" y2="67" stroke="#222849" strokeWidth="2.8" strokeLinecap="round" />
                  )}
                </>
              )}
              {turn.num >= 4 && (
                <>
                  <path d="M 80 65 Q 90 73 100 65" stroke="#6F78D8" strokeWidth="3" strokeLinecap="round" />
                  <path d="M 152 30 L 154 36 L 160 38 L 154 40 L 152 46 L 150 40 L 144 38 L 150 36 Z" fill="#FFCB59" stroke="#222849" strokeWidth="1.6" strokeLinejoin="round" />
                </>
              )}
            </svg>
          </BoardFrame>
          <span
            className="font-display text-xs font-extrabold tracking-[0.04em] uppercase"
            style={{ color: turn.color }}
          >
            {turn.title}
          </span>
          <p className="text-xs leading-5 text-ink-secondary">{turn.desc}</p>
        </li>
      ))}
    </ol>
  );
}