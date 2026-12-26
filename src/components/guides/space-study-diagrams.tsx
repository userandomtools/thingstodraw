import { cn } from "@/lib/cn";
import { RingedPlanetDiagram } from "./ringed-planet-step-diagram";

/**
 * Three worked space construction studies: hidden back edge of a planetary
 * ring (reusing RingedPlanetDiagram), crescent moon from two offset circles,
 * and asymmetric star spacing with three sizes.
 */
export function SpaceStudyTrio({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 md:grid-cols-3", className)}>
      {/* 1. Hidden ring edge (reuses shared RingedPlanetDiagram geometry) */}
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <RingedPlanetDiagram stage="hidden" className="max-w-[230px]" />
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Ring: Erase the Hidden Edge
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Draw the full tilted oval first, then erase only the dashed arc
            passing behind the sphere.
          </span>
        </figcaption>
      </figure>

      {/* 2. Crescent moon from two offset circles */}
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-yellow/20 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Crescent moon construction diagram using two overlapping offset circles where the inner dashed cutout leaves a plump warm yellow crescent"
          viewBox="0 0 260 220"
          fill="none"
          className="mx-auto aspect-square w-full max-w-[230px]"
        >
          <desc>
            Start with one full outer circle, overlap a slightly smaller offset
            circle on one side as a temporary cutout guide, and darken only the
            plump crescent left behind.
          </desc>
          {/* Full outer moon circle guide */}
          <circle cx="122" cy="112" r="70" fill="#FFCB59" stroke="#222849" strokeWidth="4" />
          {/* Inner offset cutout circle */}
          <circle cx="154" cy="96" r="56" fill="#FFFDF7" stroke="#14645D" strokeWidth="2.5" strokeDasharray="6 6" />
          {/* Crisp front crescent outline */}
          <path
            d="M150 48 A70 70 0 1 0 184 148 A56 56 0 0 1 150 48 Z"
            fill="#FFCB59"
            stroke="#222849"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Crescent: Two Offset Circles
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Overlap a second circle slightly higher and to the side so the tips
            taper evenly instead of pinching flat.
          </span>
        </figcaption>
      </figure>

      {/* 3. Star spacing: 3 sizes, asymmetric gaps */}
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-lavender/35 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Star spacing diagram pairing one large four-point star, two medium stars, and tiny scattered dots in an uneven triangle rhythm"
          viewBox="0 0 260 220"
          fill="none"
          className="mx-auto aspect-square w-full max-w-[230px]"
        >
          <desc>
            Place stars in three distinct sizes — big, medium, and tiny dot —
            spaced along an uneven triangle instead of even rows.
          </desc>
          {/* Light uneven rhythm triangle */}
          <path d="M74 78 L186 64 L148 168 Z" stroke="#14645D" strokeWidth="1.75" strokeDasharray="5 6" opacity="0.55" />
          {/* Large star */}
          <path
            d="M74 44 L83 69 L108 78 L83 87 L74 112 L65 87 L40 78 L65 69 Z"
            fill="#FFCB59"
            stroke="#222849"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Medium star 1 */}
          <path
            d="M186 42 L192 58 L208 64 L192 70 L186 86 L180 70 L164 64 L180 58 Z"
            fill="#FFF3DB"
            stroke="#222849"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Medium star 2 */}
          <path
            d="M148 148 L153 163 L168 168 L153 173 L148 188 L143 173 L128 168 L143 163 Z"
            fill="#899DEC"
            stroke="#222849"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Tiny accent dots */}
          <circle cx="132" cy="52" r="4" fill="#222849" />
          <circle cx="204" cy="126" r="3.5" fill="#FF786A" />
          <circle cx="62" cy="156" r="3" fill="#222849" />
          <circle cx="102" cy="134" r="2.5" fill="#FFCB59" stroke="#222849" strokeWidth="1.5" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Stars: Three Sizes, Uneven Gaps
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Mix one big star, two medium stars, and tiny dots on an uneven
            triangle so the sky feels airy rather than stamped.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}
