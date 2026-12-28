import { cn } from "@/lib/cn";

export type CrescentStep = 1 | 2 | 3 | 4 | "final";

const STEP_META: Record<CrescentStep, { label: string; desc: string }> = {
  1: {
    label: "Step 1 — Outer circle",
    desc: "Sketch one full outer circle lightly with a dashed vertical centerline.",
  },
  2: {
    label: "Step 2 — Offset circle",
    desc: "Overlap a slightly smaller dashed circle shifted upward and right to carve out the crescent.",
  },
  3: {
    label: "Step 3 — Keep the crescent outline",
    desc: "Trace the darker crescent shape between the two crossing points; the faint dashed arc on the right marks what to erase.",
  },
  4: {
    label: "Step 4 — Inner belly shading",
    desc: "Fill the crescent warm yellow and tuck a soft orange curve just inside the rounded left edge.",
  },
  final: {
    label: "Finished Crescent Moon",
    desc: "Warm yellow crescent moon with a soft left-edge stroke, one tilted oval crater, one small round crater, a periwinkle four-point sparkle, and one tiny dot.",
  },
};

/**
 * Single-geometry registered SVG builder for crescent moon construction so
 * outer circle (124, 110, r=72) and cutout circle (156, 92, r=58) never shift
 * across steps 1 through final.
 */
export function CrescentMoonStepDiagram({
  step,
  className,
}: {
  step: CrescentStep;
  className?: string;
}) {
  const meta = STEP_META[step];
  // Intersection points of (124,110,72) & (156,92,58) approximated smoothly for clean horns:
  const crescentPath =
    "M 149 42 A 72 72 0 1 0 190 139 A 58 58 0 0 1 149 42 Z";

  return (
    <svg
      role="img"
      aria-label={`${meta.label}: ${meta.desc}`}
      viewBox="0 0 260 220"
      fill="none"
      className={cn("mx-auto aspect-square w-full max-w-[240px]", className)}
    >
      <desc>{meta.desc}</desc>

      {step === 1 && (
        <>
          <circle
            cx="124"
            cy="110"
            r="72"
            fill="#FFF3DB"
            stroke="#222849"
            strokeWidth="4"
          />
          <line
            x1="124"
            y1="26"
            x2="124"
            y2="194"
            stroke="#14645D"
            strokeWidth="1.75"
            strokeDasharray="5 6"
            opacity="0.7"
          />
        </>
      )}

      {step === 2 && (
        <>
          <circle
            cx="124"
            cy="110"
            r="72"
            fill="#FFF3DB"
            stroke="#222849"
            strokeWidth="4"
          />
          <circle
            cx="156"
            cy="92"
            r="58"
            fill="#FFFFFF"
            fillOpacity="0.88"
            stroke="#14645D"
            strokeWidth="3"
            strokeDasharray="6 6"
          />
        </>
      )}

      {step === 3 && (
        <>
          {/* Faint erased guide arcs */}
          <circle
            cx="124"
            cy="110"
            r="72"
            stroke="#6E788E"
            strokeWidth="2"
            strokeDasharray="4 6"
            opacity="0.45"
          />
          <path
            d={crescentPath}
            fill="#FFCB59"
            fillOpacity="0.35"
            stroke="#222849"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </>
      )}

      {(step === 4 || step === "final") && (
        <>
          <path
            d={crescentPath}
            fill="#FFCB59"
            stroke="#222849"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          {/* Subtle inner rim shadow */}
          <path
            d="M 110 52 A 64 64 0 0 0 132 172"
            stroke="#FFB266"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.7"
          />
        </>
      )}

      {step === "final" && (
        <>
          {/* Two tiny gentle crater ovals + twinkle dots */}
          <ellipse
            cx="84"
            cy="112"
            rx="7"
            ry="10"
            transform="rotate(-14 84 112)"
            fill="#FFB266"
            fillOpacity="0.55"
            stroke="#222849"
            strokeWidth="2.5"
          />
          <circle
            cx="94"
            cy="144"
            r="5"
            fill="#FFB266"
            fillOpacity="0.55"
            stroke="#222849"
            strokeWidth="2.2"
          />
          <path
            d="M178 68 L181 76 L189 79 L181 82 L178 90 L175 82 L167 79 L175 76 Z"
            fill="#899DEC"
            stroke="#222849"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="198" cy="108" r="3" fill="#222849" />
        </>
      )}
    </svg>
  );
}

/**
 * Finished full moon diagram demonstrating varied crater sizes (large, medium,
 * tiny) with asymmetric spacing and a subtle curved shadow band.
 */
export function FullMoonDiagram({ className }: { className?: string }) {
  return (
    <svg
      role="img"
      aria-label="Finished full moon showing a warm cream circle with five varied indented periwinkle craters in large, medium, and tiny sizes plus lower-right shadow curve"
      viewBox="0 0 260 220"
      fill="none"
      className={cn("mx-auto aspect-square w-full max-w-[240px]", className)}
    >
      <desc>
        Full moon built from one circle and five varied crater ovals — one
        large, two medium, and two tiny — placed unevenly with inner crescent
        shading on the upper-left rim of each crater.
      </desc>
      {/* Main circle */}
      <circle
        cx="130"
        cy="110"
        r="72"
        fill="#FFF3DB"
        stroke="#222849"
        strokeWidth="4.2"
      />
      {/* Gentle lower-right shadow arc */}
      <path
        d="M180 60 A72 72 0 0 1 82 162 A62 62 0 0 0 180 60 Z"
        fill="#899DEC"
        opacity="0.35"
      />
      {/* Large crater */}
      <ellipse
        cx="104"
        cy="92"
        rx="18"
        ry="15"
        transform="rotate(-18 104 92)"
        fill="#899DEC"
        fillOpacity="0.4"
        stroke="#222849"
        strokeWidth="3"
      />
      <path
        d="M90 88 A16 13 0 0 1 116 82"
        stroke="#222849"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.6"
      />
      {/* Medium craters */}
      <ellipse
        cx="154"
        cy="128"
        rx="13"
        ry="11"
        transform="rotate(12 154 128)"
        fill="#899DEC"
        fillOpacity="0.4"
        stroke="#222849"
        strokeWidth="2.8"
      />
      <circle
        cx="148"
        cy="76"
        r="9"
        fill="#899DEC"
        fillOpacity="0.35"
        stroke="#222849"
        strokeWidth="2.6"
      />
      {/* Tiny craters */}
      <circle
        cx="104"
        cy="142"
        r="6"
        fill="#899DEC"
        fillOpacity="0.35"
        stroke="#222849"
        strokeWidth="2.4"
      />
      <circle cx="174" cy="96" r="4" fill="#222849" opacity="0.55" />
    </svg>
  );
}

/**
 * Correction pair showing why moon horns turn blunt and how shifting the
 * offset circle produces crisp tapered points.
 */
export function BluntVsTaperedTips({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      <figure className="flex flex-col gap-3 rounded-card-lg border border-coral/60 bg-coral/15 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Blunt crescent mistake where the inner cutout circle sits too close to the center, leaving thick stubby rounded ends"
          viewBox="0 0 260 180"
          fill="none"
          className="mx-auto w-full max-w-[230px]"
        >
          <desc>
            When the cutout curve is drawn freehand or too steeply inside, the
            tips round off into thick blunt mittens instead of sharp crescents.
          </desc>
          <path
            d="M148 34 A58 58 0 1 0 148 146 C126 144 102 122 102 90 C102 58 126 36 148 34 Z"
            fill="#FFAD95"
            stroke="#222849"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="148" cy="36" r="9" stroke="#C43B2B" strokeWidth="2.5" strokeDasharray="3 3" />
          <circle cx="148" cy="144" r="9" stroke="#C43B2B" strokeWidth="2.5" strokeDasharray="3 3" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Common Mistake: Blunt Points
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Bending the inner curve too tightly turns the ends thick and
            stubby.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col gap-3 rounded-card-lg border border-teal/40 bg-mint/25 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Fixed tapered crescent where a smooth offset circle sweeps cleanly into sharp delicate moon tips"
          viewBox="0 0 260 180"
          fill="none"
          className="mx-auto w-full max-w-[230px]"
        >
          <desc>
            Let the inner arc meet the outer circle edge at a shallow glancing
            angle so both horns pinch naturally to clean tapered points.
          </desc>
          <path
            d="M150 28 A62 62 0 1 0 176 122 A49 49 0 0 1 150 28 Z"
            fill="#FFCB59"
            stroke="#222849"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="150" cy="28" r="8" stroke="#14645D" strokeWidth="2.5" />
          <circle cx="176" cy="122" r="8" stroke="#14645D" strokeWidth="2.5" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Fix: Glancing Circle Curves
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Shift the second circle slightly smaller and farther out so both
            arcs pinch gently into crisp tips.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

/**
 * Optional reflection challenge: full moon resting above calm horizontal water
 * with shrinking broken shimmer lines underneath.
 */
export function MoonReflectionDiagram({ className }: { className?: string }) {
  return (
    <svg
      role="img"
      aria-label="Optional moon reflection challenge showing a warm cream full moon above a flat indigo horizon line with horizontal shimmer ripples narrowing downward"
      viewBox="0 0 320 200"
      fill="none"
      className={cn("mx-auto w-full max-w-[300px]", className)}
    >
      <desc>
        Draw a flat horizon line under the moon, then stack short horizontal
        reflection strokes — widest near the horizon and narrower as they drop
        toward the bottom edge.
      </desc>
      <rect x="20" y="16" width="280" height="168" rx="22" fill="#222849" />
      <circle cx="160" cy="68" r="28" fill="#FFF3DB" />
      <circle cx="150" cy="62" r="6" fill="#899DEC" opacity="0.45" />
      <circle cx="170" cy="76" r="4" fill="#899DEC" opacity="0.4" />
      {/* Tiny stars */}
      <circle cx="68" cy="48" r="2.5" fill="#FFCB59" />
      <circle cx="246" cy="42" r="2" fill="#FFFFFF" />
      <circle cx="96" cy="84" r="1.8" fill="#FFFFFF" />
      <circle cx="222" cy="78" r="2.5" fill="#FFCB59" />
      {/* Horizon line */}
      <line x1="20" y1="112" x2="300" y2="112" stroke="#899DEC" strokeWidth="3" />
      {/* Narrowing shimmer ticks */}
      <line x1="120" y1="124" x2="200" y2="124" stroke="#FFF3DB" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
      <line x1="130" y1="136" x2="190" y2="136" stroke="#FFCB59" strokeWidth="3.5" strokeLinecap="round" opacity="0.8" />
      <line x1="138" y1="148" x2="182" y2="148" stroke="#FFF3DB" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      <line x1="148" y1="160" x2="172" y2="160" stroke="#FFF3DB" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
      <line x1="154" y1="171" x2="166" y2="171" stroke="#FFCB59" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
    </svg>
  );
}
