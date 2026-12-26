import { cn } from "@/lib/cn";

export type ShapeStage = 1 | 2 | 3 | 4;

const STAGE_LABEL: Record<ShapeStage, string> = {
  1: "Light lines",
  2: "Overlaps",
  3: "Join & erase",
  4: "Finished",
};

/**
 * Aligned single-geometry 4-stage builder: Oval & Circle -> Sleepy Tabby Cat.
 */
export function CatShapesDiagram({ stage }: { stage: ShapeStage }) {
  return (
    <svg
      role="img"
      aria-label={`Cat step ${stage} (${STAGE_LABEL[stage]})`}
      viewBox="0 0 240 190"
      fill="none"
      className="mx-auto w-full max-w-[210px]"
    >
      <desc>
        {stage === 1 && "Light horizontal body oval and overlapping head circle."}
        {stage === 2 && "Two rounded triangle ears and a curved tail guide added over the ovals."}
        {stage === 3 && "Outer silhouette joined cleanly; internal dashed overlap lines marked to erase."}
        {stage === 4 && "Finished orange tabby cat with closed eyes, stripes, and tail wrapped around paws."}
      </desc>

      {stage === 1 && (
        <>
          <ellipse cx="132" cy="108" rx="64" ry="42" stroke="#14645D" strokeWidth="2.5" strokeDasharray="6 5" />
          <circle cx="88" cy="96" r="32" stroke="#14645D" strokeWidth="2.5" strokeDasharray="6 5" />
        </>
      )}

      {stage === 2 && (
        <>
          <ellipse cx="132" cy="108" rx="64" ry="42" stroke="#14645D" strokeWidth="2.2" strokeDasharray="6 5" />
          <circle cx="88" cy="96" r="32" stroke="#14645D" strokeWidth="2.2" strokeDasharray="6 5" />
          <path d="M66 74 L72 48 L88 66" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
          <path d="M90 66 L108 48 L112 74" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
          <path d="M188 122 C176 156 106 164 78 140" stroke="#222849" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="6 5" />
        </>
      )}

      {stage === 3 && (
        <>
          {/* Faint internal overlaps marked for erasing */}
          <path d="M98 68 A64 42 0 0 1 118 118" stroke="#6E788E" strokeWidth="2" strokeDasharray="4 5" opacity="0.55" />
          {/* Clean joined body & tail */}
          <path d="M114 70 C156 60 196 80 196 110 C196 142 152 156 104 148" stroke="#222849" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M188 120 C178 154 112 162 82 140" stroke="#222849" strokeWidth="14" strokeLinecap="round" />
          <path d="M188 120 C178 154 112 162 82 140" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
          <path d="M66 74 L72 48 L88 66 L90 66 L108 48 L112 74" fill="#FFFFFF" stroke="#222849" strokeWidth="3.8" strokeLinejoin="round" />
          <circle cx="88" cy="96" r="32" fill="#FFFFFF" stroke="#222849" strokeWidth="3.8" />
        </>
      )}

      {stage === 4 && (
        <>
          <ellipse cx="132" cy="108" rx="64" ry="42" fill="#FFB266" stroke="#222849" strokeWidth="4" />
          <path d="M188 120 C178 154 112 162 82 140" stroke="#222849" strokeWidth="15" strokeLinecap="round" />
          <path d="M188 120 C178 154 112 162 82 140" stroke="#FFB266" strokeWidth="8" strokeLinecap="round" />
          {/* Stripes */}
          <path d="M138 68 Q144 82 138 94 M156 72 Q160 84 156 96 M174 82 Q176 92 172 102" stroke="#FF786A" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M66 74 L72 48 L88 66 L90 66 L108 48 L112 74" fill="#FFB266" stroke="#222849" strokeWidth="3.8" strokeLinejoin="round" />
          <circle cx="88" cy="96" r="32" fill="#FFB266" stroke="#222849" strokeWidth="4" />
          {/* Closed happy eyes */}
          <path d="M72 96 Q78 102 84 96 M94 96 Q100 102 106 96" stroke="#222849" strokeWidth="3" strokeLinecap="round" />
          <circle cx="89" cy="104" r="2.6" fill="#222849" />
          <path d="M84 109 Q89 113 94 109" stroke="#222849" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/**
 * Aligned single-geometry 4-stage builder: Triangle -> Paper Airplane.
 */
export function PlaneShapesDiagram({ stage }: { stage: ShapeStage }) {
  return (
    <svg
      role="img"
      aria-label={`Paper airplane step ${stage} (${STAGE_LABEL[stage]})`}
      viewBox="0 0 240 190"
      fill="none"
      className="mx-auto w-full max-w-[210px]"
    >
      <desc>
        {stage === 1 && "Light diagonal flight guide line and broad top wedge triangle."}
        {stage === 2 && "Narrow downward center fold V-shape tucked under the nose."}
        {stage === 3 && "Matching far wing added behind the crease with internal guide faint."}
        {stage === 4 && "Finished cream paper airplane with periwinkle fold and looping dashed flight path."}
      </desc>

      {stage === 1 && (
        <>
          <line x1="40" y1="142" x2="206" y2="54" stroke="#14645D" strokeWidth="2" strokeDasharray="6 5" />
          <path d="M196 58 L54 96 L112 118 Z" stroke="#14645D" strokeWidth="2.5" strokeDasharray="6 5" strokeLinejoin="round" />
        </>
      )}

      {stage === 2 && (
        <>
          <path d="M196 58 L54 96 L112 118 Z" stroke="#222849" strokeWidth="3" strokeLinejoin="round" />
          <path d="M196 58 L112 118 L122 146 Z" stroke="#14645D" strokeWidth="2.8" strokeDasharray="5 5" strokeLinejoin="round" />
        </>
      )}

      {stage === 3 && (
        <>
          <path d="M196 58 L112 118 L122 146 L142 126" fill="#FFFFFF" stroke="#222849" strokeWidth="3.6" strokeLinejoin="round" />
          <path d="M196 58 L54 96 L112 118 Z" fill="#FFFFFF" stroke="#222849" strokeWidth="3.8" strokeLinejoin="round" />
          <path d="M196 58 L138 134 L172 138 Z" fill="#FFFFFF" stroke="#222849" strokeWidth="3.8" strokeLinejoin="round" />
          <line x1="112" y1="118" x2="142" y2="126" stroke="#6E788E" strokeWidth="2" strokeDasharray="4 4" opacity="0.6" />
        </>
      )}

      {stage === 4 && (
        <>
          <path d="M30 156 C52 146 66 130 56 122 C44 114 38 132 58 136 C78 140 94 126 106 118" stroke="#14645D" strokeWidth="2.6" strokeDasharray="6 6" strokeLinecap="round" />
          <path d="M196 58 L112 118 L122 146 L142 126 Z" fill="#899DEC" stroke="#222849" strokeWidth="3.8" strokeLinejoin="round" />
          <path d="M196 58 L54 96 L112 118 Z" fill="#FFF3DB" stroke="#222849" strokeWidth="4" strokeLinejoin="round" />
          <path d="M196 58 L126 124 L172 138 Z" fill="#A8E6CF" stroke="#222849" strokeWidth="4" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

/**
 * Aligned single-geometry 4-stage builder: Dome -> Spotted Mushroom.
 */
export function MushroomShapesDiagram({ stage }: { stage: ShapeStage }) {
  return (
    <svg
      role="img"
      aria-label={`Mushroom step ${stage} (${STAGE_LABEL[stage]})`}
      viewBox="0 0 240 190"
      fill="none"
      className="mx-auto w-full max-w-[210px]"
    >
      <desc>
        {stage === 1 && "Light stem trapezoid anchored on a horizontal ground line."}
        {stage === 2 && "Wide semicircle dome cap overlapping the top of the stem."}
        {stage === 3 && "Joined underside gill oval with dashed hidden stem top marked to erase."}
        {stage === 4 && "Finished spotted red mushroom with gills, cream spots, and grass tufts."}
      </desc>

      {stage === 1 && (
        <>
          <line x1="48" y1="158" x2="192" y2="158" stroke="#14645D" strokeWidth="2" strokeDasharray="5 5" opacity="0.6" />
          <path d="M100 84 L92 158 L148 158 L140 84 Z" stroke="#14645D" strokeWidth="2.5" strokeDasharray="6 5" />
        </>
      )}

      {stage === 2 && (
        <>
          <path d="M100 84 L92 158 C108 164 132 164 148 158 L140 84 Z" stroke="#222849" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M52 104 C52 44 188 44 188 104 Z" stroke="#14645D" strokeWidth="2.8" strokeDasharray="6 5" strokeLinejoin="round" />
        </>
      )}

      {stage === 3 && (
        <>
          <path d="M100 84 L140 84" stroke="#6E788E" strokeWidth="2" strokeDasharray="4 4" opacity="0.55" />
          <path d="M98 106 L92 158 C108 164 132 164 148 158 L142 106" fill="#FFFFFF" stroke="#222849" strokeWidth="3.8" strokeLinejoin="round" />
          <ellipse cx="120" cy="104" rx="68" ry="16" fill="#FFFFFF" stroke="#222849" strokeWidth="3.6" />
          <path d="M52 104 C52 44 188 44 188 104" fill="#FFFFFF" stroke="#222849" strokeWidth="4" strokeLinecap="round" />
        </>
      )}

      {stage === 4 && (
        <>
          <path d="M98 106 L92 158 C108 164 132 164 148 158 L142 106" fill="#FFF3DB" stroke="#222849" strokeWidth="4" strokeLinejoin="round" />
          <ellipse cx="120" cy="104" rx="68" ry="16" fill="#FFF3DB" stroke="#222849" strokeWidth="3.8" />
          <path d="M84 106 L96 112 M108 108 L112 116 M132 108 L128 116 M156 106 L144 112" stroke="#222849" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
          <path d="M52 104 C52 44 188 44 188 104 C156 116 84 116 52 104 Z" fill="#FF786A" stroke="#222849" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="92" cy="80" r="9" fill="#FFF3DB" stroke="#222849" strokeWidth="2.5" />
          <circle cx="126" cy="64" r="11" fill="#FFF3DB" stroke="#222849" strokeWidth="2.5" />
          <circle cx="158" cy="82" r="8" fill="#FFF3DB" stroke="#222849" strokeWidth="2.5" />
          {/* Tiny grass tufts */}
          <path d="M82 158 L76 144 L88 154 L92 142 L96 158 M146 158 L150 144 L156 156 L164 146 L160 158" stroke="#222849" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="#A8E6CF" />
        </>
      )}
    </svg>
  );
}

/**
 * Unshaded practice template guiding visitors to draw a rabbit with the same
 * four-stage rhythm (light lines -> overlaps -> join -> clean up).
 */
export function RabbitPracticeDiagram({ className }: { className?: string }) {
  return (
    <svg
      role="img"
      aria-label="Two-oval rabbit practice guide with dashed body oval, overlapping head oval, two tall ear ovals, and tiny tail circle"
      viewBox="0 0 260 200"
      fill="none"
      className={cn("mx-auto w-full max-w-[260px]", className)}
    >
      <desc>
        Practice outline only: trace the large dashed oval, overlap the head
        circle, add two tall ear ovals, then join the silhouette and erase the
        inside crossings yourself.
      </desc>
      <circle cx="196" cy="134" r="14" stroke="#14645D" strokeWidth="2.6" strokeDasharray="5 5" />
      <ellipse cx="136" cy="130" rx="56" ry="40" stroke="#14645D" strokeWidth="2.8" strokeDasharray="6 5" />
      <ellipse cx="88" cy="96" rx="30" ry="26" stroke="#14645D" strokeWidth="2.8" strokeDasharray="6 5" />
      <ellipse cx="78" cy="48" rx="10" ry="27" transform="rotate(-12 78 48)" stroke="#14645D" strokeWidth="2.6" strokeDasharray="5 5" />
      <ellipse cx="100" cy="48" rx="10" ry="26" transform="rotate(8 100 48)" stroke="#14645D" strokeWidth="2.6" strokeDasharray="5 5" />
    </svg>
  );
}
