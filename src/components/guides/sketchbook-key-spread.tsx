import { cn } from "@/lib/cn";

/**
 * Left-page key studies: one ordinary house key drawn from three angles
 * (front flat, three-quarter tilted oval, and thin side/edge view).
 */
function RealKeyFront() {
  return (
    <svg
      role="img"
      aria-label="House key viewed flat from the front showing a round bow with a hole, straight horizontal shaft, and three bottom teeth"
      viewBox="0 0 220 90"
      fill="none"
      className="mx-auto w-full max-w-[210px]"
    >
      <desc>Round bow on the left, straight flat shaft, and notched teeth along the bottom right.</desc>
      {/* Light construction guide line */}
      <line x1="12" y1="44" x2="208" y2="44" stroke="#14645D" strokeWidth="1.6" strokeDasharray="4 5" opacity="0.55" />
      {/* Key body */}
      <path
        d="M 88 34 H 196 L 204 42 L 198 52 H 184 L 180 62 L 172 62 L 168 53 H 158 L 154 64 L 146 64 L 142 53 H 130 L 126 60 L 118 60 L 114 52 H 88 A 28 28 0 1 1 88 34 Z"
        fill="#FFF3DB"
        stroke="#222849"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <circle cx="52" cy="43" r="10" fill="#FFFFFF" stroke="#222849" strokeWidth="2.8" />
    </svg>
  );
}

function RealKeyThreeQuarter() {
  return (
    <svg
      role="img"
      aria-label="Same house key rotated into a three-quarter angle with a narrower tilted oval bow, angled shaft, subtle side thickness, and angled teeth"
      viewBox="0 0 220 98"
      fill="none"
      className="mx-auto w-full max-w-[210px]"
    >
      <desc>The round bow narrows into a tilted oval and a thin side edge appears along the shaft.</desc>
      <line x1="16" y1="74" x2="204" y2="24" stroke="#14645D" strokeWidth="1.6" strokeDasharray="4 5" opacity="0.55" />
      <g transform="translate(110 49) rotate(-15)">
        {/* Back/side thickness offset */}
        <path
          d="M -24 -8 H 76 L 84 0 L 78 9 H 64 L 60 18 H 52 L 49 10 H 39 L 36 20 H 28 L 25 10 H 12 L 9 16 H 2 L -2 9 H -24"
          fill="#FFCB59"
          stroke="#222849"
          strokeWidth="2.4"
          strokeLinejoin="round"
          transform="translate(4 5)"
        />
        {/* Front face */}
        <path
          d="M -24 -8 H 76 L 84 0 L 78 9 H 64 L 60 18 H 52 L 49 10 H 39 L 36 20 H 28 L 25 10 H 12 L 9 16 H 2 L -2 9 H -24"
          fill="#FFF3DB"
          stroke="#222849"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Narrowed oval bow */}
        <ellipse cx="-48" cy="1" rx="22" ry="25" fill="#FFCB59" stroke="#222849" strokeWidth="2.6" transform="translate(4 5)" />
        <ellipse cx="-48" cy="1" rx="22" ry="25" fill="#FFF3DB" stroke="#222849" strokeWidth="3" />
        <ellipse cx="-52" cy="1" rx="7" ry="10" fill="#FFFFFF" stroke="#222849" strokeWidth="2.6" />
      </g>
    </svg>
  );
}

function RealKeySideEdge() {
  return (
    <svg
      role="img"
      aria-label="House key viewed straight along its thin side edge showing a narrow vertical strip for thickness and tiny stepped teeth at the tip"
      viewBox="0 0 220 72"
      fill="none"
      className="mx-auto w-full max-w-[210px]"
    >
      <desc>Edge-on view flattens both the bow and shaft into one slim metal bar with stepped notches.</desc>
      <line x1="12" y1="36" x2="208" y2="36" stroke="#14645D" strokeWidth="1.6" strokeDasharray="4 5" opacity="0.55" />
      {/* Thin bow edge */}
      <rect x="26" y="14" width="12" height="44" rx="5" fill="#FFCB59" stroke="#222849" strokeWidth="3" />
      {/* Narrow shaft edge */}
      <rect x="38" y="30" width="158" height="12" rx="3" fill="#FFF3DB" stroke="#222849" strokeWidth="3" />
      {/* Inner groove + slight stepped teeth tip */}
      <line x1="46" y1="36" x2="188" y2="36" stroke="#222849" strokeWidth="1.8" opacity="0.45" />
      <path d="M 134 42 V 49 H 148 V 42 M 156 42 V 51 H 170 V 42 M 176 42 V 48 H 190 V 42" fill="#FFF3DB" stroke="#222849" strokeWidth="2.6" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Right-page imaginary keys reusing the same bow, shaft, and notched tip structure.
 */
function MoonKey() {
  return (
    <svg
      role="img"
      aria-label="Imaginary crescent moon key with a yellow crescent bow, straight shaft, and two stepped teeth"
      viewBox="0 0 220 88"
      fill="none"
      className="mx-auto w-full max-w-[210px]"
    >
      <desc>Borrow the straight shaft and replace the round bow with a tilted crescent moon.</desc>
      <path
        d="M 42 39 H 194 L 200 45 L 194 52 H 174 V 66 H 163 V 52 H 151 V 62 H 140 V 52 H 42 Z"
        fill="#E6E6FE"
        stroke="#222849"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Crescent moon bow (faces left-to-right so spine meets shaft seamlessly) */}
      <path
        d="M 72 16 C 36 16 26 36 26 45 C 26 54 36 74 72 74 C 54 66 48 56 48 45 C 48 34 54 24 72 16 Z"
        fill="#FFCB59"
        stroke="#222849"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <circle cx="88" cy="24" r="3.5" fill="#FFCB59" stroke="#222849" strokeWidth="1.8" />
    </svg>
  );
}

function StarKey() {
  return (
    <svg
      role="img"
      aria-label="Imaginary star key with a five-point star bow, periwinkle shaft, and simple diamond end notch"
      viewBox="0 0 220 92"
      fill="none"
      className="mx-auto w-full max-w-[210px]"
    >
      <desc>Swap the bow for a five-point star and finish the end with one clean stepped wing tooth.</desc>
      <path
        d="M 80 41 H 192 L 202 47 L 192 53 H 176 L 170 67 H 158 L 154 53 H 144 L 138 62 H 128 L 125 53 H 80 Z"
        fill="#FFF3DB"
        stroke="#222849"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Five-point star bow */}
      <polygon
        points="54,14 63,34 85,36 68,50 73,72 54,60 35,72 40,50 23,36 45,34"
        fill="#899DEC"
        stroke="#222849"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <circle cx="54" cy="46" r="7" fill="#FFFFFF" stroke="#222849" strokeWidth="2.5" />
    </svg>
  );
}

function LeafKey() {
  return (
    <svg
      role="img"
      aria-label="Imaginary garden leaf key with a pointed mint leaf bow, central vein, curved stem shaft, and two rounded bud teeth"
      viewBox="0 0 220 88"
      fill="none"
      className="mx-auto w-full max-w-[210px]"
    >
      <desc>Turn the bow into a simple leaf with a center vein and shape the end teeth like two tiny rounded buds.</desc>
      {/* Shaft stem */}
      <path
        d="M 82 40 C 122 36 156 46 196 40 L 202 45 L 196 51 C 156 56 122 46 82 51 Z"
        fill="#D9F2E8"
        stroke="#222849"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Rounded bud teeth */}
      <ellipse cx="164" cy="60" rx="7" ry="10" fill="#A8E6CF" stroke="#222849" strokeWidth="2.8" />
      <ellipse cx="146" cy="59" rx="6" ry="8" fill="#A8E6CF" stroke="#222849" strokeWidth="2.8" />
      {/* Leaf bow */}
      <path
        d="M 24 46 C 34 16 74 16 86 45 C 74 74 34 74 24 46 Z"
        fill="#A8E6CF"
        stroke="#222849"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path d="M 30 46 H 82 M 52 46 L 62 34 M 52 46 L 62 58" stroke="#222849" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
    </svg>
  );
}

/**
 * Hero two-page open sketchbook spread: observed key from three angles on the
 * left page, three imaginary keys built from the same parts on the right page.
 */
export function SketchbookKeySpread({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative grid grid-cols-1 overflow-hidden rounded-card-lg border-2 border-ink/15 bg-surface shadow-card md:grid-cols-2",
        className,
      )}
    >
      {/* Subtle center spine crease on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:absolute md:inset-y-0 md:left-1/2 md:block md:w-6 md:-translate-x-1/2 md:bg-gradient-to-r md:from-transparent md:via-ink/8 md:to-transparent"
      />

      {/* Left page: observed key x 3 angles */}
      <div className="flex flex-col gap-4 border-b border-dashed border-ink/20 bg-paper/65 p-5 sm:p-6 md:border-r md:border-b-0 md:pr-8">
        <div className="flex flex-col gap-1 border-b border-border pb-3">
          <span className="font-display text-xs font-extrabold tracking-[0.05em] text-teal uppercase">
            Left page · From life
          </span>
          <h2 className="font-display text-lg font-extrabold text-ink">
            One Key, Three Angles
          </h2>
        </div>

        <ol className="flex flex-col gap-4">
          <li className="flex flex-col gap-1.5 rounded-card border border-ink/8 bg-surface p-3 shadow-subtle">
            <RealKeyFront />
            <p className="text-xs leading-5 text-ink-secondary">
              <strong className="text-ink">1. Flat front:</strong> Round bow,
              straight shaft, three bottom notches.
            </p>
          </li>
          <li className="flex flex-col gap-1.5 rounded-card border border-ink/8 bg-surface p-3 shadow-subtle">
            <RealKeyThreeQuarter />
            <p className="text-xs leading-5 text-ink-secondary">
              <strong className="text-ink">2. Three-quarter tilt:</strong>{" "}
              Flatten the bow into a narrow oval and add a thin yellow edge for
              thickness.
            </p>
          </li>
          <li className="flex flex-col gap-1.5 rounded-card border border-ink/8 bg-surface p-3 shadow-subtle">
            <RealKeySideEdge />
            <p className="text-xs leading-5 text-ink-secondary">
              <strong className="text-ink">3. Side edge:</strong> One slim bar
              showing how flat the metal really is, with tiny stepped notches.
            </p>
          </li>
        </ol>
      </div>

      {/* Right page: 3 imaginary keys */}
      <div className="flex flex-col gap-4 bg-yellow/10 p-5 sm:p-6 md:pl-8">
        <div className="flex flex-col gap-1 border-b border-border pb-3">
          <span className="font-display text-xs font-extrabold tracking-[0.05em] text-teal uppercase">
            Right page · Invented
          </span>
          <h2 className="font-display text-lg font-extrabold text-ink">
            Three Imaginary Keys
          </h2>
        </div>

        <ol className="flex flex-col gap-4">
          <li className="flex flex-col gap-1.5 rounded-card border border-ink/8 bg-surface p-3 shadow-subtle">
            <MoonKey />
            <p className="text-xs leading-5 text-ink-secondary">
              <strong className="text-ink">1. Crescent key:</strong> Same shaft
              and stepped tip; swap the round bow for a moon cutout.
            </p>
          </li>
          <li className="flex flex-col gap-1.5 rounded-card border border-ink/8 bg-surface p-3 shadow-subtle">
            <StarKey />
            <p className="text-xs leading-5 text-ink-secondary">
              <strong className="text-ink">2. Star key:</strong> Replace the bow
              with a five-point star ring and keep two crisp notches.
            </p>
          </li>
          <li className="flex flex-col gap-1.5 rounded-card border border-ink/8 bg-surface p-3 shadow-subtle">
            <LeafKey />
            <p className="text-xs leading-5 text-ink-secondary">
              <strong className="text-ink">3. Garden key:</strong> Turn the bow
              into a veined leaf, bend the shaft slightly, and shape two buds.
            </p>
          </li>
        </ol>
      </div>
    </div>
  );
}

/**
 * Common mistake comparison: keeping the bow as a flat circle on a tilted key
 * versus narrowing it into an oval so the turn reads convincingly.
 */
export function KeyBowMistakeComparison({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      <figure className="flex flex-col gap-3 rounded-card-lg border border-coral/60 bg-coral/15 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Common mistake where the tilted key shaft angles away while the bow stays a wide flat circle"
          viewBox="0 0 240 120"
          fill="none"
          className="mx-auto w-full max-w-[220px]"
        >
          <desc>Keeping a round circle bow on an angled shaft makes the key head look twisted awkwardly toward the camera.</desc>
          <g transform="translate(128 60) rotate(-18)">
            <path d="M -24 -8 H 66 L 74 0 L 66 9 H 46 V 18 H 34 V 9 H 20 V 16 H 10 V 9 H -24 Z" fill="#FFAD95" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="-54" cy="0" r="28" fill="#FFF3DB" stroke="#222849" strokeWidth="3" />
            <circle cx="-54" cy="0" r="10" fill="#FFFFFF" stroke="#222849" strokeWidth="2.4" />
          </g>
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Mistake: Flat Circle Bow on a Tilt
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            When the shaft leans back but the bow stays wide and round, the key
            head looks bent toward the viewer.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col gap-3 rounded-card-lg border border-teal/40 bg-mint/25 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Fixed tilted key where the bow narrows into a tilted oval matching the shaft perspective"
          viewBox="0 0 240 120"
          fill="none"
          className="mx-auto w-full max-w-[220px]"
        >
          <desc>Narrowing the bow into an oval and adding a thin side edge aligns the whole key along one plane.</desc>
          <g transform="translate(128 60) rotate(-18)">
            <path d="M -24 -8 H 66 L 74 0 L 66 9 H 46 V 18 H 34 V 9 H 20 V 16 H 10 V 9 H -24 Z" fill="#FFCB59" stroke="#222849" strokeWidth="2.4" strokeLinejoin="round" transform="translate(4 5)" />
            <path d="M -24 -8 H 66 L 74 0 L 66 9 H 46 V 18 H 34 V 9 H 20 V 16 H 10 V 9 H -24 Z" fill="#FFF3DB" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
            <ellipse cx="-48" cy="1" rx="20" ry="26" fill="#FFCB59" stroke="#222849" strokeWidth="2.4" transform="translate(4 5)" />
            <ellipse cx="-48" cy="1" rx="20" ry="26" fill="#FFF3DB" stroke="#222849" strokeWidth="3" />
            <ellipse cx="-52" cy="1" rx="6" ry="10" fill="#FFFFFF" stroke="#222849" strokeWidth="2.4" />
          </g>
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Fix: Squeeze the Bow into an Oval
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Narrow the bow left-to-right and repeat a sliver of the curve behind
            it to show the metal thickness.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

/**
 * Compact single-page sketchbook version: one sheet divided horizontally by a
 * dashed pencil line (observed angles on top, invented keys below).
 */
export function SinglePageKeySheet({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-[540px] flex-col gap-4 rounded-card-lg border-2 border-ink/15 bg-surface p-5 shadow-card sm:p-6",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-border pb-2">
        <span className="font-display text-xs font-extrabold tracking-[0.05em] text-teal uppercase">
          Single sheet layout
        </span>
        <span className="text-xs font-semibold text-ink-secondary">
          One page · top &amp; bottom
        </span>
      </div>

      {/* Top row: 3 observed angles */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-extrabold text-ink">
          Top half · Observed key (3 views)
        </span>
        <div className="grid grid-cols-3 gap-2 rounded-card border border-ink/8 bg-paper/70 p-3">
          <div className="flex flex-col items-center gap-1">
            <RealKeyFront />
            <span className="text-[11px] font-semibold text-ink-secondary">Front</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <RealKeyThreeQuarter />
            <span className="text-[11px] font-semibold text-ink-secondary">Tilt</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <RealKeySideEdge />
            <span className="text-[11px] font-semibold text-ink-secondary">Edge</span>
          </div>
        </div>
      </div>

      {/* Divider mimicking a light horizontal pencil fold */}
      <div
        aria-hidden="true"
        className="border-t-2 border-dashed border-teal/35"
      />

      {/* Bottom row: 3 invented keys */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-extrabold text-ink">
          Bottom half · Imaginary keys (same shaft length)
        </span>
        <div className="grid grid-cols-3 gap-2 rounded-card border border-ink/8 bg-yellow/15 p-3">
          <div className="flex flex-col items-center gap-1">
            <MoonKey />
            <span className="text-[11px] font-semibold text-ink-secondary">Moon</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <StarKey />
            <span className="text-[11px] font-semibold text-ink-secondary">Star</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <LeafKey />
            <span className="text-[11px] font-semibold text-ink-secondary">Leaf</span>
          </div>
        </div>
      </div>
    </div>
  );
}