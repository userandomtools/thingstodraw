import { cn } from "@/lib/cn";

export type PlanetStageId = "circle" | "oval" | "hidden" | "ring" | "final";

export interface PlanetStageInfo {
  id: PlanetStageId;
  label: string;
  caption: string;
  temporaryNote?: string;
}

export const PLANET_STAGES: readonly PlanetStageInfo[] = [
  {
    id: "circle",
    label: "Starting circle",
    caption: "Sketch one light circle in the center to place the planet.",
    temporaryNote:
      "Temporary crosshair lines help center the sphere — erase them later.",
  },
  {
    id: "oval",
    label: "Tilted oval",
    caption: "Draw a narrow oval tilted diagonally across the middle.",
    temporaryNote:
      "Temporary full oval — the inner guide and back arc will be erased behind the planet.",
  },
  {
    id: "hidden",
    label: "Hidden contour",
    caption:
      "Erase the dashed back arc tucked behind the sphere so the ring wraps around.",
    temporaryNote:
      "Dashed segment marks what disappears behind the planet body.",
  },
  {
    id: "ring",
    label: "Finished ring",
    caption:
      "Add a second thin band for the ring, curved stripes, and three small stars.",
  },
  {
    id: "final",
    label: "Finished drawing",
    caption:
      "Finish with thick indigo outlines and soft colored-pencil shading.",
  },
] as const;

/**
 * Coherent single-geometry inline SVG builder for Ringed Planet so circle,
 * tilted ring ellipse, hidden back arc, stripes, and stars stay registered
 * across every instructional stage.
 */
export function RingedPlanetDiagram({
  stage,
  className,
}: {
  stage: Exclude<PlanetStageId, "final">;
  className?: string;
}) {
  const showCircleGuides = stage === "circle";
  const showFullOval = stage === "oval";
  const showDashedHidden = stage === "hidden";
  const showRingBands = stage === "ring";
  const stageMeta = PLANET_STAGES.find((s) => s.id === stage);

  return (
    <svg
      role="img"
      aria-label={`Ringed Planet step — ${stageMeta?.label ?? stage}: ${stageMeta?.caption ?? ""}`}
      viewBox="0 0 320 320"
      fill="none"
      className={cn("mx-auto aspect-square w-full max-w-[280px]", className)}
    >
      <desc>
        {stageMeta?.caption}
        {stageMeta?.temporaryNote ? ` ${stageMeta.temporaryNote}` : ""}
      </desc>

      {/* Temporary sketchbook crosshair construction guides (Stage 1) */}
      {showCircleGuides && (
        <g stroke="#6E788E" strokeWidth="1.75" strokeDasharray="5 6" opacity="0.6">
          <line x1="160" y1="54" x2="160" y2="266" />
          <line x1="54" y1="160" x2="266" y2="160" />
        </g>
      )}

      {/* Back half of ring */}
      {(showDashedHidden || showRingBands) && (
        <g transform="translate(160 160) rotate(-18)">
          {showDashedHidden && (
            <path
              d="M -132 0 A 132 34 0 0 1 132 0"
              stroke="#6E788E"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="8 8"
            />
          )}
          {showRingBands && (
            <path
              d="M -132 0 A 132 34 0 0 1 132 0"
              stroke="#222849"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          )}
        </g>
      )}

      {/* Main planet sphere */}
      <circle
        cx="160"
        cy="160"
        r="78"
        fill={showRingBands ? "#FFF3DB" : "#FFFFFF"}
        stroke="#222849"
        strokeWidth={showRingBands ? "5" : "4"}
      />

      {/* Curved stripes for finished ring stage */}
      {showRingBands && (
        <g>
          <path
            d="M 103 111 Q 160 92 217 111"
            stroke="#899DEC"
            strokeWidth="22"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M 86 150 Q 160 128 234 150"
            stroke="#FFB266"
            strokeWidth="18"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M 102 206 Q 160 186 218 206"
            stroke="#899DEC"
            strokeWidth="18"
            strokeLinecap="round"
            opacity="0.7"
          />
          <circle
            cx="160"
            cy="160"
            r="78"
            fill="none"
            stroke="#222849"
            strokeWidth="5"
          />
        </g>
      )}

      {/* Full tilted temporary guide oval (Stage 2) */}
      {showFullOval && (
        <g transform="translate(160 160) rotate(-18)">
          <ellipse
            cx="0"
            cy="0"
            rx="132"
            ry="34"
            stroke="#14645D"
            strokeWidth="4"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="114"
            ry="22"
            stroke="#FFCB59"
            strokeWidth="3"
            strokeDasharray="6 6"
          />
        </g>
      )}

      {/* Front half of ring (Stages 3 & 4) */}
      {(showDashedHidden || showRingBands) && (
        <g transform="translate(160 160) rotate(-18)">
          {showRingBands && (
            <path
              d="M -132 0 A 132 34 0 0 0 132 0"
              stroke="#FFCB59"
              strokeWidth="16"
              strokeLinecap="round"
            />
          )}
          <path
            d="M -132 0 A 132 34 0 0 0 132 0"
            stroke="#222849"
            strokeWidth={showRingBands ? "5" : "4"}
            strokeLinecap="round"
          />
          {showRingBands && (
            <path
              d="M -112 0 A 112 21 0 0 0 112 0"
              stroke="#222849"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          )}
        </g>
      )}

      {/* Three stars (Stage 4) */}
      {showRingBands && (
        <g fill="#FFCB59" stroke="#222849" strokeWidth="2.8" strokeLinejoin="round">
          <path d="M72 86L76 98L88 102L76 106L72 118L68 106L56 102L68 98Z" />
          <path d="M238 66L242 78L254 82L242 86L238 98L234 86L222 82L234 78Z" />
          <path d="M92 232L95 241L104 244L95 247L92 256L89 247L80 244L89 241Z" />
        </g>
      )}
    </svg>
  );
}
