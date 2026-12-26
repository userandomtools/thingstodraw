/**
 * Paired inline SVG before/after diagrams showing how one added technique
 * (overlap occlusion, motion line, or extruded shadow plane) elevates simple shapes.
 */
export function CoolTechniqueComparisons() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* 1. Flat -> Occlusion & Shading */}
      <article className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <div className="grid grid-cols-2 items-center gap-2 rounded-card border border-border/70 bg-paper/60 p-3">
          <svg role="img" aria-label="Flat circle with straight line" viewBox="0 0 110 100" fill="none" className="w-full">
            <circle cx="55" cy="50" r="26" fill="#FFFFFF" stroke="#222849" strokeWidth="3.5" />
            <line x1="12" y1="50" x2="98" y2="50" stroke="#222849" strokeWidth="3" />
          </svg>
          <svg role="img" aria-label="Planet with wrap-around ring and curved stripe" viewBox="0 0 110 100" fill="none" className="w-full">
            <g transform="translate(55 50) rotate(-18)">
              <path d="M -44 0 A 44 12 0 0 1 44 0" stroke="#222849" strokeWidth="3" />
            </g>
            <circle cx="55" cy="50" r="26" fill="#FFF3DB" stroke="#222849" strokeWidth="3.5" />
            <path d="M 32 42 Q 55 34 78 42" stroke="#899DEC" strokeWidth="8" strokeLinecap="round" opacity="0.7" />
            <g transform="translate(55 50) rotate(-18)">
              <path d="M -44 0 A 44 12 0 0 0 44 0" stroke="#FFCB59" strokeWidth="6" strokeLinecap="round" />
              <path d="M -44 0 A 44 12 0 0 0 44 0" stroke="#222849" strokeWidth="3" strokeLinecap="round" />
            </g>
          </svg>
        </div>
        <h3 className="font-display text-base font-extrabold text-ink">
          Wrap lines for instant 3D depth
        </h3>
        <p className="text-sm leading-5 text-ink-secondary">
          Curve a stripe across the sphere and tuck the back half of a ring
          behind it so flat shapes read solid.
        </p>
      </article>

      {/* 2. Static -> Motion Trail */}
      <article className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <div className="grid grid-cols-2 items-center gap-2 rounded-card border border-border/70 bg-paper/60 p-3">
          <svg role="img" aria-label="Static triangle pointing sideways" viewBox="0 0 110 100" fill="none" className="w-full">
            <polygon points="24,34 86,50 24,66 36,50" fill="#FFFFFF" stroke="#222849" strokeWidth="3.2" strokeLinejoin="round" />
          </svg>
          <svg role="img" aria-label="Tilted paper glider with looping dashed trail" viewBox="0 0 110 100" fill="none" className="w-full">
            <path d="M 10 82 C 32 82 38 60 26 58 C 16 56 18 72 34 72 C 42 72 48 64 52 56" stroke="#222849" strokeWidth="2.5" strokeDasharray="4 4" strokeLinecap="round" />
            <polygon points="34,42 94,18 68,66 56,48" fill="#FFF3DB" stroke="#222849" strokeWidth="3.2" strokeLinejoin="round" />
            <polygon points="56,48 94,18 68,66" fill="#899DEC" opacity="0.55" />
          </svg>
        </div>
        <h3 className="font-display text-base font-extrabold text-ink">
          Add tilt and one motion loop
        </h3>
        <p className="text-sm leading-5 text-ink-secondary">
          Angling the silhouette diagonally and adding a simple dashed loop
          creates movement immediately.
        </p>
      </article>

      {/* 3. Flat Square -> Simple 3D Cube + Shadow */}
      <article className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <div className="grid grid-cols-2 items-center gap-2 rounded-card border border-border/70 bg-paper/60 p-3">
          <svg role="img" aria-label="Plain flat square" viewBox="0 0 110 100" fill="none" className="w-full">
            <rect x="30" y="26" width="48" height="48" fill="#FFFFFF" stroke="#222849" strokeWidth="3.2" strokeLinejoin="round" />
          </svg>
          <svg role="img" aria-label="Shaded 3D cube with ground shadow" viewBox="0 0 110 100" fill="none" className="w-full">
            <ellipse cx="60" cy="80" rx="28" ry="6" fill="#222849" opacity="0.16" />
            <polygon points="32,38 58,24 84,38 58,52" fill="#FFF3DB" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="32,38 58,52 58,78 32,64" fill="#D9F2E8" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="58,52 84,38 84,64 58,78" fill="#899DEC" opacity="0.7" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
            <line x1="65" y1="68" x2="77" y2="56" stroke="#222849" strokeWidth="1.5" opacity="0.5" />
            <line x1="65" y1="60" x2="77" y2="48" stroke="#222849" strokeWidth="1.5" opacity="0.5" />
          </svg>
        </div>
        <h3 className="font-display text-base font-extrabold text-ink">
          Three values build a 3D illusion
        </h3>
        <p className="text-sm leading-5 text-ink-secondary">
          Keep the top face bright, tint the left side mid-tone, and shade the
          right side plus a soft ground oval.
        </p>
      </article>
    </div>
  );
}
