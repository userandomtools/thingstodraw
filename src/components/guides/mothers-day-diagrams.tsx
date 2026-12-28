import { cn } from "@/lib/cn";

export type MugFlowerStep = 1 | 2 | 3 | 4;

/**
 * Tiny repeating shared-memory border icons used around the card frame.
 */
function MemoryIcon({
  x,
  y,
  kind,
}: {
  x: number;
  y: number;
  kind: "leaf" | "wave" | "star" | "dot";
}) {
  if (kind === "leaf") {
    return (
      <g transform={`translate(${x} ${y})`}>
        <path
          d="M -6 4 C -6 -5 2 -7 7 -7 C 7 -1 4 6 -6 4 Z"
          fill="#A8E6CF"
          stroke="#222849"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </g>
    );
  }
  if (kind === "wave") {
    return (
      <path
        transform={`translate(${x} ${y})`}
        d="M -8 1 Q -4 -4 0 1 T 8 1"
        stroke="#899DEC"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
    );
  }
  if (kind === "star") {
    return (
      <path
        transform={`translate(${x} ${y})`}
        d="M 0 -6 L 1.6 -1.8 L 6 0 L 1.6 1.8 L 0 6 L -1.6 1.8 L -6 0 L -1.6 -1.8 Z"
        fill="#FFCB59"
        stroke="#222849"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    );
  }
  return <circle cx={x} cy={y} r="2.6" fill="#FFAD95" stroke="#222849" strokeWidth="1.3" />;
}

/**
 * Aligned 4-step builder: favorite mug -> flower tucked behind front lip ->
 * dashed memory margin -> finished shared-memory border frame.
 */
export function MugFlowerStepDiagram({
  step,
  className,
}: {
  step: MugFlowerStep;
  className?: string;
}) {
  return (
    <svg
      role="img"
      aria-label={`Favorite mug with flower step ${step}`}
      viewBox="0 0 240 240"
      fill="none"
      className={cn("mx-auto w-full max-w-[215px]", className)}
    >
      <desc>
        {step === 1 && "Light dashed margin frame with a rounded mug cylinder, open rim oval, and right-side handle."}
        {step === 2 && "A coral tulip tucked inside the mug so the stem disappears cleanly behind the front curve of the rim."}
        {step === 3 && "A faint dashed border outlines the outer margin, keeping generous open space beneath the mug for a personal message."}
        {step === 4 && "Small repeating memory icons (leaves, waves, stars, and dots) march around the outer margin around the finished mug and tulip."}
      </desc>

      {/* Outer card edge (all steps share same frame) */}
      <rect x="10" y="10" width="220" height="220" rx="14" fill="#FFFEFA" stroke="#222849" strokeWidth="2.8" />

      {/* Dashed border margin guide (Steps 3+) */}
      {step >= 3 && (
        <rect
          x="36"
          y="36"
          width="168"
          height="168"
          rx="10"
          fill="none"
          stroke="#14645D"
          strokeWidth="1.6"
          strokeDasharray="5 5"
          opacity={step === 3 ? "0.75" : "0.35"}
        />
      )}

      {/* Subtle memory border icons (Step 4) */}
      {step === 4 && (
        <g>
          {/* Top edge */}
          <MemoryIcon x={56} y={24} kind="leaf" />
          <MemoryIcon x={88} y={24} kind="star" />
          <MemoryIcon x={120} y={24} kind="wave" />
          <MemoryIcon x={152} y={24} kind="star" />
          <MemoryIcon x={184} y={24} kind="leaf" />
          {/* Bottom edge */}
          <MemoryIcon x={56} y={216} kind="dot" />
          <MemoryIcon x={88} y={216} kind="wave" />
          <MemoryIcon x={120} y={216} kind="leaf" />
          <MemoryIcon x={152} y={216} kind="wave" />
          <MemoryIcon x={184} y={216} kind="dot" />
          {/* Left edge */}
          <MemoryIcon x={24} y={64} kind="star" />
          <MemoryIcon x={24} y={102} kind="dot" />
          <MemoryIcon x={24} y={140} kind="leaf" />
          <MemoryIcon x={24} y={178} kind="star" />
          {/* Right edge */}
          <MemoryIcon x={216} y={64} kind="star" />
          <MemoryIcon x={216} y={102} kind="dot" />
          <MemoryIcon x={216} y={140} kind="leaf" />
          <MemoryIcon x={216} y={178} kind="star" />
        </g>
      )}

      {/* Mug back rim inner space */}
      <ellipse cx="114" cy="118" rx="34" ry="10" fill={step >= 2 ? "#FFF3DB" : "#FFFFFF"} stroke="#222849" strokeWidth="2.8" />

      {/* Flower stem & bloom tucked INSIDE behind the front rim (Steps 2+) */}
      {step >= 2 && (
        <g>
          {/* Stem goes behind the front rim curve */}
          <path d="M 114 124 Q 112 96 116 80" stroke="#222849" strokeWidth="6.5" strokeLinecap="round" fill="none" />
          <path d="M 114 124 Q 112 96 116 80" stroke="#77B997" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          {/* Small leaf peeking above rim */}
          <path d="M 114 114 C 98 106 94 94 102 88 C 110 88 114 102 114 114 Z" fill="#A8E6CF" stroke="#222849" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Rounded coral tulip */}
          <path
            d="M 98 76 C 98 56 106 48 110 58 L 116 46 L 122 58 C 126 48 134 56 134 76 C 134 88 124 94 116 94 C 108 94 98 88 98 76 Z"
            fill="#FF786A"
            stroke="#222849"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {step === 4 && (
            <ellipse cx="109" cy="68" rx="3.5" ry="6" transform="rotate(14 109 68)" fill="#FFF3DB" opacity="0.55" />
          )}
        </g>
      )}

      {/* Mug handle (right side) */}
      <path d="M 146 130 C 170 124 170 164 145 164" stroke="#222849" strokeWidth="9.5" strokeLinecap="round" fill="none" />
      <path d="M 146 130 C 170 124 170 164 145 164" stroke={step >= 4 ? "#899DEC" : "#FFFFFF"} strokeWidth="4.6" strokeLinecap="round" fill="none" />

      {/* Mug body drawn in front of lower stem */}
      <path
        d="M 80 118 V 166 C 80 179 95 186 114 186 C 133 186 148 179 148 166 V 118 C 140 126 88 126 80 118 Z"
        fill={step >= 4 ? "#899DEC" : "#FFFFFF"}
        stroke="#222849"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />

      {/* Front lip arc drawn cleanly over the stem */}
      <path
        d="M 80 118 C 88 126 140 126 148 118"
        stroke="#222849"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Simple heart / stripe band on mug front (Step 4) */}
      {step === 4 && (
        <path
          d="M 82 146 Q 114 154 146 146"
          stroke="#FFF3DB"
          strokeWidth="4.5"
          strokeLinecap="round"
          opacity="0.85"
        />
      )}

      {/* Light note space guide under the mug (Steps 3+) */}
      {step >= 3 && (
        <line
          x1="76"
          y1="196"
          x2="154"
          y2="196"
          stroke="#14645D"
          strokeWidth="1.4"
          strokeDasharray="3 4"
          opacity="0.55"
        />
      )}
    </svg>
  );
}

/**
 * Common mistake: flower stem drawn straight across the front rim instead of
 * tucking behind it inside the mug.
 */
export function MugStemMistake({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      <figure className="flex flex-col gap-3 rounded-card-lg border border-coral/60 bg-coral/15 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Mistake: green flower stem drawn straight in front of the mug rim so the flower looks pasted onto the outside"
          viewBox="0 0 220 170"
          fill="none"
          className="mx-auto w-full max-w-[200px]"
        >
          <desc>Drawing the stem over the front rim line flattens the mug and breaks the illusion of depth.</desc>
          <ellipse cx="110" cy="78" rx="34" ry="10" fill="#FFF3DB" stroke="#222849" strokeWidth="2.8" />
          <path d="M 76 78 V 132 C 76 144 91 150 110 150 C 129 150 144 144 144 132 V 78" fill="#FFAD95" stroke="#222849" strokeWidth="3" />
          {/* Stem mistakenly drawn ON TOP of front rim */}
          <path d="M 110 118 Q 108 76 112 42" stroke="#C43B2B" strokeWidth="5.5" strokeLinecap="round" fill="none" />
          <circle cx="112" cy="36" r="14" fill="#FF786A" stroke="#222849" strokeWidth="2.6" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Mistake: Stem Over the Rim
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            When the stem crosses the front edge of the mug, the flower looks
            taped onto the outside instead of sitting inside.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col gap-3 rounded-card-lg border border-teal/40 bg-mint/25 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Fix: green flower stem tucked behind the front rim curve of the mug"
          viewBox="0 0 220 170"
          fill="none"
          className="mx-auto w-full max-w-[200px]"
        >
          <desc>Erasing the stem below the front lip arc instantly puts the flower inside the cup.</desc>
          <ellipse cx="110" cy="78" rx="34" ry="10" fill="#FFF3DB" stroke="#222849" strokeWidth="2.8" />
          <path d="M 110 84 Q 108 62 112 42" stroke="#222849" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M 110 84 Q 108 62 112 42" stroke="#77B997" strokeWidth="3" strokeLinecap="round" fill="none" />
          <circle cx="112" cy="36" r="14" fill="#FF786A" stroke="#222849" strokeWidth="2.6" />
          <path d="M 76 78 V 132 C 76 144 91 150 110 150 C 129 150 144 144 144 132 V 78 C 136 86 84 86 76 78 Z" fill="#A8E6CF" stroke="#222849" strokeWidth="3" />
          <path d="M 76 78 C 84 86 136 86 144 78" stroke="#222849" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Fix: Stop the Stem at the Rim
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Erase the lower stem below the front lip curve so the mug wraps
            cleanly around it.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

/**
 * Caregiver variation: swap the flower + floral border for a warm blank mug
 * plus a shared-routine bottom strip (open book, leaf, steam curls, and star)
 * so the drawing fits any parent, grandparent, aunt, uncle, mentor, or caregiver.
 */
export function CaregiverVariationPair({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      <figure className="flex flex-col items-center gap-3 rounded-card-lg border border-border bg-surface p-5 text-center shadow-subtle">
        <MugFlowerStepDiagram step={4} className="max-w-[200px]" />
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Classic: Mug, Tulip &amp; Memory Border
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Periwinkle mug with a coral tulip framed by repeating leaves, waves,
            stars, and dots.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col items-center gap-3 rounded-card-lg border border-teal/40 bg-yellow/15 p-5 text-center shadow-subtle">
        <svg
          role="img"
          aria-label="Caregiver variation showing a warm mint steaming mug above a bottom strip with a tiny open book, leaf, and star and an open front area for any name"
          viewBox="0 0 240 240"
          fill="none"
          className="mx-auto w-full max-w-[200px]"
        >
          <desc>Adaptable for any parent, grandparent, or caregiver by swapping flowers for shared-routine icons and leaving the mug blank for a name.</desc>
          <rect x="10" y="10" width="220" height="220" rx="14" fill="#FFFEFA" stroke="#222849" strokeWidth="2.8" />
          {/* Gentle steam curls */}
          <path d="M 102 68 C 96 56 108 48 100 38" stroke="#222849" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M 124 66 C 118 54 130 46 122 36" stroke="#222849" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          {/* Handle */}
          <path d="M 148 92 C 174 86 174 128 147 128" stroke="#222849" strokeWidth="9.5" strokeLinecap="round" fill="none" />
          <path d="M 148 92 C 174 86 174 128 147 128" stroke="#A8E6CF" strokeWidth="4.6" strokeLinecap="round" fill="none" />
          {/* Warm blank mug for any name/note */}
          <ellipse cx="114" cy="82" rx="36" ry="10" fill="#FFF3DB" stroke="#222849" strokeWidth="2.8" />
          <path
            d="M 78 82 V 136 C 78 150 94 158 114 158 C 134 158 150 150 150 136 V 82 C 142 90 86 90 78 82 Z"
            fill="#A8E6CF"
            stroke="#222849"
            strokeWidth="3.2"
          />
          <rect x="92" y="106" width="44" height="26" rx="6" fill="#FFFEFA" stroke="#14645D" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.8" />
          {/* Divider */}
          <line x1="34" y1="176" x2="206" y2="176" stroke="#14645D" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.5" />
          {/* Shared-routine bottom strip: tiny book, leaf, star */}
          <g transform="translate(70 202)">
            <path d="M -14 -8 Q -7 -11 0 -7 V 9 Q -7 5 -14 8 Z" fill="#FFF3DB" stroke="#222849" strokeWidth="2" strokeLinejoin="round" />
            <path d="M 14 -8 Q 7 -11 0 -7 V 9 Q 7 5 14 8 Z" fill="#FFF3DB" stroke="#222849" strokeWidth="2" strokeLinejoin="round" />
          </g>
          <MemoryIcon x={120} y={202} kind="leaf" />
          <MemoryIcon x={170} y={202} kind="star" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Caregiver Swap: Blank Mug + Routine Strip
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Swap the tulip for steam curls and add a tiny strip of shared
            routines (like a book, walk leaf, and star) with a blank front label
            for any parent, grandparent, or caregiver.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}