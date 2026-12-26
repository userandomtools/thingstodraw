interface ComparisonCard {
  id: string;
  label: string;
  note: string;
  eyeY: number;
  eyeDx: number;
  blush: boolean;
  smile: "neutral" | "happy" | "sleepy";
}

const COMPARISONS: readonly ComparisonCard[] = [
  {
    id: "centered",
    label: "1. Centered features",
    note: "Eyes near the middle line read calm and neutral.",
    eyeY: 66,
    eyeDx: 14,
    blush: false,
    smile: "neutral",
  },
  {
    id: "cute",
    label: "2. Lower & wider + blush",
    note: "Dropping the eyes and adding cheeks immediately softens the mood.",
    eyeY: 79,
    eyeDx: 21,
    blush: true,
    smile: "happy",
  },
  {
    id: "sleepy",
    label: "3. Curved closed eyes",
    note: "Simple upward or downward arcs turn the same shape cozy and sleepy.",
    eyeY: 79,
    eyeDx: 20,
    blush: true,
    smile: "sleepy",
  },
];

/**
 * Side-by-side inline SVG showing how shifting eye height, spacing, cheeks,
 * and mouth curves transforms the exact same rounded silhouette.
 */
export function CuteExpressionComparison() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {COMPARISONS.map((card) => (
        <figure
          key={card.id}
          className="flex flex-col items-center gap-3 rounded-card-lg border border-border bg-surface p-4 text-center shadow-subtle"
        >
          <svg
            role="img"
            aria-label={`${card.label}: ${card.note}`}
            viewBox="0 0 140 130"
            fill="none"
            className="w-full max-w-[140px]"
          >
            <desc>
              Same rounded outline with a temporary dashed midline showing how
              moving the eyes and adding blush changes expression. {card.note}
            </desc>
            {/* Identical base rounded shape */}
            <rect
              x="22"
              y="24"
              width="96"
              height="86"
              rx="42"
              fill="#FFF3DB"
              stroke="#222849"
              strokeWidth="4.2"
            />
            <line
              x1="14"
              y1="67"
              x2="126"
              y2="67"
              stroke="#6E788E"
              strokeWidth="1.25"
              strokeDasharray="4 4"
              opacity="0.45"
            />

            {/* Eyes */}
            {card.smile === "sleepy" ? (
              <g stroke="#222849" strokeWidth="3.6" strokeLinecap="round">
                <path d={`M ${70 - card.eyeDx - 6} ${card.eyeY} Q ${70 - card.eyeDx} ${card.eyeY + 6} ${70 - card.eyeDx + 6} ${card.eyeY}`} />
                <path d={`M ${70 + card.eyeDx - 6} ${card.eyeY} Q ${70 + card.eyeDx} ${card.eyeY + 6} ${70 + card.eyeDx + 6} ${card.eyeY}`} />
              </g>
            ) : (
              <g fill="#222849">
                <circle cx={70 - card.eyeDx} cy={card.eyeY} r="4.6" />
                <circle cx={70 + card.eyeDx} cy={card.eyeY} r="4.6" />
              </g>
            )}

            {/* Cheeks */}
            {card.blush && (
              <g fill="#FF786A" opacity="0.55">
                <ellipse cx={70 - card.eyeDx - 6} cy={card.eyeY + 10} rx="7" ry="4" />
                <ellipse cx={70 + card.eyeDx + 6} cy={card.eyeY + 10} rx="7" ry="4" />
              </g>
            )}

            {/* Mouth */}
            {card.smile === "neutral" && (
              <line x1="62" y1={card.eyeY + 14} x2="78" y2={card.eyeY + 14} stroke="#222849" strokeWidth="3.4" strokeLinecap="round" />
            )}
            {card.smile === "happy" && (
              <path d={`M 62 ${card.eyeY + 10} Q 70 ${card.eyeY + 18} 78 ${card.eyeY + 10}`} stroke="#222849" strokeWidth="3.4" strokeLinecap="round" />
            )}
            {card.smile === "sleepy" && (
              <path d={`M 64 ${card.eyeY + 11} Q 70 ${card.eyeY + 16} 76 ${card.eyeY + 11}`} stroke="#222849" strokeWidth="3.2" strokeLinecap="round" />
            )}
          </svg>
          <figcaption className="flex flex-col gap-1">
            <span className="font-display text-sm font-extrabold text-ink">
              {card.label}
            </span>
            <span className="text-xs leading-5 text-ink-secondary">
              {card.note}
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
