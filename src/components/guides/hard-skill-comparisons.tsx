import { cn } from "@/lib/cn";

export type HardComparisonKind =
  | "chair-foreshortening"
  | "moving-animal"
  | "layered-structures"
  | "irregular-textures";

export interface HardComparisonSpec {
  id: HardComparisonKind;
  skillLabel: string;
  heading: string;
  summary: string;
  simpleLabel: string;
  simpleCaption: string;
  finishLabel: string;
  finishCaption: string;
  difficultFeature: string;
  simplerFallback: string;
}

export const HARD_COMPARISONS: readonly HardComparisonSpec[] = [
  {
    id: "chair-foreshortening",
    skillLabel: "Perspective",
    heading: "Chair Foreshortening",
    summary:
      "Turn a straight-on box frame into a seated chair seen at an angle so the seat plane tapers backward.",
    simpleLabel: "Simple start",
    simpleCaption:
      "Flat front view using two rectangles and equal vertical legs.",
    finishLabel: "Challenging finish",
    finishCaption:
      "Three-quarter view with a compressed seat diamond, shorter back legs, and slight side convergence.",
    difficultFeature:
      "Keeping the back legs higher on the page and narrower apart without twisting the seat plane.",
    simplerFallback:
      "Draw the chair from a straight side profile where every leg shares one ground line.",
  },
  {
    id: "moving-animal",
    skillLabel: "Motion",
    heading: "Moving Animal",
    summary:
      "Tilt the body axis off horizontal and stagger the legs so the animal appears to push forward instead of standing still.",
    simpleLabel: "Simple start",
    simpleCaption:
      "Level body oval resting on four straight vertical legs.",
    finishLabel: "Challenging finish",
    finishCaption:
      "Curved diagonal line of action linking a tucked chest, extended front reach, coiled hind legs, and trailing tail.",
    difficultFeature:
      "Balancing uneven leg angles and shifting the center of weight over the active front reach.",
    simplerFallback:
      "Sketch the animal in a calm side-view trot using one tilted oval and two simple bent leg lines.",
  },
  {
    id: "layered-structures",
    skillLabel: "Structure",
    heading: "Layered Structures",
    summary:
      "Stack overlapping forms in front and behind instead of drawing every tower and arch on one flat line.",
    simpleLabel: "Simple start",
    simpleCaption:
      "Three flat front-facing boxes lined up side by side with equal height.",
    finishLabel: "Challenging finish",
    finishCaption:
      "Staggered gatehouse, recessed archway, overlapping keep wall, and side-plane shadows showing front-to-back depth.",
    difficultFeature:
      "Deciding which wall erases the edge behind it while keeping roofs angled toward the same eye level.",
    simplerFallback:
      "Draw just two overlapping boxes: one small front doorway block tucked against one taller rear tower.",
  },
  {
    id: "irregular-textures",
    skillLabel: "Texture",
    heading: "Irregular Textures",
    summary:
      "Break up a smooth outline with uneven bark grooves, notched edges, and varied gaps so surfaces read as natural.",
    simpleLabel: "Simple start",
    simpleCaption:
      "Smooth closed trunk and stone shapes with zero interior texture marks.",
    finishLabel: "Challenging finish",
    finishCaption:
      "Broken outer contour, curving bark channels along the cylinder, and clustered pebble gaps rather than evenly spaced stripes.",
    difficultFeature:
      "Varying line weight and empty white pockets so texture reads organically without turning into a dense grid.",
    simplerFallback:
      "Add three short curved bark notches along the shaded edge only and leave the center clean paper.",
  },
] as const;

function SimpleDiagramSvg({
  kind,
  alt,
}: {
  kind: HardComparisonKind;
  alt: string;
}) {
  return (
    <svg
      role="img"
      aria-label={alt}
      viewBox="0 0 240 180"
      fill="none"
      className="mx-auto w-full max-w-[230px]"
    >
      <desc>{alt}</desc>

      {kind === "chair-foreshortening" && (
        <>
          <line x1="36" y1="150" x2="204" y2="150" stroke="#6E788E" strokeWidth="1.75" strokeDasharray="5 5" />
          <rect x="78" y="34" width="84" height="54" rx="4" fill="#FFF3DB" stroke="#222849" strokeWidth="3.2" />
          <line x1="98" y1="34" x2="98" y2="88" stroke="#222849" strokeWidth="2.4" />
          <line x1="120" y1="34" x2="120" y2="88" stroke="#222849" strokeWidth="2.4" />
          <line x1="142" y1="34" x2="142" y2="88" stroke="#222849" strokeWidth="2.4" />
          <rect x="72" y="88" width="96" height="14" rx="4" fill="#FFCB59" stroke="#222849" strokeWidth="3.2" />
          <line x1="80" y1="102" x2="80" y2="150" stroke="#222849" strokeWidth="3.4" strokeLinecap="round" />
          <line x1="160" y1="102" x2="160" y2="150" stroke="#222849" strokeWidth="3.4" strokeLinecap="round" />
        </>
      )}

      {kind === "moving-animal" && (
        <>
          <line x1="28" y1="148" x2="212" y2="148" stroke="#6E788E" strokeWidth="1.75" strokeDasharray="5 5" />
          <line x1="48" y1="88" x2="192" y2="88" stroke="#14645D" strokeWidth="1.75" strokeDasharray="4 4" opacity="0.7" />
          <ellipse cx="122" cy="88" rx="48" ry="26" fill="#FFF3DB" stroke="#222849" strokeWidth="3.2" />
          <circle cx="70" cy="68" r="16" fill="#FFF3DB" stroke="#222849" strokeWidth="3.2" />
          <line x1="90" y1="110" x2="90" y2="148" stroke="#222849" strokeWidth="3.4" strokeLinecap="round" />
          <line x1="106" y1="112" x2="106" y2="148" stroke="#222849" strokeWidth="3.4" strokeLinecap="round" />
          <line x1="138" y1="112" x2="138" y2="148" stroke="#222849" strokeWidth="3.4" strokeLinecap="round" />
          <line x1="154" y1="110" x2="154" y2="148" stroke="#222849" strokeWidth="3.4" strokeLinecap="round" />
          <line x1="168" y1="84" x2="192" y2="96" stroke="#222849" strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}

      {kind === "layered-structures" && (
        <>
          <line x1="26" y1="148" x2="214" y2="148" stroke="#6E788E" strokeWidth="1.75" strokeDasharray="5 5" />
          <rect x="44" y="68" width="44" height="80" rx="3" fill="#FFF3DB" stroke="#222849" strokeWidth="3.2" />
          <rect x="94" y="54" width="52" height="94" rx="3" fill="#E6E6FE" stroke="#222849" strokeWidth="3.2" />
          <rect x="152" y="68" width="44" height="80" rx="3" fill="#FFF3DB" stroke="#222849" strokeWidth="3.2" />
          <path d="M108 148 L108 122 A12 12 0 0 1 132 122 L132 148 Z" fill="#FFFFFF" stroke="#222849" strokeWidth="2.8" />
        </>
      )}

      {kind === "irregular-textures" && (
        <>
          <line x1="28" y1="148" x2="212" y2="148" stroke="#6E788E" strokeWidth="1.75" strokeDasharray="5 5" />
          <rect x="64" y="34" width="58" height="114" rx="10" fill="#FFF3DB" stroke="#222849" strokeWidth="3.2" />
          <ellipse cx="164" cy="122" rx="32" ry="26" fill="#DCE0E8" stroke="#222849" strokeWidth="3.2" />
        </>
      )}
    </svg>
  );
}

function FinishDiagramSvg({
  kind,
  alt,
}: {
  kind: HardComparisonKind;
  alt: string;
}) {
  return (
    <svg
      role="img"
      aria-label={alt}
      viewBox="0 0 240 180"
      fill="none"
      className="mx-auto w-full max-w-[230px]"
    >
      <desc>{alt}</desc>

      {kind === "chair-foreshortening" && (
        <>
          {/* Faint vanishing guide lines */}
          <line x1="36" y1="108" x2="214" y2="66" stroke="#14645D" strokeWidth="1.4" strokeDasharray="4 4" opacity="0.55" />
          <line x1="112" y1="148" x2="214" y2="112" stroke="#14645D" strokeWidth="1.4" strokeDasharray="4 4" opacity="0.55" />
          {/* Cast shadow */}
          <polygon points="104,158 176,126 196,134 128,164" fill="#222849" opacity="0.12" />
          {/* Far rear legs (shorter, higher on page) */}
          <line x1="138" y1="90" x2="138" y2="128" stroke="#222849" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
          <line x1="178" y1="102" x2="178" y2="138" stroke="#222849" strokeWidth="3" strokeLinecap="round" />
          {/* Angled backrest receding along perspective */}
          <polygon points="74,34 134,26 134,78 74,90" fill="#FFF3DB" stroke="#222849" strokeWidth="3.2" strokeLinejoin="round" />
          <line x1="94" y1="31" x2="94" y2="86" stroke="#222849" strokeWidth="2.2" />
          <line x1="114" y1="29" x2="114" y2="82" stroke="#222849" strokeWidth="2.2" />
          {/* Foreshortened seat plane */}
          <polygon points="74,90 134,78 184,96 116,116" fill="#FFCB59" stroke="#222849" strokeWidth="3.2" strokeLinejoin="round" />
          {/* Side seat apron */}
          <polygon points="116,116 184,96 184,106 116,126" fill="#FFB266" stroke="#222849" strokeWidth="2.8" strokeLinejoin="round" />
          <polygon points="74,90 116,116 116,126 74,100" fill="#FFF3DB" stroke="#222849" strokeWidth="2.8" strokeLinejoin="round" />
          {/* Front legs (longer, lower on page) */}
          <line x1="74" y1="100" x2="74" y2="146" stroke="#222849" strokeWidth="3.6" strokeLinecap="round" />
          <line x1="116" y1="126" x2="116" y2="162" stroke="#222849" strokeWidth="3.8" strokeLinecap="round" />
        </>
      )}

      {kind === "moving-animal" && (
        <>
          {/* Curved line of action behind the figure */}
          <path d="M40 112 Q122 38 206 90" stroke="#14645D" strokeWidth="2" strokeDasharray="5 4" opacity="0.65" />
          {/* Motion arcs behind hind paws */}
          <path d="M170 130 Q188 128 202 116" stroke="#6E788E" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
          <path d="M164 144 Q184 142 198 130" stroke="#6E788E" strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
          {/* Far legs (drawn behind body) */}
          <path d="M98 84 L74 112 L52 106" stroke="#222849" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
          <path d="M142 94 L162 114 L182 104" stroke="#222849" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.72" />
          {/* Flowing tail */}
          <path d="M156 88 C178 72 200 76 208 92 C194 102 174 102 156 98 Z" fill="#FFB266" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
          {/* Continuous loping torso, arched neck, and sleek head */}
          <path
            d="M84 68 C108 54 142 62 162 86 C158 104 134 112 108 98 C94 90 84 82 74 72 C68 64 60 66 50 66 C44 66 40 60 44 55 L58 46 L68 38 L74 47 C82 52 86 60 84 68 Z"
            fill="#FFF3DB"
            stroke="#222849"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Ear accent and eye */}
          <path d="M62 44 L68 33 L75 43" fill="#FFB266" stroke="#222849" strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="57" cy="54" r="2.2" fill="#222849" />
          {/* Near reaching front leg & coiled hind leg */}
          <path d="M98 86 L72 118 L52 134" stroke="#222849" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M138 98 L134 126 L158 148" stroke="#222849" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Subtle torso chest-to-rump fold line */}
          <path d="M104 92 C118 98 130 96 140 88" stroke="#222849" strokeWidth="1.6" strokeLinecap="round" opacity="0.4" />
        </>
      )}

      {kind === "layered-structures" && (
        <>
          {/* Horizon / eye level */}
          <line x1="20" y1="138" x2="220" y2="138" stroke="#6E788E" strokeWidth="1.6" strokeDasharray="5 5" opacity="0.6" />
          {/* Rear keep tower (behind, muted) */}
          <polygon points="108,34 150,24 150,128 108,136" fill="#E6E6FE" stroke="#222849" strokeWidth="2.8" strokeLinejoin="round" />
          <polygon points="150,24 184,38 184,126 150,128" fill="#C4CFF8" stroke="#222849" strokeWidth="2.8" strokeLinejoin="round" />
          <polygon points="104,36 146,12 188,38 150,26" fill="#FF786A" stroke="#222849" strokeWidth="2.8" strokeLinejoin="round" />
          {/* Small upper window on rear tower */}
          <rect x="122" y="54" width="12" height="18" rx="6" fill="#222849" opacity="0.82" />
          {/* Mid-layer wall connecting towers (opaque so it occludes rear tower) */}
          <polygon points="62,84 114,72 114,136 62,146" fill="#FFF3DB" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="114,72 152,82 152,134 114,136" fill="#DCE0E8" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
          {/* Battlements */}
          <path d="M64 84 L64 76 L76 74 L76 81 M88 78 L88 70 L100 68 L100 75" stroke="#222849" strokeWidth="2.6" strokeLinejoin="round" />
          {/* Foreground gatehouse overlapping rear tower (fully opaque side plane) */}
          <polygon points="48,104 94,92 94,152 48,162" fill="#FFF3DB" stroke="#222849" strokeWidth="3.2" strokeLinejoin="round" />
          <polygon points="94,92 128,104 128,154 94,152" fill="#FFD3A3" stroke="#222849" strokeWidth="3.2" strokeLinejoin="round" />
          {/* Recessed archway */}
          <path d="M62 159 L62 128 A11 11 0 0 1 82 124 L82 155 Z" fill="#222849" />
          <path d="M66 158 L66 130 A8 8 0 0 1 77 126 L77 156 Z" fill="#535E78" opacity="0.5" />
        </>
      )}

      {kind === "irregular-textures" && (
        <>
          <line x1="28" y1="148" x2="212" y2="148" stroke="#6E788E" strokeWidth="1.75" strokeDasharray="5 5" />
          {/* Irregular bark trunk contour */}
          <path
            d="M66 36 C60 54 68 72 62 92 C58 108 64 128 52 148 L128 148 C118 128 124 106 118 88 C122 68 118 50 122 36 Z"
            fill="#FFF3DB"
            stroke="#222849"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Uneven shaded side band */}
          <path
            d="M96 36 C100 58 94 78 100 100 C98 118 104 134 114 148 L128 148 C118 128 124 106 118 88 C122 68 118 50 122 36 Z"
            fill="#FFB266"
            opacity="0.38"
          />
          {/* Irregular bark channels & knot */}
          <path d="M74 44 C78 62 70 76 74 96" stroke="#222849" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M88 38 C92 52 84 62 86 74" stroke="#222849" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M70 112 C76 124 68 136 66 146" stroke="#222849" strokeWidth="2.1" strokeLinecap="round" />
          <ellipse cx="90" cy="96" rx="8" ry="11" fill="#222849" opacity="0.16" stroke="#222849" strokeWidth="2" />
          <path d="M106 54 C112 72 104 92 108 114 M112 120 L116 142" stroke="#222849" strokeWidth="2.4" strokeLinecap="round" />
          {/* Broken-contour stone with varied facet marks */}
          <path
            d="M138 140 L132 122 L144 104 L168 96 L190 106 L198 126 L186 146 L146 148 Z"
            fill="#DCE0E8"
            stroke="#222849"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path d="M168 96 L160 116 L188 126 L198 126" stroke="#222849" strokeWidth="2" strokeLinejoin="round" opacity="0.65" />
          <path d="M138 122 L152 128 L148 144" stroke="#535E78" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="152" cy="112" r="1.8" fill="#222849" />
          <circle cx="174" cy="136" r="2.2" fill="#222849" opacity="0.7" />
          <circle cx="182" cy="114" r="1.6" fill="#222849" opacity="0.6" />
        </>
      )}
    </svg>
  );
}

export function HardSkillComparison({
  spec,
  className,
}: {
  spec: HardComparisonSpec;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-4 shadow-subtle">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-xs font-extrabold tracking-[0.05em] text-ink-secondary uppercase">
              {spec.simpleLabel}
            </span>
            <span className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-bold text-ink">
              Warm-up
            </span>
          </div>
          <div className="rounded-card border border-ink/10 bg-paper/55 p-3">
            <SimpleDiagramSvg
              kind={spec.id}
              alt={`${spec.heading} simple starting diagram: ${spec.simpleCaption}`}
            />
          </div>
          <figcaption className="text-sm leading-5 text-ink-secondary">
            {spec.simpleCaption}
          </figcaption>
        </figure>

        <figure className="flex flex-col gap-3 rounded-card-lg border border-ink/15 bg-surface p-4 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-xs font-extrabold tracking-[0.05em] text-ink uppercase">
              {spec.finishLabel}
            </span>
            <span className="rounded-full bg-lavender px-2.5 py-0.5 text-xs font-bold text-ink">
              {spec.skillLabel}
            </span>
          </div>
          <div className="rounded-card border border-ink/10 bg-paper/55 p-3">
            <FinishDiagramSvg
              kind={spec.id}
              alt={`${spec.heading} challenging finish diagram: ${spec.finishCaption}`}
            />
          </div>
          <figcaption className="text-sm leading-5 text-ink-secondary">
            {spec.finishCaption}
          </figcaption>
        </figure>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-card border border-coral/60 bg-coral/15 px-4 py-3">
          <p className="font-display text-xs font-extrabold tracking-[0.05em] text-ink uppercase">
            Difficult feature
          </p>
          <p className="mt-1 text-sm leading-5 font-medium text-ink">
            {spec.difficultFeature}
          </p>
        </div>
        <div className="rounded-card border border-teal/25 bg-mint/30 px-4 py-3">
          <p className="font-display text-xs font-extrabold tracking-[0.05em] text-ink uppercase">
            Simpler fallback
          </p>
          <p className="mt-1 text-sm leading-5 font-medium text-ink">
            {spec.simplerFallback}
          </p>
        </div>
      </div>
    </div>
  );
}
