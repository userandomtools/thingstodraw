import { cn } from "@/lib/cn";

/**
 * Three worked food shape studies: wedge triangle (watermelon), nested ovals
 * (doughnut), and expressive heart-berry face proportions (strawberry).
 */
export function FoodShapeTrio({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 md:grid-cols-3", className)}>
      {/* 1. Wedge triangle */}
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Watermelon wedge construction diagram showing a rounded triangle slice with a curved green rind strip, pale cream pith line, and five dark seeds"
          viewBox="0 0 260 220"
          fill="none"
          className="mx-auto aspect-square w-full max-w-[230px]"
        >
          <desc>
            Start with one broad triangle tipped slightly sideways, curve the
            bottom rind edge, add a parallel pith band, and tuck teardrop seeds
            in an arc.
          </desc>
          {/* Outer green rind */}
          <path d="M52 132 L134 46 L210 132 C176 184 86 184 52 132 Z" fill="#A8E6CF" stroke="#222849" strokeWidth="4" strokeLinejoin="round" />
          {/* Cream pith band */}
          <path d="M62 126 L134 52 L200 126 C170 168 92 168 62 126 Z" fill="#FFF3DB" stroke="#222849" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Coral flesh */}
          <path d="M68 122 L134 56 L194 122 C166 158 96 158 68 122 Z" fill="#FF786A" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
          {/* Dashed triangle guide */}
          <path d="M134 56 L68 122 L194 122 Z" stroke="#222849" strokeWidth="1.5" strokeDasharray="4 5" opacity="0.4" />
          {/* Teardrop seeds */}
          <ellipse cx="110" cy="122" rx="4" ry="6.5" transform="rotate(18 110 122)" fill="#222849" />
          <ellipse cx="132" cy="130" rx="4" ry="6.5" fill="#222849" />
          <ellipse cx="154" cy="122" rx="4" ry="6.5" transform="rotate(-18 154 122)" fill="#222849" />
          <ellipse cx="122" cy="100" rx="3.5" ry="5.5" transform="rotate(12 122 100)" fill="#222849" />
          <ellipse cx="146" cy="100" rx="3.5" ry="5.5" transform="rotate(-12 146 100)" fill="#222849" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Wedge: Curved Triangle
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Start with one broad triangle, bow the bottom into a shallow arc,
            and echo that curve for the rind band.
          </span>
        </figcaption>
      </figure>

      {/* 2. Doughnut nested ovals */}
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-lavender/30 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Glazed doughnut construction diagram using two nested horizontal ovals on a shared dashed center guide, wavy coral icing edge, and pastel sprinkles"
          viewBox="0 0 260 220"
          fill="none"
          className="mx-auto aspect-square w-full max-w-[230px]"
        >
          <desc>
            Two nested horizontal ovals share the exact same center point: the
            wide outer oval defines the pastry thickness and the smaller inner
            oval opens the center hole.
          </desc>
          {/* Doughnut base side thickness */}
          <ellipse cx="130" cy="122" rx="82" ry="52" fill="#FFB266" stroke="#222849" strokeWidth="4" />
          {/* Top outer oval + wavy glaze */}
          <ellipse cx="130" cy="104" rx="82" ry="50" fill="#FFAD95" stroke="#222849" strokeWidth="4" />
          <path d="M52 114 Q74 134 94 120 T136 124 T178 120 T208 112" stroke="#222849" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          {/* Dashed center axis guide */}
          <line x1="48" y1="104" x2="212" y2="104" stroke="#14645D" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.55" />
          {/* Center hole nested oval */}
          <ellipse cx="130" cy="104" rx="28" ry="15" fill="#FFFDF7" stroke="#222849" strokeWidth="4" />
          {/* Inside back thickness arc */}
          <path d="M104 108 A28 15 0 0 1 156 108" stroke="#FFB266" strokeWidth="4" strokeLinecap="round" />
          {/* Minimal sprinkles */}
          <rect x="86" y="76" width="12" height="4.5" rx="2" transform="rotate(-24 86 76)" fill="#FFCB59" stroke="#222849" strokeWidth="1.8" />
          <rect x="164" y="80" width="12" height="4.5" rx="2" transform="rotate(28 164 80)" fill="#A8E6CF" stroke="#222849" strokeWidth="1.8" />
          <rect x="128" y="68" width="12" height="4.5" rx="2" transform="rotate(8 128 68)" fill="#FFFFFF" stroke="#222849" strokeWidth="1.8" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Doughnut: Nested Ovals
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Align a wide outer oval and a smaller inner oval on the same light
            horizontal guide line before adding wavy icing.
          </span>
        </figcaption>
      </figure>

      {/* 3. Expressive berry */}
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-coral/25 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Expressive strawberry face guide showing a rounded heart body, leafy crown, wide-set dark eyes placed low near the center, small smile, and blush ovals"
          viewBox="0 0 260 220"
          fill="none"
          className="mx-auto aspect-square w-full max-w-[230px]"
        >
          <desc>
            Keep cute eyes slightly wide apart and low on the heart shape, with
            a tiny smile centered right between them and blush ovals tucked
            outward.
          </desc>
          {/* Berry heart body */}
          <path d="M130 184 C74 162 62 108 76 78 C88 56 172 56 184 78 C198 108 186 162 130 184 Z" fill="#FF786A" stroke="#222849" strokeWidth="4" strokeLinejoin="round" />
          {/* Leafy crown */}
          <path d="M130 40 L130 62" stroke="#222849" strokeWidth="4" strokeLinecap="round" />
          <path d="M74 76 L96 60 L114 78 L130 56 L146 78 L164 60 L186 76 L160 88 L130 80 L100 88 Z" fill="#A8E6CF" stroke="#222849" strokeWidth="3.5" strokeLinejoin="round" />
          {/* Low eye midline */}
          <line x1="76" y1="118" x2="184" y2="118" stroke="#14645D" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.65" />
          {/* Wide-set eyes + smile + blush */}
          <ellipse cx="102" cy="118" rx="5.5" ry="7" fill="#222849" />
          <ellipse cx="158" cy="118" rx="5.5" ry="7" fill="#222849" />
          <ellipse cx="88" cy="130" rx="10" ry="6" fill="#FFAD95" />
          <ellipse cx="172" cy="130" rx="10" ry="6" fill="#FFAD95" />
          <path d="M122 128 Q130 137 138 128" stroke="#222849" strokeWidth="3.5" strokeLinecap="round" />
          {/* Two tiny outer seeds */}
          <ellipse cx="102" cy="150" rx="3" ry="5" fill="#FFCB59" stroke="#222849" strokeWidth="1.5" />
          <ellipse cx="158" cy="150" rx="3" ry="5" fill="#FFCB59" stroke="#222849" strokeWidth="1.5" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Berry: Low Wide-Set Face
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Place eyes wide apart on the lower midline with the smile tucked
            between them, leaving room above for the leafy cap.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

/**
 * Separates a plain realistic snack study (no face) from a playful face
 * variation built on the exact same base silhouette.
 */
export function RealisticVsFaceSnack({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-yellow/20 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Plain golden toast slice drawn with curved top crust, rim shading, and jam sheen without any facial features"
          viewBox="0 0 280 180"
          fill="none"
          className="mx-auto w-full max-w-[260px]"
        >
          <desc>
            Realistic snack study: focus strictly on crust thickness, rounded
            bread shoulders, and wavy spread highlights with zero face details.
          </desc>
          <path d="M84 152 L84 82 C66 64 78 30 140 30 C202 30 214 64 196 82 L196 152 Z" fill="#FFB266" stroke="#222849" strokeWidth="4" strokeLinejoin="round" />
          <path d="M94 144 L94 84 C80 70 90 42 140 42 C190 42 200 70 186 84 L186 144 Z" fill="#FFF3DB" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
          <path d="M104 134 C96 106 108 68 140 66 C172 68 184 106 176 134 Z" fill="#FF786A" stroke="#222849" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M114 90 Q126 80 142 82" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Plain Snack Study (No Face)
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Practice crust rim thickness, toasted corners, and one bright shine
            arc across the spread.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-mint/30 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Playful face variation using the exact same toast slice silhouette plus wide-set oval eyes, coral cheek dots, and a tiny smile"
          viewBox="0 0 280 180"
          fill="none"
          className="mx-auto w-full max-w-[260px]"
        >
          <desc>
            Face variation: keep the identical toast silhouette, then add two
            dots, blush ovals, and a tiny curved smile near the lower center.
          </desc>
          <path d="M84 152 L84 82 C66 64 78 30 140 30 C202 30 214 64 196 82 L196 152 Z" fill="#FFB266" stroke="#222849" strokeWidth="4" strokeLinejoin="round" />
          <path d="M94 144 L94 84 C80 70 90 42 140 42 C190 42 200 70 186 84 L186 144 Z" fill="#FFF3DB" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="120" cy="100" rx="4.5" ry="6" fill="#222849" />
          <ellipse cx="160" cy="100" rx="4.5" ry="6" fill="#222849" />
          <ellipse cx="107" cy="110" rx="8" ry="5" fill="#FFAD95" />
          <ellipse cx="173" cy="110" rx="8" ry="5" fill="#FFAD95" />
          <path d="M132 108 Q140 116 148 108" stroke="#222849" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Cute Face Variation
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Swap surface details for wide-set eyes, blush cheeks, and a small
            smile to turn the same toast into a character.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}
