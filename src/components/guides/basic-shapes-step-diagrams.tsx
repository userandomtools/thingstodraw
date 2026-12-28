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

/**
 * Aligned single-geometry 4-stage builder: Centerline & ellipses -> Finished Cup.
 */
export function CupShapesDiagram({ stage }: { stage: ShapeStage }) {
  return (
    <svg
      role="img"
      aria-label={`Cup step ${stage} (${STAGE_LABEL[stage]})`}
      viewBox="0 0 240 190"
      fill="none"
      className="mx-auto w-full max-w-[210px]"
    >
      <desc>
        {stage === 1 && "Vertical dashed centerline crossed by two level horizontal width ticks for the rim and base."}
        {stage === 2 && "Top rim oval and narrower bottom base oval centered on the vertical line, joined by curved cup sides."}
        {stage === 3 && "Solid front rim, cup body, handle, and saucer; dashed centerline and hidden back base arc marked to erase."}
        {stage === 4 && "Finished periwinkle teacup filled with warm tea, a white daisy, matching saucer, and two steam curls."}
      </desc>

      {stage === 1 && (
        <>
          <line x1="112" y1="28" x2="112" y2="162" stroke="#14645D" strokeWidth="2.2" strokeDasharray="6 5" />
          <line x1="56" y1="68" x2="168" y2="68" stroke="#14645D" strokeWidth="2.5" strokeDasharray="5 4" />
          <line x1="80" y1="142" x2="144" y2="142" stroke="#14645D" strokeWidth="2.5" strokeDasharray="5 4" />
          <circle cx="112" cy="68" r="3.5" fill="#14645D" />
          <circle cx="112" cy="142" r="3.5" fill="#14645D" />
        </>
      )}

      {stage === 2 && (
        <>
          <line x1="112" y1="30" x2="112" y2="160" stroke="#14645D" strokeWidth="1.8" strokeDasharray="5 5" opacity="0.65" />
          <ellipse cx="112" cy="68" rx="56" ry="18" stroke="#222849" strokeWidth="3" />
          <ellipse cx="112" cy="142" rx="30" ry="10" stroke="#14645D" strokeWidth="2.6" strokeDasharray="5 4" />
          <path d="M56 68 C58 110 70 132 82 142" stroke="#222849" strokeWidth="3" strokeLinecap="round" />
          <path d="M168 68 C166 110 154 132 142 142" stroke="#222849" strokeWidth="3" strokeLinecap="round" />
        </>
      )}

      {stage === 3 && (
        <>
          {/* Kept solid cup, handle & saucer */}
          <ellipse cx="112" cy="144" rx="74" ry="20" fill="#FFFFFF" stroke="#222849" strokeWidth="3.2" />
          <path d="M166 82 C198 76 202 118 158 122" stroke="#222849" strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M166 82 C198 76 202 118 158 122" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <path d="M56 68 C58 112 70 134 82 142 A30 10 0 0 0 142 142 C154 134 166 112 168 68" fill="#FFFFFF" stroke="#222849" strokeWidth="3.6" strokeLinejoin="round" />
          <ellipse cx="112" cy="68" rx="56" ry="18" fill="#FFFFFF" stroke="#222849" strokeWidth="3.6" />
          {/* Faint guides drawn on top so the learner sees which lines to erase */}
          <line x1="112" y1="34" x2="112" y2="156" stroke="#6E788E" strokeWidth="1.9" strokeDasharray="4 5" opacity="0.72" />
          <path d="M82 142 A30 10 0 0 1 142 142" stroke="#6E788E" strokeWidth="2.1" strokeDasharray="4 4" opacity="0.78" />
        </>
      )}

      {stage === 4 && (
        <>
          {/* Saucer */}
          <ellipse cx="112" cy="146" rx="76" ry="21" fill="#899DEC" stroke="#222849" strokeWidth="3.6" />
          <ellipse cx="112" cy="143" rx="68" ry="17" fill="#A6B6F2" stroke="#222849" strokeWidth="2" opacity="0.6" />
          {/* Handle */}
          <path d="M166 82 C198 76 202 118 158 122" stroke="#222849" strokeWidth="13" strokeLinecap="round" fill="none" />
          <path d="M166 82 C198 76 202 118 158 122" stroke="#899DEC" strokeWidth="7" strokeLinecap="round" fill="none" />
          {/* Cup body */}
          <path d="M56 68 C58 112 70 134 82 142 A30 10 0 0 0 142 142 C154 134 166 112 168 68" fill="#899DEC" stroke="#222849" strokeWidth="3.8" strokeLinejoin="round" />
          {/* Cream inner rim & warm yellow tea */}
          <ellipse cx="112" cy="68" rx="56" ry="18" fill="#FFF3DB" stroke="#222849" strokeWidth="3.8" />
          <ellipse cx="112" cy="72" rx="46" ry="10.5" fill="#FFCB59" stroke="#222849" strokeWidth="2.4" />
          {/* Simple white daisy */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="112"
              cy="99"
              rx="4.2"
              ry="8.5"
              fill="#FFFFFF"
              stroke="#222849"
              strokeWidth="1.6"
              transform={`rotate(${deg} 112 110)`}
            />
          ))}
          <circle cx="112" cy="110" r="5" fill="#FFCB59" stroke="#222849" strokeWidth="1.8" />
          {/* Two steam curls */}
          <path d="M100 44 C96 34 106 28 99 20 C94 14 88 22 93 26" stroke="#222849" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M124 42 C120 33 130 28 124 22" stroke="#222849" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/**
 * Side-by-side mistake comparison teaching how to spot and fix a tilted cup.
 */
export function TiltedVsAlignedCup({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      <figure className="flex flex-col gap-3 rounded-card-lg border border-coral/60 bg-coral/15 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Tilted cup mistake where the centerline leans right and the top rim slopes differently from the base oval"
          viewBox="0 0 240 170"
          fill="none"
          className="mx-auto w-full max-w-[210px]"
        >
          <desc>
            When the vertical centerline leans off 90 degrees or the rim oval
            slopes against the base oval, the cup looks like it is tipping over.
          </desc>
          <g transform="rotate(10 120 56)">
            <ellipse cx="120" cy="56" rx="52" ry="15" fill="#FFAD95" stroke="#222849" strokeWidth="3.4" />
          </g>
          <g transform="rotate(-7 112 128)">
            <ellipse cx="112" cy="128" rx="30" ry="10" stroke="#C43B2B" strokeWidth="2.8" strokeDasharray="4 4" />
          </g>
          <line x1="128" y1="20" x2="108" y2="152" stroke="#C43B2B" strokeWidth="2.2" strokeDasharray="5 5" />
          <path d="M68 48 C70 96 76 118 82 132" stroke="#222849" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M172 64 C164 102 152 118 142 124" stroke="#222849" strokeWidth="3.4" strokeLinecap="round" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Common Mistake: Tilted Rim or Centerline
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            When the top rim slopes opposite the base oval (or the centerline
            leans), the cup feels like it is tipping sideways.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col gap-3 rounded-card-lg border border-teal/40 bg-mint/25 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Aligned cup fix where the vertical centerline crosses both flat horizontal ovals at right angles"
          viewBox="0 0 240 170"
          fill="none"
          className="mx-auto w-full max-w-[210px]"
        >
          <desc>
            Keep the centerline straight up and down and cross both ovals at
            right angles so both cup walls mirror each other cleanly.
          </desc>
          <ellipse cx="120" cy="56" rx="52" ry="15" fill="#D9F2E8" stroke="#222849" strokeWidth="3.4" />
          <ellipse cx="120" cy="128" rx="30" ry="10" stroke="#14645D" strokeWidth="2.8" />
          <line x1="120" y1="20" x2="120" y2="152" stroke="#14645D" strokeWidth="2.2" strokeDasharray="5 5" />
          <line x1="68" y1="56" x2="172" y2="56" stroke="#14645D" strokeWidth="1.8" strokeDasharray="4 4" opacity="0.85" />
          <line x1="90" y1="128" x2="150" y2="128" stroke="#14645D" strokeWidth="1.8" strokeDasharray="4 4" opacity="0.85" />
          <path d="M68 56 C70 96 80 118 90 128" stroke="#222849" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M172 56 C170 96 160 118 150 128" stroke="#222849" strokeWidth="3.4" strokeLinecap="round" />
          <rect x="120" y="47" width="9" height="9" stroke="#14645D" strokeWidth="1.8" />
          <rect x="120" y="119" width="9" height="9" stroke="#14645D" strokeWidth="1.8" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Fix: Square Both Ovals to One Line
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Check that the centerline crosses both horizontal ovals at right
            angles and that left and right edges measure the same distance out.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}
