import { cn } from "@/lib/cn";

/**
 * Five-step monochrome graphite value strip using neutral slate/indigo tones
 * representing paper white through deep shadow accent.
 */
export function ValueScaleStrip({ className }: { className?: string }) {
  const steps = [
    { label: "1 · White", sub: "Untouched paper", fill: "#FFFFFF", text: "#222849" },
    { label: "2 · Light", sub: "Feather pressure", fill: "#DCE0E8", text: "#222849" },
    { label: "3 · Mid", sub: "Even side stroke", fill: "#9AA3B5", text: "#222849" },
    { label: "4 · Dark", sub: "Layered hatch", fill: "#535E78", text: "#FFFFFF" },
    { label: "5 · Deep", sub: "Shadow core", fill: "#222849", text: "#FFFFFF" },
  ] as const;

  return (
    <figure className={cn("flex flex-col gap-2.5", className)}>
      <ol
        role="list"
        className="grid grid-cols-1 overflow-hidden rounded-card-lg border border-ink/20 shadow-subtle sm:grid-cols-5"
      >
        {steps.map((s) => (
          <li
            key={s.label}
            style={{ backgroundColor: s.fill, color: s.text }}
            className="flex min-h-14 flex-row items-center justify-between gap-2 px-4 py-3 sm:min-h-28 sm:flex-col sm:items-start sm:p-3.5"
          >
            <span className="font-display text-sm font-extrabold">{s.label}</span>
            <span className="text-xs leading-4 font-semibold opacity-90">
              {s.sub}
            </span>
          </li>
        ))}
      </ol>
      <figcaption className="text-xs font-semibold text-ink-secondary">
        Digital value reference strip. Recreate all five steps in graphite
        before starting a full shaded cup.
      </figcaption>
    </figure>
  );
}

/**
 * Three staged monochrome digital pencil studies showing how a single upper-left
 * light source creates form shadow, cast shadow, and a preserved rim highlight.
 */
export function StagedCupShadowStudy({ className }: { className?: string }) {
  const stages = [
    {
      stage: 1,
      title: "1. Outline + Light Arrow",
      desc: "Set the cup silhouette and mark one light arrow pointing from the upper left.",
    },
    {
      stage: 2,
      title: "2. Core Shadow Band",
      desc: "Lay light side strokes down the right side of the cup while leaving the left strip white paper.",
    },
    {
      stage: 3,
      title: "3. Cast Shadow + Highlight",
      desc: "Anchor a darker cast oval stretching right on the table and keep the front rim highlight untouched.",
    },
  ] as const;

  return (
    <div className={cn("grid grid-cols-1 gap-4 md:grid-cols-3", className)}>
      {stages.map((item) => (
        <figure
          key={item.stage}
          className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-4 shadow-subtle"
        >
          <div className="rounded-card border border-ink/10 bg-paper/55 p-2">
            <svg
              role="img"
              aria-label={`Staged cup shadow study ${item.title}: ${item.desc}`}
              viewBox="0 0 240 190"
              fill="none"
              className="mx-auto w-full max-w-[210px]"
            >
              <desc>{item.desc}</desc>

              {/* Table baseline */}
              <line x1="22" y1="146" x2="218" y2="146" stroke="#6E788E" strokeWidth="1.75" strokeDasharray="5 5" opacity="0.7" />

              {/* Cast shadow (stage 3) */}
              {item.stage === 3 && (
                <ellipse cx="152" cy="148" rx="52" ry="12" fill="#535E78" opacity="0.55" />
              )}

              {/* Light direction arrow */}
              <g stroke="#222849" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <line x1="30" y1="32" x2="62" y2="56" />
                <path d="M51 56 L62 56 L58 45" />
              </g>

              {/* Handle */}
              <path
                d="M150 76 C182 76 182 118 148 120"
                stroke="#222849"
                strokeWidth="11"
                strokeLinecap="round"
              />
              <path
                d="M150 76 C182 76 182 118 148 120"
                stroke={item.stage >= 2 ? "#DCE0E8" : "#FFFFFF"}
                strokeWidth="5.5"
                strokeLinecap="round"
              />

              {/* Cup body */}
              <path
                d="M66 64 L72 126 C74 142 94 148 110 148 C126 148 146 142 148 126 L154 64 Z"
                fill="#FFFFFF"
                stroke="#222849"
                strokeWidth="3.6"
                strokeLinejoin="round"
              />

              {/* Mid + Core shadow bands (stages 2 & 3) */}
              {item.stage >= 2 && (
                <>
                  <path
                    d="M106 68 L108 146 C126 146 145 140 147 125 L152 68 Z"
                    fill="#9AA3B5"
                    opacity="0.55"
                  />
                  <path
                    d="M126 68 L126 143 C138 140 146 134 147 125 L152 68 Z"
                    fill="#535E78"
                    opacity={item.stage === 3 ? "0.7" : "0.45"}
                  />
                </>
              )}

              {/* Preserved paper highlight bar (stage 3) */}
              {item.stage === 3 && (
                <rect x="80" y="76" width="10" height="52" rx="5" fill="#FFFFFF" stroke="#222849" strokeWidth="1" strokeDasharray="3 3" opacity="0.9" />
              )}

              {/* Cup interior rim ellipse */}
              <ellipse
                cx="110"
                cy="64"
                rx="44"
                ry="12"
                fill={item.stage >= 2 ? "#DCE0E8" : "#FFFFFF"}
                stroke="#222849"
                strokeWidth="3.6"
              />
              {item.stage >= 2 && (
                <path
                  d="M72 64 A38 9 0 0 1 118 55"
                  stroke="#535E78"
                  strokeWidth="6"
                  strokeLinecap="round"
                  opacity="0.55"
                />
              )}
              <ellipse cx="110" cy="64" rx="44" ry="12" stroke="#222849" strokeWidth="3.6" />
            </svg>
          </div>
          <figcaption className="flex flex-col gap-1">
            <span className="font-display text-sm font-extrabold text-ink">
              {item.title}
            </span>
            <span className="text-xs leading-5 text-ink-secondary">
              {item.desc}
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/**
 * Monochrome digital pencil texture swatch cards for the four practice groups:
 * Contour, Light Direction, Hatching, and Texture (leaf & feather).
 */
export function PencilTechniqueSwatch({
  kind,
}: {
  kind: "contour" | "light-direction" | "hatching" | "texture";
}) {
  return (
    <svg
      role="img"
      aria-label={`Monochrome digital pencil study: ${kind.replace("-", " ")}`}
      viewBox="0 0 240 140"
      fill="none"
      className="mx-auto w-full max-w-[240px]"
    >
      <desc>
        {kind === "contour" &&
          "Continuous variable-weight graphite contour of a simple pear silhouette."}
        {kind === "light-direction" &&
          "Spherical graphite shadow turning smoothly from paper white on the upper-left to dark charcoal below."}
        {kind === "hatching" &&
          "Paired squares showing parallel diagonal hatching next to crossed perpendicular shading."}
        {kind === "texture" &&
          "Leaf-vein grain paired with soft angled feather-barb strokes."}
      </desc>

      {kind === "contour" && (
        <>
          <path
            d="M120 26 C112 26 106 42 104 54 C96 68 78 82 82 104 C86 122 104 128 120 128 C136 128 154 122 158 104 C162 82 144 68 136 54 C134 42 128 26 120 26 Z"
            stroke="#222849"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M120 26 Q128 14 140 12" stroke="#222849" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M98 98 C98 112 110 118 122 118" stroke="#697389" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}

      {kind === "light-direction" && (
        <>
          <g stroke="#222849" strokeWidth="2.2" strokeLinecap="round">
            <line x1="36" y1="24" x2="66" y2="44" />
            <path d="M56 44 L66 44 L62 34" />
          </g>
          <ellipse cx="148" cy="112" rx="44" ry="11" fill="#535E78" opacity="0.5" />
          <circle cx="120" cy="72" r="44" fill="#DCE0E8" stroke="#222849" strokeWidth="3.2" />
          <path d="M148 39 A44 44 0 0 1 82 96 A38 38 0 0 0 148 39 Z" fill="#535E78" opacity="0.72" />
          <circle cx="102" cy="54" r="10" fill="#FFFFFF" />
        </>
      )}

      {kind === "hatching" && (
        <>
          <rect x="24" y="20" width="84" height="100" rx="10" fill="#FFFFFF" stroke="#222849" strokeWidth="2.8" />
          {[36, 48, 60, 72, 84, 96].map((x) => (
            <line key={x} x1={x - 10} y1="108" x2={x + 10} y2="32" stroke="#535E78" strokeWidth="2" strokeLinecap="round" />
          ))}
          <rect x="132" y="20" width="84" height="100" rx="10" fill="#FFFFFF" stroke="#222849" strokeWidth="2.8" />
          {[144, 156, 168, 180, 192, 204].map((x) => (
            <line key={`a-${x}`} x1={x - 10} y1="108" x2={x + 10} y2="32" stroke="#535E78" strokeWidth="1.9" strokeLinecap="round" />
          ))}
          {[34, 48, 62, 76, 90, 104].map((y) => (
            <line key={`b-${y}`} x1="142" y1={y} x2="206" y2={y + 8} stroke="#222849" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
          ))}
        </>
      )}

      {kind === "texture" && (
        <>
          {/* Leaf grain left */}
          <path d="M52 118 C36 82 54 38 96 28 C102 68 88 106 52 118 Z" fill="#DCE0E8" stroke="#222849" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M44 126 Q72 80 96 28" stroke="#222849" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M62 96 L82 92 M68 76 L58 64 M78 60 L92 58" stroke="#535E78" strokeWidth="2" strokeLinecap="round" />
          {/* Feather barbs right */}
          <path d="M138 124 Q174 72 204 22" stroke="#222849" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M150 108 L182 102 M158 92 L192 84 M168 74 L198 66 M178 58 L204 50 M162 84 L148 56 M174 66 L160 40 M184 50 L174 30" stroke="#535E78" strokeWidth="1.9" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
