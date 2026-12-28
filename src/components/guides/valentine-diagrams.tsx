import { cn } from "@/lib/cn";

export type HeartStemStep = 1 | 2 | 3 | 4;

/**
 * Aligned 4-step single-geometry builder showing two mirrored green stems
 * curving into a heart silhouette around a pair of small coral cherries.
 */
export function HeartStemsStepDiagram({
  step,
  className,
}: {
  step: HeartStemStep;
  className?: string;
}) {
  return (
    <svg
      role="img"
      aria-label={`Two curved stems heart step ${step}`}
      viewBox="0 0 220 200"
      fill="none"
      className={cn("mx-auto w-full max-w-[195px]", className)}
    >
      <desc>
        {step === 1 && "Light dashed vertical center line with a top junction dot and bottom target dot."}
        {step === 2 && "Two mirrored green stem curves sweep outward from the top dot and meet at the bottom to form a heart."}
        {step === 3 && "Two rounded mint leaves attach at the top curve and two overlapping coral fruit circles sit along the lower sides."}
        {step === 4 && "Thickened indigo outlines, cream highlights, and tiny curved smiles finish the paired fruit heart."}
      </desc>

      {/* Center plumb guide (Steps 1–2) */}
      {step <= 2 && (
        <line
          x1="110"
          y1="24"
          x2="110"
          y2="178"
          stroke="#14645D"
          strokeWidth="1.9"
          strokeDasharray="5 5"
          opacity="0.65"
        />
      )}

      {step === 1 && (
        <>
          <circle cx="110" cy="64" r="4.5" fill="#14645D" />
          <circle cx="110" cy="160" r="3.5" fill="#14645D" opacity="0.65" />
          <line x1="60" y1="64" x2="160" y2="64" stroke="#14645D" strokeWidth="1.6" strokeDasharray="4 5" opacity="0.45" />
        </>
      )}

      {/* Two mirrored green stems forming a heart (Steps 2+) */}
      {step >= 2 && (
        <g>
          {/* Left stem curve */}
          <path
            d="M 110 66 C 98 30 34 32 34 86 C 34 124 72 146 110 164"
            stroke="#222849"
            strokeWidth={step >= 4 ? "9" : "6.5"}
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 110 66 C 98 30 34 32 34 86 C 34 124 72 146 110 164"
            stroke="#77B997"
            strokeWidth={step >= 4 ? "4.6" : "3.2"}
            strokeLinecap="round"
            fill="none"
          />
          {/* Right stem curve */}
          <path
            d="M 110 66 C 122 30 186 32 186 86 C 186 124 148 146 110 164"
            stroke="#222849"
            strokeWidth={step >= 4 ? "9" : "6.5"}
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 110 66 C 122 30 186 32 186 86 C 186 124 148 146 110 164"
            stroke="#77B997"
            strokeWidth={step >= 4 ? "4.6" : "3.2"}
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {/* Leaves & paired cherries (Steps 3+) */}
      {step >= 3 && (
        <g>
          {/* Two small mint leaves at top stem dip */}
          <path
            d="M 108 62 C 92 46 82 32 94 24 C 106 20 112 42 108 62 Z"
            fill="#A8E6CF"
            stroke="#222849"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M 112 62 C 128 46 138 32 126 24 C 114 20 108 42 112 62 Z"
            fill="#A8E6CF"
            stroke="#222849"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Far cherry (behind) */}
          <circle cx="136" cy="116" r="28" fill={step === 4 ? "#FF786A" : "#FFAD95"} stroke="#222849" strokeWidth={step === 4 ? "3.4" : "2.8"} />
          {/* Near cherry (in front) */}
          <circle cx="88" cy="122" r="30" fill={step === 4 ? "#FF786A" : "#FFAD95"} stroke="#222849" strokeWidth={step === 4 ? "3.6" : "3"} />
        </g>
      )}

      {/* Final highlights & subtle cute smiles (Step 4) */}
      {step === 4 && (
        <g>
          {/* Cream glossy highlights */}
          <ellipse cx="76" cy="110" rx="5" ry="9" transform="rotate(24 76 110)" fill="#FFF3DB" opacity="0.88" />
          <ellipse cx="126" cy="105" rx="4.5" ry="8" transform="rotate(24 126 105)" fill="#FFF3DB" opacity="0.82" />
          {/* Gentle smiling faces */}
          <circle cx="80" cy="125" r="2.4" fill="#222849" />
          <circle cx="96" cy="125" r="2.4" fill="#222849" />
          <path d="M 84 131 Q 88 135 92 131" stroke="#222849" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="131" cy="118" r="2.2" fill="#222849" />
          <circle cx="145" cy="118" r="2.2" fill="#222849" />
          <path d="M 134 124 Q 138 128 142 124" stroke="#222849" strokeWidth="2.1" strokeLinecap="round" />
          {/* Tiny floating sparkle */}
          <path d="M 110 10 L 112 16 L 118 18 L 112 20 L 110 26 L 108 20 L 102 18 L 108 16 Z" fill="#FFCB59" stroke="#222849" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

/**
 * Common mistake comparison: uneven heart arches with a stiff pointed bottom
 * versus symmetrical curves balanced around a vertical center guide line.
 */
export function StemHeartMistake({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      <figure className="flex flex-col gap-3 rounded-card-lg border border-coral/60 bg-coral/15 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Mistake: uneven heart stem curves with the left lobe taller than the right and a sharp lopsided bottom corner"
          viewBox="0 0 220 170"
          fill="none"
          className="mx-auto w-full max-w-[200px]"
        >
          <desc>Drawing both sides freehand without a center line makes one arch taller and tilts the bottom point.</desc>
          <path
            d="M 104 54 C 90 12 28 18 32 76 C 36 118 78 138 124 152"
            stroke="#C43B2B"
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 104 54 C 122 36 178 48 172 90 C 166 122 142 142 124 152"
            stroke="#C43B2B"
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Mistake: Lopsided Arches
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Without a center line, one stem climbs higher than the other and the
            bottom point drifts sideways.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col gap-3 rounded-card-lg border border-teal/40 bg-mint/25 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Fix: symmetrical green heart stem curves mirrored evenly around a vertical dashed center line"
          viewBox="0 0 220 170"
          fill="none"
          className="mx-auto w-full max-w-[200px]"
        >
          <desc>A faint vertical guide keeps both top curves the same height and anchors the meeting point straight down the middle.</desc>
          <line x1="110" y1="16" x2="110" y2="158" stroke="#14645D" strokeWidth="2" strokeDasharray="5 5" opacity="0.75" />
          <line x1="36" y1="36" x2="184" y2="36" stroke="#14645D" strokeWidth="1.6" strokeDasharray="4 5" opacity="0.5" />
          <path
            d="M 110 58 C 98 26 42 28 42 78 C 42 114 78 134 110 150"
            stroke="#222849"
            strokeWidth="4.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 110 58 C 122 26 178 28 178 78 C 178 114 142 134 110 150"
            stroke="#222849"
            strokeWidth="4.4"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="110" cy="58" r="3.5" fill="#14645D" />
          <circle cx="110" cy="150" r="3.5" fill="#14645D" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Fix: Mirror Around Two Guides
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Draw one vertical center line and a light horizontal top line so
            both curves touch the same ceiling and meet at the center dot.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

/**
 * Friendship variation: swap the heart loop and coral cherries for two crossed
 * flower stems tied with a mint ribbon and tiny yellow stars.
 */
export function FriendshipVariationPair({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      <figure className="flex flex-col items-center gap-3 rounded-card-lg border border-border bg-surface p-5 text-center shadow-subtle">
        <HeartStemsStepDiagram step={4} className="max-w-[180px]" />
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Classic: Heart Stems &amp; Cherries
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Mirrored curved stems frame a coral fruit pair for a classic
            Valentine&apos;s Day note.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col items-center gap-3 rounded-card-lg border border-teal/40 bg-yellow/15 p-5 text-center shadow-subtle">
        <svg
          role="img"
          aria-label="Friendship variation showing two crossed green flower stems tied with a mint ribbon, topped by a warm yellow daisy and a periwinkle tulip with two small stars"
          viewBox="0 0 220 200"
          fill="none"
          className="mx-auto w-full max-w-[180px]"
        >
          <desc>Cross two simple stems tied with a ribbon and swap hearts for friendly blooms in yellow and periwinkle.</desc>
          {/* Crossed stems */}
          <path d="M 76 164 Q 108 118 142 66" stroke="#222849" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M 76 164 Q 108 118 142 66" stroke="#77B997" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M 144 164 Q 112 118 78 68" stroke="#222849" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M 144 164 Q 112 118 78 68" stroke="#77B997" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          {/* Tiny ribbon bow at stem crossing */}
          <path d="M 110 118 C 92 106 86 122 104 124 Z M 110 118 C 128 106 134 122 116 124 Z" fill="#A8E6CF" stroke="#222849" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="110" cy="120" r="4" fill="#FFCB59" stroke="#222849" strokeWidth="2" />
          {/* Left flower: simple yellow daisy */}
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse key={deg} cx="78" cy="52" rx="6" ry="11" fill="#FFCB59" stroke="#222849" strokeWidth="2.2" transform={`rotate(${deg} 78 66)`} />
          ))}
          <circle cx="78" cy="66" r="7" fill="#FFF3DB" stroke="#222849" strokeWidth="2.2" />
          {/* Right flower: rounded periwinkle tulip */}
          <path
            d="M 124 72 C 124 50 132 42 136 52 L 142 40 L 148 52 C 152 42 160 50 160 72 C 160 84 150 90 142 90 C 134 90 124 84 124 72 Z"
            fill="#899DEC"
            stroke="#222849"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Friendly stars */}
          <path d="M 110 20 L 112 27 L 119 29 L 112 31 L 110 38 L 108 31 L 101 29 L 108 27 Z" fill="#FFCB59" stroke="#222849" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M 178 96 L 179.5 101 L 184.5 102.5 L 179.5 104 L 178 109 L 176.5 104 L 171.5 102.5 L 176.5 101 Z" fill="#FFCB59" stroke="#222849" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Friendship Swap: Crossed Blooms
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Skip hearts entirely: cross two stems, tie them with a small bow,
            and top them with a daisy and tulip in yellow and periwinkle.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}