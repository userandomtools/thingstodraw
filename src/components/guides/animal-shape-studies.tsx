import { cn } from "@/lib/cn";

/**
 * Three worked construction studies: rabbit (two ovals), turtle (one dome),
 * and heron (balanced over one vertical support leg using a plumb line).
 */
export function AnimalShapeTrio({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 md:grid-cols-3", className)}>
      {/* Rabbit: two ovals */}
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Rabbit construction diagram built from a large horizontal body oval, smaller overlapping head oval, two tall ears, and a tiny circle tail"
          viewBox="0 0 260 220"
          fill="none"
          className="mx-auto w-full max-w-[240px]"
        >
          <desc>
            Two overlapping ovals form the body and head. Dashed overlap inside
            the body can be erased after placing two tall rounded ears and a
            small puff tail.
          </desc>
          {/* Tail puff */}
          <circle cx="204" cy="144" r="14" fill="#FFF3DB" stroke="#222849" strokeWidth="3.5" />
          {/* Body oval */}
          <ellipse cx="142" cy="142" rx="60" ry="42" fill="#FFF3DB" stroke="#222849" strokeWidth="4" />
          {/* Ears */}
          <ellipse cx="78" cy="54" rx="11" ry="30" transform="rotate(-12 78 54)" fill="#FFF3DB" stroke="#222849" strokeWidth="3.5" />
          <ellipse cx="102" cy="54" rx="11" ry="29" transform="rotate(8 102 54)" fill="#FFF3DB" stroke="#222849" strokeWidth="3.5" />
          <ellipse cx="78" cy="56" rx="5" ry="18" transform="rotate(-12 78 56)" fill="#FFAD95" opacity="0.7" />
          {/* Head oval overlapping body */}
          <ellipse cx="90" cy="106" rx="34" ry="28" fill="#FFF3DB" stroke="#222849" strokeWidth="4" />
          {/* Dashed temporary guide showing full body oval underneath */}
          <path d="M98 118 A60 42 0 0 1 124 108" stroke="#14645D" strokeWidth="2" strokeDasharray="4 4" opacity="0.65" />
          {/* Eye + nose */}
          <circle cx="76" cy="102" r="3.5" fill="#222849" />
          <circle cx="59" cy="109" r="3" fill="#FF786A" />
          {/* Little folded paw */}
          <ellipse cx="92" cy="178" rx="14" ry="7" fill="#FFF3DB" stroke="#222849" strokeWidth="3" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Rabbit: Two Ovals
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Overlap a smaller head oval onto a wide body oval, then stack two
            soft ear ovals on top.
          </span>
        </figcaption>
      </figure>

      {/* Turtle: dome shell */}
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Turtle construction diagram built from a semicircle dome shell, flat belly baseline, small oval head, and two stubby legs"
          viewBox="0 0 260 220"
          fill="none"
          className="mx-auto w-full max-w-[240px]"
        >
          <desc>
            Start with one straight baseline, arch a dome shell over it, then
            tuck an oval head on one side and two short rounded legs beneath.
          </desc>
          {/* Baseline */}
          <line x1="34" y1="158" x2="226" y2="158" stroke="#14645D" strokeWidth="2" strokeDasharray="5 5" opacity="0.6" />
          {/* Legs */}
          <rect x="86" y="148" width="22" height="22" rx="9" fill="#A8E6CF" stroke="#222849" strokeWidth="3.5" />
          <rect x="150" y="148" width="22" height="22" rx="9" fill="#A8E6CF" stroke="#222849" strokeWidth="3.5" />
          {/* Tiny tail */}
          <path d="M196 146 L214 150 L198 156 Z" fill="#A8E6CF" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
          {/* Head */}
          <ellipse cx="58" cy="134" rx="22" ry="16" fill="#A8E6CF" stroke="#222849" strokeWidth="3.5" />
          <circle cx="51" cy="130" r="3" fill="#222849" />
          {/* Dome shell */}
          <path
            d="M72 150 A66 62 0 0 1 200 150 Z"
            fill="#FFCB59"
            stroke="#222849"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* Simple rim lip */}
          <rect x="68" y="144" width="136" height="12" rx="6" fill="#FFF3DB" stroke="#222849" strokeWidth="3.5" />
          {/* Shell plates */}
          <path d="M112 96 L112 144 M160 96 L160 144 M88 122 L184 122" stroke="#222849" strokeWidth="2.8" strokeLinecap="round" opacity="0.7" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Turtle: One Dome
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Draw a straight bottom line, arch one wide dome above it, and tuck
            the head and legs along the rim.
          </span>
        </figcaption>
      </figure>

      {/* Heron: balanced over one long leg */}
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Heron balance diagram showing a tilted oval body, S-curved neck, long beak, tucked bent leg, and one straight standing leg aligned along a dashed vertical center line"
          viewBox="0 0 260 220"
          fill="none"
          className="mx-auto w-full max-w-[240px]"
        >
          <desc>
            A dashed plumb line drops straight from the center of the body oval
            down to the standing foot so the wading bird stays balanced.
          </desc>
          {/* Dashed center-of-gravity plumb line starting cleanly inside body oval */}
          <line x1="130" y1="96" x2="130" y2="202" stroke="#14645D" strokeWidth="2" strokeDasharray="5 5" opacity="0.7" />
          {/* Tucked bent leg */}
          <path d="M142 132 L162 152 L144 166" stroke="#222849" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          {/* Straight standing leg on plumb line */}
          <path d="M130 134 L130 196 M118 196 L142 196" stroke="#222849" strokeWidth="4.5" strokeLinecap="round" />
          {/* S-curved neck */}
          <path d="M108 106 C92 84 128 60 112 38" stroke="#222849" strokeWidth="14" strokeLinecap="round" />
          <path d="M108 106 C92 84 128 60 112 38" stroke="#FFF3DB" strokeWidth="7" strokeLinecap="round" />
          {/* Head + long beak */}
          <ellipse cx="110" cy="36" rx="14" ry="11" fill="#FFF3DB" stroke="#222849" strokeWidth="3.5" />
          <path d="M98 34 L62 42 L98 40 Z" fill="#FFB266" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="105" cy="34" r="2.5" fill="#222849" />
          {/* Body oval centered over plumb line */}
          <ellipse cx="130" cy="112" rx="40" ry="26" transform="rotate(-14 130 112)" fill="#899DEC" stroke="#222849" strokeWidth="4" />
          <path d="M112 108 Q138 98 164 114" stroke="#FFF3DB" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Heron: One Balanced Leg
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Drop a light vertical line from the middle of the body oval so the
            planted foot carries the weight cleanly.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

/**
 * Side-by-side pose comparison: a compact curled cat vs. an extended stretch
 * showing how the spine curve changes mood and silhouette.
 */
export function CurledVsExtendedPose({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-mint/30 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Curled animal pose shaped like a tight rounded oval with a gentle C-curve spine line, tucked head, and tail wrapping around the front"
          viewBox="0 0 280 180"
          fill="none"
          className="mx-auto w-full max-w-[260px]"
        >
          <desc>
            Curled pose: tight C-curve spine keeps the body compact, calm, and
            contained inside one rounded oval.
          </desc>
          <ellipse cx="140" cy="100" rx="82" ry="52" fill="#FFB266" stroke="#222849" strokeWidth="4" />
          <path d="M196 112 C188 152 100 156 80 128" stroke="#222849" strokeWidth="14" strokeLinecap="round" />
          <path d="M196 112 C188 152 100 156 80 128" stroke="#FFB266" strokeWidth="7" strokeLinecap="round" />
          <circle cx="96" cy="96" r="28" fill="#FFB266" stroke="#222849" strokeWidth="4" />
          <path d="M78 74 L84 54 L98 68 M102 68 L116 54 L120 74" fill="#FFB266" stroke="#222849" strokeWidth="3.5" strokeLinejoin="round" />
          {/* C-curve spine guide */}
          <path d="M96 76 C148 52 204 72 204 106" stroke="#14645D" strokeWidth="2.5" strokeDasharray="5 5" opacity="0.75" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Curled Pose (C-Curve)
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Pull head and tail toward one another inside a single calm oval.
            Great for cozy resting poses.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-lavender/35 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Extended animal pose shaped along a stretched diagonal S-curve with front paws reaching forward, arched hips, and a tall lifted tail"
          viewBox="0 0 280 180"
          fill="none"
          className="mx-auto w-full max-w-[260px]"
        >
          <desc>
            Extended pose: a long diagonal S-curve spine separates the head and
            hips to suggest stretching, walking, or alert motion.
          </desc>
          {/* Stretched tail */}
          <path d="M206 96 C232 66 246 42 230 28" stroke="#222849" strokeWidth="14" strokeLinecap="round" />
          <path d="M206 96 C232 66 246 42 230 28" stroke="#FFB266" strokeWidth="7" strokeLinecap="round" />
          {/* Stretched body */}
          <path d="M84 128 C118 112 162 84 206 96 C214 114 210 132 198 142 L194 156 L178 156 L174 134 C144 134 110 144 68 152 L46 152" fill="#FFB266" stroke="#222849" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          {/* Head extended forward */}
          <circle cx="84" cy="112" r="24" fill="#FFB266" stroke="#222849" strokeWidth="4" />
          <path d="M70 92 L72 72 L86 86 M90 86 L102 72 L106 94" fill="#FFB266" stroke="#222849" strokeWidth="3.5" strokeLinejoin="round" />
          {/* S-curve spine guide */}
          <path d="M76 112 C122 132 162 72 212 96" stroke="#14645D" strokeWidth="2.5" strokeDasharray="5 5" opacity="0.75" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Extended Pose (S-Curve)
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Pull the spine open along a diagonal wave so paws, chest, and tail
            each claim their own space.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}
