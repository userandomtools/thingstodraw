import { cn } from "@/lib/cn";

/**
 * Two-stage dragon breakdown: head circle, pear belly oval, and sweeping tail
 * first — then horns, folded wing, spine ridges, and paws.
 */
export function DragonBreakdown({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Dragon construction step one showing three basic shapes: a round head circle, a plump pear-shaped belly oval, and one sweeping curved tail line"
          viewBox="0 0 280 200"
          fill="none"
          className="mx-auto w-full max-w-[260px]"
        >
          <desc>
            Start with three clear pieces: a circle for the head, a tilted oval
            for the belly, and a single S-curve tail anchored low behind the
            hip.
          </desc>
          {/* Tail S-curve guide */}
          <path d="M170 144 C216 154 242 128 228 96" stroke="#14645D" strokeWidth="5" strokeLinecap="round" strokeDasharray="7 6" />
          {/* Belly oval */}
          <ellipse cx="144" cy="126" rx="44" ry="50" transform="rotate(-10 144 126)" fill="#A8E6CF" opacity="0.55" stroke="#222849" strokeWidth="4" />
          {/* Head circle */}
          <circle cx="106" cy="70" r="32" fill="#A8E6CF" opacity="0.55" stroke="#222849" strokeWidth="4" />
          {/* Snout nub guide */}
          <ellipse cx="78" cy="76" rx="18" ry="12" fill="#FFF3DB" stroke="#14645D" strokeWidth="2.5" strokeDasharray="5 5" />
          {/* Simple spine guide */}
          <path d="M106 38 C144 48 176 88 182 140" stroke="#14645D" strokeWidth="2" strokeDasharray="4 5" opacity="0.7" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            1. Head, Belly &amp; Tail
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Stack a round head on a pear-shaped belly, then sweep a single
            curling line out for the tail before adding fantasy parts.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-mint/30 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Dragon construction step two adding two stubby yellow horns, a scalloped folded wing, yellow spine ridges, two short paws, and a spade tip on the tail"
          viewBox="0 0 280 200"
          fill="none"
          className="mx-auto w-full max-w-[260px]"
        >
          <desc>
            Keep the exact same head, belly, and tail geometry, then attach
            short curved horns, one scalloped wing, spine ridge bumps, belly
            stripes, and a tiny spade tip.
          </desc>
          {/* Tail filled */}
          <path d="M168 142 C214 156 244 128 228 96" stroke="#222849" strokeWidth="18" strokeLinecap="round" />
          <path d="M168 142 C214 156 244 128 228 96" stroke="#A8E6CF" strokeWidth="10" strokeLinecap="round" />
          {/* Spade tail tip */}
          <path d="M226 98 L216 80 L236 84 L234 102 Z" fill="#FFCB59" stroke="#222849" strokeWidth="3.5" strokeLinejoin="round" />
          {/* Spine ridges */}
          <path d="M148 78 Q164 74 166 90 Q180 88 180 104 Q192 108 188 124" fill="#FFCB59" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
          {/* Folded wing */}
          <path d="M150 96 L204 54 C212 72 204 92 186 106 L160 116 Z" fill="#FFF3DB" stroke="#222849" strokeWidth="3.8" strokeLinejoin="round" />
          <path d="M158 98 L194 74 M162 106 L186 92" stroke="#222849" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          {/* Belly + legs */}
          <ellipse cx="144" cy="126" rx="44" ry="50" transform="rotate(-10 144 126)" fill="#A8E6CF" stroke="#222849" strokeWidth="4" />
          <path d="M116 112 C110 132 114 156 128 172" stroke="#FFF3DB" strokeWidth="14" strokeLinecap="round" />
          <ellipse cx="122" cy="172" rx="14" ry="8" fill="#A8E6CF" stroke="#222849" strokeWidth="3.5" />
          <ellipse cx="158" cy="172" rx="14" ry="8" fill="#A8E6CF" stroke="#222849" strokeWidth="3.5" />
          {/* Horns */}
          <path d="M100 42 L94 20 L114 38 Z" fill="#FFCB59" stroke="#222849" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M122 44 L132 22 L134 46 Z" fill="#FFCB59" stroke="#222849" strokeWidth="3.5" strokeLinejoin="round" />
          {/* Head + snout */}
          <circle cx="106" cy="70" r="32" fill="#A8E6CF" stroke="#222849" strokeWidth="4" />
          <ellipse cx="78" cy="76" rx="18" ry="12" fill="#A8E6CF" stroke="#222849" strokeWidth="3.5" />
          <circle cx="96" cy="64" r="3.5" fill="#222849" />
          <circle cx="70" cy="75" r="2.2" fill="#222849" />
          <circle cx="108" cy="77" r="6" fill="#FFAD95" opacity="0.7" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            2. Add Wing, Horns &amp; Ridges
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Clip horns to the crown, tuck one scalloped wing behind the
            shoulder, and dot a few yellow bumps down the spine.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

/**
 * Paired transformation lesson showing how one ordinary mushroom dome turns
 * into a cozy fairy cottage by swapping three details.
 */
export function MushroomToCottage({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Plain woodland mushroom silhouette with rounded spotted coral cap and thick curved cream stem"
          viewBox="0 0 280 210"
          fill="none"
          className="mx-auto w-full max-w-[260px]"
        >
          <desc>
            Start with the plain mushroom outline: one wide dome cap resting on
            a slightly flaring cream stem.
          </desc>
          {/* Stem */}
          <path d="M114 114 L106 176 C126 184 154 184 174 176 L166 114 Z" fill="#FFF3DB" stroke="#222849" strokeWidth="4" strokeLinejoin="round" />
          {/* Cap */}
          <path d="M62 114 C62 56 218 56 218 114 C180 128 100 128 62 114 Z" fill="#FF786A" stroke="#222849" strokeWidth="4" strokeLinejoin="round" />
          {/* Spots */}
          <circle cx="106" cy="92" r="10" fill="#FFF3DB" stroke="#222849" strokeWidth="2.5" />
          <circle cx="148" cy="76" r="12" fill="#FFF3DB" stroke="#222849" strokeWidth="2.5" />
          <circle cx="182" cy="96" r="9" fill="#FFF3DB" stroke="#222849" strokeWidth="2.5" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Plain Mushroom Silhouette
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Wide rounded cap plus a slightly wider bottom stem gives you a
            cozy roof overhang automatically.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-coral/25 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Mushroom transformed into a tiny cottage by adding a chimney with smoke puff, arched wooden door, glowing round yellow window, and stepping stones"
          viewBox="0 0 280 210"
          fill="none"
          className="mx-auto w-full max-w-[260px]"
        >
          <desc>
            Keep the exact same dome cap and stem outline, then add three story
            details: a tiny brick chimney, a curved arched door, and one warm
            yellow window.
          </desc>
          {/* Smoke puff */}
          <circle cx="192" cy="28" r="8" fill="#FFFFFF" stroke="#222849" strokeWidth="2.5" />
          <circle cx="206" cy="20" r="6" fill="#FFFFFF" stroke="#222849" strokeWidth="2.5" />
          {/* Chimney */}
          <rect x="176" y="42" width="18" height="36" rx="4" fill="#FFF3DB" stroke="#222849" strokeWidth="3.5" />
          {/* Stem / cottage walls */}
          <path d="M114 114 L106 176 C126 184 154 184 174 176 L166 114 Z" fill="#FFF3DB" stroke="#222849" strokeWidth="4" strokeLinejoin="round" />
          {/* Arched door */}
          <path d="M126 179 L126 150 C126 138 154 138 154 150 L154 179 Z" fill="#FFB266" stroke="#222849" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="147" cy="162" r="2.6" fill="#222849" />
          {/* Cap / cottage roof */}
          <path d="M62 114 C62 56 218 56 218 114 C180 128 100 128 62 114 Z" fill="#FF786A" stroke="#222849" strokeWidth="4" strokeLinejoin="round" />
          {/* Glowing round attic window */}
          <circle cx="140" cy="92" r="14" fill="#FFCB59" stroke="#222849" strokeWidth="3.5" />
          <line x1="126" y1="92" x2="154" y2="92" stroke="#222849" strokeWidth="2.5" />
          <line x1="140" y1="78" x2="140" y2="106" stroke="#222849" strokeWidth="2.5" />
          {/* Roof spots */}
          <circle cx="96" cy="98" r="8" fill="#FFF3DB" stroke="#222849" strokeWidth="2.5" />
          <circle cx="184" cy="96" r="8" fill="#FFF3DB" stroke="#222849" strokeWidth="2.5" />
          {/* Stepping stones */}
          <ellipse cx="140" cy="190" rx="14" ry="5" fill="#A8E6CF" stroke="#222849" strokeWidth="2.5" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Enchanted Mushroom Cottage
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Add one glowing round window on the cap, an arched wooden door on
            the stem, and a crooked chimney puff to tell a story instantly.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}
