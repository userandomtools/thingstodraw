import { cn } from "@/lib/cn";

export type StrawberryStep = 1 | 2 | 3 | 4;
export type StrawberryExpression = "happy" | "sleepy" | "surprised";

const BERRY_PATH =
  "M 110 66 C 154 66 178 88 172 132 C 166 176 138 202 110 202 C 82 202 54 176 48 132 C 42 88 66 66 110 66 Z";

const CROWN_PATH =
  "M 110 56 C 118 42 126 36 131 39 C 127 49 121 56 118 62 C 134 55 151 56 158 64 C 145 70 135 72 125 70 C 133 80 136 89 131 95 C 121 89 114 81 110 73 C 106 81 99 89 89 95 C 84 89 87 80 95 70 C 85 72 75 70 62 64 C 69 56 86 55 102 62 C 99 56 93 49 89 39 C 94 36 102 42 110 56 Z";

const SEEDS = [
  [74, 108],
  [146, 108],
  [66, 136],
  [154, 136],
  [78, 166],
  [142, 166],
  [110, 182],
  [94, 102],
  [126, 102],
] as const;

function ExpressionMarks({ expression }: { expression: StrawberryExpression }) {
  if (expression === "sleepy") {
    return (
      <g stroke="#222849" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M 81 131 Q 89 138 97 131" />
        <path d="M 123 131 Q 131 138 139 131" />
        <path d="M 103 147 Q 110 153 117 147" />
        <ellipse cx="75" cy="144" rx="8" ry="4.5" fill="#FF786A" stroke="none" opacity="0.45" />
        <ellipse cx="145" cy="144" rx="8" ry="4.5" fill="#FF786A" stroke="none" opacity="0.45" />
      </g>
    );
  }
  if (expression === "surprised") {
    return (
      <g>
        <circle cx="89" cy="129" r="6" fill="#222849" />
        <circle cx="131" cy="129" r="6" fill="#222849" />
        <circle cx="87" cy="127" r="2" fill="#FFFFFF" />
        <circle cx="129" cy="127" r="2" fill="#FFFFFF" />
        <ellipse cx="110" cy="149" rx="6" ry="7.5" fill="#222849" />
        <ellipse cx="75" cy="144" rx="8" ry="4.5" fill="#FF786A" stroke="none" opacity="0.45" />
        <ellipse cx="145" cy="144" rx="8" ry="4.5" fill="#FF786A" stroke="none" opacity="0.45" />
      </g>
    );
  }
  return (
    <g>
      <path
        d="M 81 134 Q 89 124 97 134"
        stroke="#222849"
        strokeWidth="4.2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 123 134 Q 131 124 139 134"
        stroke="#222849"
        strokeWidth="4.2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 101 144 Q 110 154 119 144"
        stroke="#222849"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="76" cy="144" rx="9" ry="5" fill="#FF786A" opacity="0.55" />
      <ellipse cx="144" cy="144" rx="9" ry="5" fill="#FF786A" opacity="0.55" />
    </g>
  );
}

/**
 * Coherent single-geometry inline SVG builder for the 4-step Smiling Strawberry
 * tutorial so contours, leaves, eyes, and seeds align identically across steps.
 */
export function StrawberryStepDiagram({
  step,
  expression = "happy",
  className,
  label,
}: {
  step: StrawberryStep;
  expression?: StrawberryExpression;
  className?: string;
  label: string;
}) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 220 224"
      fill="none"
      className={cn("mx-auto aspect-square w-full max-w-[210px]", className)}
    >
      <desc>
        {step === 1
          ? "Step 1 rounded strawberry silhouette with a temporary dashed center guide line to erase once the crown and eyes are placed."
          : step === 2
            ? "Step 2 adds the leafy crown and short tilted stem over the same contour; the temporary center guide line is removed."
            : step === 3
              ? `Step 3 adds low, wide ${expression} eyes, blush ovals, and a small mouth on the same outline.`
              : `Step 4 shades the berry coral-red with warm yellow teardrop seeds and a small upper-left highlight, using the ${expression} expression.`}
      </desc>
      {/* Subtle vertical guide axis on step 1 */}
      {step === 1 && (
        <line
          x1="110"
          y1="38"
          x2="110"
          y2="212"
          stroke="#6E788E"
          strokeWidth="1.75"
          strokeDasharray="5 6"
          opacity="0.55"
        />
      )}

      {/* Main berry silhouette — identical path across all 4 steps */}
      <path
        d={BERRY_PATH}
        fill={step === 4 ? "#FF786A" : step === 1 ? "#FFFFFF" : "#FFF3DB"}
        stroke="#222849"
        strokeWidth="4.8"
        strokeLinejoin="round"
      />

      {/* Step 2+: stem + leafy crown */}
      {step >= 2 && (
        <g>
          <path
            d="M 106 58 Q 108 38 116 26"
            stroke="#222849"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 106 58 Q 108 38 116 26"
            stroke="#A8E6CF"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d={CROWN_PATH}
            fill={step >= 3 ? "#A8E6CF" : "#D9F2E8"}
            stroke="#222849"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* Step 3+: low wide eyes, smile, and blush marks */}
      {step >= 3 && <ExpressionMarks expression={expression} />}

      {/* Step 4: warm yellow teardrop seeds + gentle sheen */}
      {step === 4 && (
        <g>
          <ellipse
            cx="74"
            cy="92"
            rx="9"
            ry="15"
            transform="rotate(24 74 92)"
            fill="#FFF3DB"
            opacity="0.38"
          />
          {SEEDS.map(([cx, cy]) => (
            <ellipse
              key={`${cx}-${cy}`}
              cx={cx}
              cy={cy}
              rx="3"
              ry="4.8"
              fill="#FFCB59"
              stroke="#222849"
              strokeWidth="1.8"
            />
          ))}
        </g>
      )}
    </svg>
  );
}
