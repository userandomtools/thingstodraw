import { cn } from "@/lib/cn";

/**
 * Side-by-side organic structure comparison: alternating veins along a curved
 * leaf midrib versus evenly spaced radial petals around a flower center.
 */
export function LeafVsPetalComparison({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-mint/30 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Leaf vein diagram showing a gently curved center midrib with staggered alternating side veins curving toward the pointed leaf tip"
          viewBox="0 0 280 210"
          fill="none"
          className="mx-auto w-full max-w-[260px]"
        >
          <desc>
            Organic branching: side veins alternate up the curved center stem
            instead of meeting like a flat ladder, tapering as they approach
            the tip.
          </desc>
          {/* Outer leaf */}
          <path
            d="M84 166 C60 112 96 42 184 34 C196 106 164 166 84 166 Z"
            fill="#A8E6CF"
            stroke="#222849"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* Curved stem + midrib */}
          <path
            d="M62 186 Q128 118 184 34"
            stroke="#222849"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Alternating Y-branch veins */}
          <path d="M104 140 Q124 136 144 138" stroke="#14645D" strokeWidth="3" strokeLinecap="round" />
          <path d="M118 122 Q104 106 94 94" stroke="#14645D" strokeWidth="3" strokeLinecap="round" />
          <path d="M132 106 Q152 104 168 106" stroke="#14645D" strokeWidth="3" strokeLinecap="round" />
          <path d="M146 88 Q134 74 126 62" stroke="#14645D" strokeWidth="3" strokeLinecap="round" />
          <path d="M160 70 Q174 68 182 68" stroke="#14645D" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Leaf Veins: Alternating Y-Branches
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Stagger left and right veins slightly along one curving center rib
            so the leaf feels natural rather than stiff.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-coral/25 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Flower petal symmetry diagram showing five dashed radial guide spokes spacing rounded overlapping coral petals evenly around a warm yellow center circle"
          viewBox="0 0 280 210"
          fill="none"
          className="mx-auto w-full max-w-[260px]"
        >
          <desc>
            Radial symmetry: five light dashed spokes divide the circle like a
            clock face so every petal shares matching width and angle.
          </desc>
          {/* Outer guide circle */}
          <circle cx="140" cy="105" r="76" stroke="#14645D" strokeWidth="1.75" strokeDasharray="5 6" opacity="0.55" />
          {/* 5 radial petals */}
          {[0, 72, 144, 216, 288].map((deg) => (
            <g key={deg} transform={`translate(140 105) rotate(${deg})`}>
              <ellipse cx="0" cy="-46" rx="22" ry="30" fill="#FFAD95" stroke="#222849" strokeWidth="3.5" />
              <line x1="0" y1="0" x2="0" y2="-76" stroke="#14645D" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.6" />
            </g>
          ))}
          {/* Center seed circle */}
          <circle cx="140" cy="105" r="21" fill="#FFCB59" stroke="#222849" strokeWidth="4" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Petal Symmetry: Clock-Face Spokes
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Lightly sketch the center circle and radiating spokes first so each
            petal occupies an even slice of space.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

/**
 * Three-layer mountain lake study paired with three simple tree bark texture
 * swatches showing line rhythm and pressure variation.
 */
export function MountainLakeAndBark({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      {/* 3-layer mountain lake */}
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Compact rounded mountain lake diagram built in three depth layers: pale far ridge, darker foreground peak, and calm lake reflection lines"
          viewBox="0 0 280 200"
          fill="none"
          className="mx-auto w-full max-w-[260px]"
        >
          <desc>
            Three depth layers: distant pale ridge in back, crisp darker peaks
            in the middle, and one flat horizon band with short horizontal
            water ripples across the bottom.
          </desc>
          {/* Sky/frame pill */}
          <rect x="26" y="18" width="228" height="164" rx="22" fill="#FFF3DB" stroke="#222849" strokeWidth="3.5" />
          {/* Layer 1: Far pale ridge */}
          <path d="M28 118 L92 56 L146 96 L204 48 L252 104 L252 126 L28 126 Z" fill="#899DEC" opacity="0.55" stroke="#222849" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Layer 2: Closer foreground peak */}
          <path d="M28 126 L108 78 L182 126 L252 96 L252 126 Z" fill="#A8E6CF" stroke="#222849" strokeWidth="3.5" strokeLinejoin="round" />
          {/* Layer 3: Flat lake + horizontal ripples */}
          <path d="M28 126 L252 126 L252 160 C252 172 242 180 232 180 L48 180 C36 180 28 172 28 160 Z" fill="#899DEC" stroke="#222849" strokeWidth="3.5" />
          <line x1="68" y1="142" x2="148" y2="142" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
          <line x1="168" y1="142" x2="210" y2="142" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <line x1="94" y1="158" x2="162" y2="158" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <line x1="184" y1="168" x2="220" y2="168" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          {/* Tiny sun disc */}
          <circle cx="72" cy="52" r="14" fill="#FFCB59" stroke="#222849" strokeWidth="3" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Mountain Lake: Three Layers
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Stack a pale far ridge behind a darker middle peak, then close the
            foreground with a flat water band and short ripple ticks.
          </span>
        </figcaption>
      </figure>

      {/* 3 bark texture swatches */}
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-yellow/20 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Three tree bark texture swatch squares: wavy vertical grooves, diamond ridges, and a curved wood knot swirl"
          viewBox="0 0 280 200"
          fill="none"
          className="mx-auto w-full max-w-[260px]"
        >
          <desc>
            Bark texture swatches: vertical wavy lines for pine, angled diamond
            splits for oak, and a wrapped oval eye for a tree knot.
          </desc>
          {/* Swatch 1: Wavy vertical */}
          <rect x="14" y="34" width="76" height="132" rx="12" fill="#FFF3DB" stroke="#222849" strokeWidth="3.5" />
          <path d="M30 48 Q24 84 32 114 T28 152 M48 48 Q56 80 46 112 T52 152 M68 48 Q62 90 70 120 T66 152" stroke="#222849" strokeWidth="3" strokeLinecap="round" />

          {/* Swatch 2: Diamond ridges */}
          <rect x="102" y="34" width="76" height="132" rx="12" fill="#FFB266" opacity="0.65" stroke="#222849" strokeWidth="3.5" />
          <path d="M114 54 L140 86 L166 54 M114 100 L140 132 L166 100 M140 86 L140 112 M122 146 L140 128 L158 146" stroke="#222849" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

          {/* Swatch 3: Knot swirl */}
          <rect x="190" y="34" width="76" height="132" rx="12" fill="#FFF3DB" stroke="#222849" strokeWidth="3.5" />
          <ellipse cx="228" cy="100" rx="13" ry="18" fill="#FFB266" stroke="#222849" strokeWidth="3" />
          <ellipse cx="228" cy="100" rx="5" ry="7" fill="#222849" opacity="0.7" />
          <path d="M206 48 C206 72 204 82 214 100 C204 118 206 132 206 152 M250 48 C250 72 252 82 242 100 C252 118 250 132 250 152" stroke="#222849" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Tree Bark: Three Texture Swatches
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Practice loose vertical grooves, cracked diamond ridges, and one
            oval knot swirl before covering a whole trunk.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}
