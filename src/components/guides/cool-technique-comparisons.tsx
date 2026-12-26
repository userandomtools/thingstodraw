/**
 * Six single-technique before/after inline SVG comparisons showing how one
 * deliberate visual change adds occlusion, shadow, scale, perspective,
 * texture, or movement to a plain beginner shape.
 */
export function CoolTechniqueComparisons() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {/* 1. Occlusion — Ring overlap */}
      <article className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <div className="grid grid-cols-2 items-center gap-2 rounded-card border border-border/70 bg-paper/60 p-3">
          <svg role="img" aria-label="Before: circle crossed by a straight line" viewBox="0 0 110 100" fill="none" className="w-full">
            <desc>Flat circle with an unbroken straight line crossing straight across the middle.</desc>
            <circle cx="55" cy="50" r="26" fill="#FFFFFF" stroke="#222849" strokeWidth="3.5" />
            <line x1="12" y1="50" x2="98" y2="50" stroke="#222849" strokeWidth="3" />
          </svg>
          <svg role="img" aria-label="After: ring wraps behind and in front of the sphere" viewBox="0 0 110 100" fill="none" className="w-full">
            <desc>Back arc of the tilted ring disappears behind the planet sphere while the front arc overlaps it.</desc>
            <g transform="translate(55 50) rotate(-18)">
              <path d="M -44 0 A 44 12 0 0 1 44 0" stroke="#222849" strokeWidth="3" />
            </g>
            <circle cx="55" cy="50" r="26" fill="#FFF3DB" stroke="#222849" strokeWidth="3.5" />
            <g transform="translate(55 50) rotate(-18)">
              <path d="M -44 0 A 44 12 0 0 0 44 0" stroke="#FFCB59" strokeWidth="6" strokeLinecap="round" />
              <path d="M -44 0 A 44 12 0 0 0 44 0" stroke="#222849" strokeWidth="3" strokeLinecap="round" />
            </g>
          </svg>
        </div>
        <h3 className="font-display text-base font-extrabold text-ink">
          Occlusion: ring overlap
        </h3>
        <p className="text-sm leading-5 text-ink-secondary">
          Erase the back half of a ring where it crosses behind the sphere so
          one form wraps cleanly around the other.
        </p>
        <p className="mt-auto text-xs font-bold text-teal">
          Try it: Wrap a scarf, ribbon, or planet ring behind any circle.
        </p>
      </article>

      {/* 2. Shadows — Floating plane shadow */}
      <article className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <div className="grid grid-cols-2 items-center gap-2 rounded-card border border-border/70 bg-paper/60 p-3">
          <svg role="img" aria-label="Before: plain floating paper plane without shadow" viewBox="0 0 110 100" fill="none" className="w-full">
            <desc>Paper airplane floating against blank space with no cast shadow below.</desc>
            <polygon points="18,44 92,22 64,64 52,48" fill="#FFF3DB" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
          </svg>
          <svg role="img" aria-label="After: floating paper plane with detached oval ground shadow" viewBox="0 0 110 100" fill="none" className="w-full">
            <desc>Same paper airplane lifted above a soft detached oval shadow sitting directly underneath.</desc>
            <ellipse cx="56" cy="82" rx="28" ry="6" fill="#222849" opacity="0.18" />
            <polygon points="18,40 92,18 64,60 52,44" fill="#FFF3DB" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
          </svg>
        </div>
        <h3 className="font-display text-base font-extrabold text-ink">
          Shadows: lift a plane off the page
        </h3>
        <p className="text-sm leading-5 text-ink-secondary">
          A detached oval shadow directly beneath the glider instantly tells
          the eye it is hovering in midair.
        </p>
        <p className="mt-auto text-xs font-bold text-teal">
          Try it: Drop a soft flat oval slightly below a ghost or airplane.
        </p>
      </article>

      {/* 3. Scale — Size contrast */}
      <article className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <div className="grid grid-cols-2 items-center gap-2 rounded-card border border-border/70 bg-paper/60 p-3">
          <svg role="img" aria-label="Before: single small orb alone" viewBox="0 0 110 100" fill="none" className="w-full">
            <desc>One isolated mint circle with no nearby object to judge its size.</desc>
            <circle cx="55" cy="52" r="14" fill="#D9F2E8" stroke="#222849" strokeWidth="3" />
          </svg>
          <svg role="img" aria-label="After: small orb next to giant button for scale" viewBox="0 0 110 100" fill="none" className="w-full">
            <desc>Same small circle resting right beside a much larger four-hole button so it reads tiny.</desc>
            <circle cx="64" cy="48" r="28" fill="#FFF3DB" stroke="#222849" strokeWidth="3" />
            <circle cx="58" cy="42" r="3" fill="#222849" />
            <circle cx="70" cy="42" r="3" fill="#222849" />
            <circle cx="58" cy="54" r="3" fill="#222849" />
            <circle cx="70" cy="54" r="3" fill="#222849" />
            <circle cx="28" cy="64" r="12" fill="#D9F2E8" stroke="#222849" strokeWidth="3" />
          </svg>
        </div>
        <h3 className="font-display text-base font-extrabold text-ink">
          Scale: pair small with giant
        </h3>
        <p className="text-sm leading-5 text-ink-secondary">
          A lone creature has no size clue. Place a familiar button or teacup
          right beside it to make it read pocket-sized.
        </p>
        <p className="mt-auto text-xs font-bold text-teal">
          Try it: Sketch a tiny dragon curling beside an oversized button.
        </p>
      </article>

      {/* 4. Perspective — Crystal facets */}
      <article className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <div className="grid grid-cols-2 items-center gap-2 rounded-card border border-border/70 bg-paper/60 p-3">
          <svg role="img" aria-label="Before: flat crystal outline" viewBox="0 0 110 100" fill="none" className="w-full">
            <desc>Flat hexagon crystal outline filled with a single plain white color.</desc>
            <polygon points="55,14 78,34 72,82 38,82 32,34" fill="#FFFFFF" stroke="#222849" strokeWidth="3.2" strokeLinejoin="round" />
          </svg>
          <svg role="img" aria-label="After: faceted crystal with three tonal planes" viewBox="0 0 110 100" fill="none" className="w-full">
            <desc>Same crystal divided into bright left, mid center, and shaded right triangular and rectangular facets.</desc>
            <polygon points="55,14 48,36 32,34" fill="#FFF3DB" stroke="#222849" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="55,14 68,36 48,36" fill="#E6E6FE" stroke="#222849" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="55,14 78,34 68,36" fill="#899DEC" opacity="0.7" stroke="#222849" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="32,34 48,36 46,82 38,82" fill="#FFF3DB" opacity="0.9" stroke="#222849" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="48,36 68,36 62,82 46,82" fill="#E6E6FE" stroke="#222849" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="68,36 78,34 72,82 62,82" fill="#899DEC" opacity="0.8" stroke="#222849" strokeWidth="2.4" strokeLinejoin="round" />
          </svg>
        </div>
        <h3 className="font-display text-base font-extrabold text-ink">
          Perspective: crystal facets
        </h3>
        <p className="text-sm leading-5 text-ink-secondary">
          Split one pointed polygon into three angled planes (bright, mid, and
          shaded) so every corner catches imaginary light.
        </p>
        <p className="mt-auto text-xs font-bold text-teal">
          Try it: Keep the left facet light and shade the right facet cooler.
        </p>
      </article>

      {/* 5. Texture — Curved hatching */}
      <article className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <div className="grid grid-cols-2 items-center gap-2 rounded-card border border-border/70 bg-paper/60 p-3">
          <svg role="img" aria-label="Before: blank rounded mushroom cap" viewBox="0 0 110 100" fill="none" className="w-full">
            <desc>Smooth solid rounded dome with no surface texture lines.</desc>
            <path d="M 20 62 C 20 26 90 26 90 62 Z" fill="#FFAD95" opacity="0.55" stroke="#222849" strokeWidth="3.2" strokeLinejoin="round" />
          </svg>
          <svg role="img" aria-label="After: rounded dome with gentle curved hatching ticks" viewBox="0 0 110 100" fill="none" className="w-full">
            <desc>Same rounded dome with short parallel hatch lines curving along its shaded right edge.</desc>
            <path d="M 20 62 C 20 26 90 26 90 62 Z" fill="#FFAD95" opacity="0.55" stroke="#222849" strokeWidth="3.2" strokeLinejoin="round" />
            <g stroke="#222849" strokeWidth="2.2" strokeLinecap="round" opacity="0.65">
              <path d="M 66 39 L 72 47" />
              <path d="M 73 43 L 78 52" />
              <path d="M 78 49 L 82 57" />
              <path d="M 59 54 L 68 54" />
            </g>
          </svg>
        </div>
        <h3 className="font-display text-base font-extrabold text-ink">
          Texture: five light hatch ticks
        </h3>
        <p className="text-sm leading-5 text-ink-secondary">
          A handful of short parallel lines curving along one shadowed side
          adds form without muddying the clean outline.
        </p>
        <p className="mt-auto text-xs font-bold text-teal">
          Try it: Add just four short ticks along the dark side of a teacup.
        </p>
      </article>

      {/* 6. Movement — Tilt & dashed trail */}
      <article className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <div className="grid grid-cols-2 items-center gap-2 rounded-card border border-border/70 bg-paper/60 p-3">
          <svg role="img" aria-label="Before: level static triangle" viewBox="0 0 110 100" fill="none" className="w-full">
            <desc>Paper glider pointing straight horizontally with no motion marks.</desc>
            <polygon points="24,34 86,50 24,66 36,50" fill="#FFFFFF" stroke="#222849" strokeWidth="3.2" strokeLinejoin="round" />
          </svg>
          <svg role="img" aria-label="After: diagonal tilted glider with looping dashed trail" viewBox="0 0 110 100" fill="none" className="w-full">
            <desc>Same glider tilted upward diagonally with a looping dashed flight trail behind its tail.</desc>
            <path d="M 10 82 C 32 82 38 60 26 58 C 16 56 18 72 34 72 C 42 72 48 64 52 56" stroke="#222849" strokeWidth="2.5" strokeDasharray="4 4" strokeLinecap="round" />
            <polygon points="34,42 94,18 68,66 56,48" fill="#FFF3DB" stroke="#222849" strokeWidth="3.2" strokeLinejoin="round" />
            <polygon points="56,48 94,18 68,66" fill="#899DEC" opacity="0.55" />
          </svg>
        </div>
        <h3 className="font-display text-base font-extrabold text-ink">
          Movement: tilt plus one loop
        </h3>
        <p className="text-sm leading-5 text-ink-secondary">
          Rotating a level shape onto a diagonal and trailing a loose dashed
          curve makes a still page feel energetic.
        </p>
        <p className="mt-auto text-xs font-bold text-teal">
          Try it: Tilt a rocket, plane, or bee up-right with one curved trail.
        </p>
      </article>
    </div>
  );
}
