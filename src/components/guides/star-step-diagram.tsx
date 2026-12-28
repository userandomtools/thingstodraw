import { cn } from "@/lib/cn";

export type StarStep = 1 | 2 | 3 | "final";

// Exact regular 5-point star geometry centered at (130, 114), outer r = 74
const CX = 130;
const CY = 114;
const R_OUT = 74;
const R_IN = 28.27; // R_OUT * sin(18°) / sin(54°)

function polar(r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [
    Number((CX + r * Math.cos(rad)).toFixed(2)),
    Number((CY + r * Math.sin(rad)).toFixed(2)),
  ];
}

// Vertices clockwise from top (-90°)
const OUTER = [0, 1, 2, 3, 4].map((i) => polar(R_OUT, -90 + i * 72));
const INNER = [0, 1, 2, 3, 4].map((i) => polar(R_IN, -54 + i * 72));

// Continuous drawing order: Top -> Lower-Left -> Upper-Right -> Upper-Left -> Lower-Right -> Top
const DRAW_ORDER = [0, 3, 1, 4, 2] as const;

const OUTER_SILHOUETTE =
  OUTER.map((pt, i) => `L ${pt[0]} ${pt[1]} L ${INNER[i][0]} ${INNER[i][1]}`)
    .join(" ")
    .replace(/^L /, "M ") + " Z";

const CROSSING_PATH =
  DRAW_ORDER.map((idx) => `L ${OUTER[idx][0]} ${OUTER[idx][1]}`)
    .join(" ")
    .replace(/^L /, "M ") + " Z";

const INNER_PENTAGON =
  INNER.map((pt) => `L ${pt[0]} ${pt[1]}`)
    .join(" ")
    .replace(/^L /, "M ") + " Z";

const STEP_META: Record<StarStep, { label: string; desc: string }> = {
  1: {
    label: "Step 1 — Point order",
    desc: "Place five evenly spaced dots around one faint circle and plan the connecting sequence 1 through 5.",
  },
  2: {
    label: "Step 2 — Crossing lines",
    desc: "Connect the dots continuously in order (1 → 2 → 3 → 4 → 5 → 1) to create a balanced crossing star.",
  },
  3: {
    label: "Step 3 — Clean up center",
    desc: "With the outer circle removed, darken the outer ten edges; the dashed inner pentagon marks the last lines to erase.",
  },
  final: {
    label: "Finished Five-Point Star",
    desc: "Warm yellow five-point star with a dark indigo outline, five thin orange center lines, and one small cream highlight dot.",
  },
};

/**
 * Mathematically exact registered SVG builder for a regular five-point star.
 */
export function StarStepDiagram({
  step,
  className,
}: {
  step: StarStep;
  className?: string;
}) {
  const meta = STEP_META[step];

  return (
    <svg
      role="img"
      aria-label={`${meta.label}: ${meta.desc}`}
      viewBox="0 0 260 220"
      fill="none"
      className={cn("mx-auto aspect-square w-full max-w-[240px]", className)}
    >
      <desc>{meta.desc}</desc>

      {(step === 1 || step === 2) && (
        <circle
          cx={CX}
          cy={CY}
          r={R_OUT}
          stroke="#14645D"
          strokeWidth="1.75"
          strokeDasharray="5 6"
          opacity="0.55"
        />
      )}

      {step === 1 &&
        DRAW_ORDER.map((vertexIdx, orderIdx) => {
          const [x, y] = OUTER[vertexIdx];
          const [lx, ly] = polar(R_OUT + 18, -90 + vertexIdx * 72);
          return (
            <g key={vertexIdx}>
              <circle cx={x} cy={y} r="6.5" fill="#FFCB59" stroke="#222849" strokeWidth="2.8" />
              <text
                x={lx}
                y={ly + 5}
                textAnchor="middle"
                fill="#222849"
                fontSize="14"
                fontWeight="800"
              >
                {orderIdx + 1}
              </text>
            </g>
          );
        })}

      {step === 2 && (
        <>
          <path
            d={CROSSING_PATH}
            stroke="#222849"
            strokeWidth="3.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {DRAW_ORDER.map((vertexIdx, orderIdx) => {
            const [x, y] = OUTER[vertexIdx];
            const [lx, ly] = polar(R_OUT + 18, -90 + vertexIdx * 72);
            return (
              <g key={vertexIdx}>
                <circle cx={x} cy={y} r="4.5" fill="#14645D" />
                <text
                  x={lx}
                  y={ly + 5}
                  textAnchor="middle"
                  fill="#14645D"
                  fontSize="12"
                  fontWeight="800"
                >
                  {orderIdx + 1}
                </text>
              </g>
            );
          })}
        </>
      )}

      {step === 3 && (
        <>
          <path
            d={OUTER_SILHOUETTE}
            fill="#FFCB59"
            fillOpacity="0.35"
            stroke="#222849"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path
            d={INNER_PENTAGON}
            stroke="#6E788E"
            strokeWidth="2.4"
            strokeDasharray="5 5"
          />
        </>
      )}

      {step === "final" && (
        <>
          <path
            d={OUTER_SILHOUETTE}
            fill="#FFCB59"
            stroke="#222849"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          {/* Subtle inner bevel rays toward center */}
          {OUTER.map(([x, y], i) => (
            <line
              key={i}
              x1={CX}
              y1={CY}
              x2={x}
              y2={y}
              stroke="#FFB266"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.7"
            />
          ))}
          <circle cx={CX - 14} cy={CY - 12} r="4" fill="#FFF3DB" opacity="0.9" />
        </>
      )}
    </svg>
  );
}

/**
 * Separate rounded four-point sparkle built on a simple dashed cross guide.
 */
export function SparkleDiagram({ className }: { className?: string }) {
  return (
    <svg
      role="img"
      aria-label="Rounded four-point sparkle constructed on a light vertical and horizontal crosshair with smooth inward curved diamond sides"
      viewBox="0 0 260 220"
      fill="none"
      className={cn("mx-auto aspect-square w-full max-w-[230px]", className)}
    >
      <desc>
        Sketch a simple plus sign first, then connect neighboring tips with
        inward curving arcs to form a crisp four-point sparkle.
      </desc>
      {/* Plus-sign construction guide */}
      <line x1="130" y1="24" x2="130" y2="196" stroke="#14645D" strokeWidth="1.75" strokeDasharray="5 6" opacity="0.6" />
      <line x1="44" y1="110" x2="216" y2="110" stroke="#14645D" strokeWidth="1.75" strokeDasharray="5 6" opacity="0.6" />
      {/* Concave rounded sparkle */}
      <path
        d="M130 34 Q138 102 206 110 Q138 118 130 186 Q122 118 54 110 Q122 102 130 34 Z"
        fill="#899DEC"
        stroke="#222849"
        strokeWidth="4.2"
        strokeLinejoin="round"
      />
      <circle cx="130" cy="110" r="8" fill="#FFF3DB" />
    </svg>
  );
}

/**
 * Side-by-side uneven-arm repair comparison.
 */
export function UnevenVsBalancedStar({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      <figure className="flex flex-col gap-3 rounded-card-lg border border-coral/60 bg-coral/15 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Lopsided freehand star mistake with one stretched low arm and a short pinched left arm"
          viewBox="0 0 260 190"
          fill="none"
          className="mx-auto w-full max-w-[230px]"
        >
          <desc>
            When drawing star points without a guide circle, one arm often
            drifts too long while another pinches too short, tilting the shape.
          </desc>
          <path
            d="M126 24 L144 74 L214 68 L156 106 L176 168 L122 128 L66 154 L94 102 L48 76 L108 74 Z"
            fill="#FFAD95"
            stroke="#222849"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="214" cy="68" r="10" stroke="#C43B2B" strokeWidth="2.5" strokeDasharray="3 3" />
          <circle cx="48" cy="76" r="10" stroke="#C43B2B" strokeWidth="2.5" strokeDasharray="3 3" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Common Mistake: Uneven Arms
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Guessing each point freehand stretches one side longer and leaves
            the star leaning.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col gap-3 rounded-card-lg border border-teal/40 bg-mint/25 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Balanced five-point star with all five tips touching a single dashed outer circle guide"
          viewBox="0 0 260 190"
          fill="none"
          className="mx-auto w-full max-w-[230px]"
        >
          <desc>
            Keeping all five tips touching one shared light circle immediately
            evens out arm length and angle.
          </desc>
          <circle cx="130" cy="96" r="66" stroke="#14645D" strokeWidth="2.2" strokeDasharray="5 5" />
          <path
            d="M130 30 L145 75 L192.8 75.6 L154.5 104 L168.8 149.4 L130 121.8 L91.2 149.4 L105.5 104 L67.2 75.6 L115 75 Z"
            fill="#FFCB59"
            stroke="#222849"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Fix: Touch Every Tip to One Circle
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Mark five dots around one light circle before connecting any lines
            so every arm ends at the exact same radius.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

/**
 * Compact dipper-style constellation exercise joining 7 varied stars with
 * light dashed connecting lines.
 */
export function ConstellationDiagram({ className }: { className?: string }) {
  const stars = [
    { x: 46, y: 120, r: 9 },
    { x: 96, y: 98, r: 6 },
    { x: 142, y: 106, r: 7 },
    { x: 184, y: 84, r: 8 },
    { x: 196, y: 136, r: 6 },
    { x: 258, y: 134, r: 9 },
    { x: 266, y: 74, r: 7 },
  ] as const;

  const linePath = "M46 120 L96 98 L142 106 L184 84 L196 136 L258 134 L266 74 L184 84";

  return (
    <svg
      role="img"
      aria-label="Dipper-style constellation exercise linking seven warm yellow and cream stars of varied sizes with delicate dashed periwinkle lines"
      viewBox="0 0 320 200"
      fill="none"
      className={cn("mx-auto w-full max-w-[320px]", className)}
    >
      <desc>
        Connect seven dots of slightly different sizes using light dashed lines:
        four points form an open bowl and three trail outward as a curved
        handle.
      </desc>
      <rect x="14" y="14" width="292" height="172" rx="22" fill="#222849" />
      <path
        d={linePath}
        stroke="#899DEC"
        strokeWidth="2.4"
        strokeDasharray="6 6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {stars.map((s, i) => (
        <path
          key={i}
          d={`M${s.x} ${s.y - s.r} L${s.x + s.r * 0.3} ${s.y - s.r * 0.3} L${s.x + s.r} ${s.y} L${s.x + s.r * 0.3} ${s.y + s.r * 0.3} L${s.x} ${s.y + s.r} L${s.x - s.r * 0.3} ${s.y + s.r * 0.3} L${s.x - s.r} ${s.y} L${s.x - s.r * 0.3} ${s.y - s.r * 0.3} Z`}
          fill={i % 2 === 0 ? "#FFCB59" : "#FFF3DB"}
        />
      ))}
      <circle cx="118" cy="48" r="2" fill="#FFFFFF" opacity="0.7" />
      <circle cx="232" cy="44" r="1.8" fill="#FFCB59" opacity="0.8" />
      <circle cx="80" cy="154" r="2" fill="#899DEC" opacity="0.7" />
    </svg>
  );
}
