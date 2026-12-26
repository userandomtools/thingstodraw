import { cn } from "@/lib/cn";

/**
 * Side-by-side sketchbook SVG lesson: how a cup's round top rim flattens into
 * an ellipse as your eye level drops from directly overhead to straight ahead.
 */
export function CupAngleComparison({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2",
        className,
      )}
    >
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Cup viewed directly from above showing a full round circle rim, inner tea circle, saucer ring, and straight top-edge handle"
          viewBox="0 0 280 220"
          fill="none"
          className="mx-auto w-full max-w-[260px]"
        >
          <desc>
            Top-down view: outer saucer, cup rim, and liquid surface are all
            concentric full circles. The handle extends straight out to the right.
          </desc>
          {/* Saucer circle */}
          <circle
            cx="132"
            cy="112"
            r="84"
            fill="#FFF3DB"
            stroke="#222849"
            strokeWidth="3.5"
            strokeDasharray="6 5"
          />
          {/* Handle top view */}
          <rect
            x="176"
            y="101"
            width="36"
            height="22"
            rx="11"
            fill="#899DEC"
            stroke="#222849"
            strokeWidth="3.5"
          />
          {/* Cup rim full circle */}
          <circle
            cx="132"
            cy="112"
            r="52"
            fill="#899DEC"
            stroke="#222849"
            strokeWidth="4"
          />
          {/* Inner tea circle */}
          <circle
            cx="132"
            cy="112"
            r="41"
            fill="#FFB266"
            stroke="#222849"
            strokeWidth="3"
          />
          {/* Simple guide crosshair */}
          <line x1="132" y1="60" x2="132" y2="164" stroke="#222849" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" />
          <line x1="80" y1="112" x2="184" y2="112" stroke="#222849" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            1. From Directly Above
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Every rim is a true circle. You cannot see the cup height or the
            rounded curve of the sides.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Cup viewed near eye level showing a narrow oval rim, curved cup walls, side C-shaped handle, and shallow saucer oval"
          viewBox="0 0 280 220"
          fill="none"
          className="mx-auto w-full max-w-[260px]"
        >
          <desc>
            Eye-level view: the circular rim squashes into a thin horizontal
            oval, the bottom curve mirrors that oval, and the handle sits out
            to the right as a C-shaped loop.
          </desc>
          {/* Saucer ellipse */}
          <ellipse
            cx="132"
            cy="168"
            rx="84"
            ry="20"
            fill="#FFF3DB"
            stroke="#222849"
            strokeWidth="3.5"
            strokeDasharray="6 5"
          />
          {/* Handle side C-loop */}
          <path
            d="M178 96 C214 94 214 140 172 142"
            stroke="#222849"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M178 96 C214 94 214 140 172 142"
            stroke="#899DEC"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Cup body */}
          <path
            d="M78 80 L78 134 C78 156 102 168 132 168 C162 168 186 156 186 134 L186 80 Z"
            fill="#899DEC"
            stroke="#222849"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* Flattened rim oval */}
          <ellipse
            cx="132"
            cy="80"
            rx="54"
            ry="15"
            fill="#FFFFFF"
            stroke="#222849"
            strokeWidth="4"
          />
          {/* Tea surface inside */}
          <ellipse
            cx="132"
            cy="84"
            rx="46"
            ry="10"
            fill="#FFB266"
            stroke="#222849"
            strokeWidth="2.5"
          />
          {/* Dashed ellipse midline guide */}
          <line x1="78" y1="80" x2="186" y2="80" stroke="#14645D" strokeWidth="1.75" strokeDasharray="4 4" opacity="0.6" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            2. Near Eye Level
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            The circle squashes into a narrow horizontal oval. Curve the bottom
            edge just as gently so the cup sits flat.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

/**
 * Side-by-side detail lesson: a flat single-layer key silhouette compared
 * against a multi-part camera built from stacked boxes, ellipses, and highlights.
 */
export function SilhouetteVsDetailComparison({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2",
        className,
      )}
    >
      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-yellow/25 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Simple flat brass key silhouette built from one circle head, one bar shaft, and two small rectangular teeth"
          viewBox="0 0 280 200"
          fill="none"
          className="mx-auto w-full max-w-[260px]"
        >
          <desc>
            Low-detail silhouette: one flat outer shape with zero overlapping
            planes reads immediately even at tiny thumbnail size.
          </desc>
          <g transform="translate(140 102) rotate(-24)">
            <rect
              x="-18"
              y="-9"
              width="112"
              height="18"
              rx="6"
              fill="#FFCB59"
              stroke="#222849"
              strokeWidth="4"
            />
            <rect
              x="54"
              y="9"
              width="12"
              height="24"
              rx="3"
              fill="#FFCB59"
              stroke="#222849"
              strokeWidth="4"
            />
            <rect
              x="74"
              y="9"
              width="12"
              height="17"
              rx="3"
              fill="#FFCB59"
              stroke="#222849"
              strokeWidth="4"
            />
            <circle
              cx="-52"
              cy="0"
              r="36"
              fill="#FFCB59"
              stroke="#222849"
              strokeWidth="4"
            />
            <circle
              cx="-58"
              cy="0"
              r="11"
              fill="#FFFFFF"
              stroke="#222849"
              strokeWidth="3.5"
            />
          </g>
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Simple Silhouette: Key
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            One circle, one rectangle, and two teeth. Clear outer edges carry
            the whole shape with no depth layering required.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-lavender/40 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Layered retro camera built from a rounded rectangle body, top prism bump, shutter button, flash window, and concentric circular lens rings"
          viewBox="0 0 280 200"
          fill="none"
          className="mx-auto w-full max-w-[260px]"
        >
          <desc>
            Detailed layered object: a rounded box body anchors a top prism,
            shutter button, strap lugs, flash window, and four nested lens
            circles with a tilted reflection gleam.
          </desc>
          {/* Shutter button */}
          <rect
            x="64"
            y="48"
            width="24"
            height="12"
            rx="4"
            fill="#FF786A"
            stroke="#222849"
            strokeWidth="3.5"
          />
          {/* Top prism bump */}
          <path
            d="M104 60 L114 40 L166 40 L176 60 Z"
            fill="#FFF3DB"
            stroke="#222849"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* Main camera body */}
          <rect
            x="44"
            y="60"
            width="192"
            height="108"
            rx="18"
            fill="#FFF3DB"
            stroke="#222849"
            strokeWidth="4"
          />
          {/* Center accent stripe */}
          <rect
            x="46"
            y="84"
            width="188"
            height="58"
            fill="#A8E6CF"
            opacity="0.7"
          />
          <line x1="46" y1="84" x2="234" y2="84" stroke="#222849" strokeWidth="2.5" />
          <line x1="46" y1="142" x2="234" y2="142" stroke="#222849" strokeWidth="2.5" />
          {/* Flash window */}
          <rect
            x="184"
            y="70"
            width="34"
            height="18"
            rx="5"
            fill="#FFCB59"
            stroke="#222849"
            strokeWidth="3"
          />
          {/* Concentric lens rings */}
          <circle cx="140" cy="114" r="42" fill="#FFFFFF" stroke="#222849" strokeWidth="4" />
          <circle cx="140" cy="114" r="31" fill="#899DEC" stroke="#222849" strokeWidth="3.5" />
          <circle cx="140" cy="114" r="17" fill="#222849" />
          {/* Highlight gleam */}
          <circle cx="133" cy="106" r="5" fill="#FFFFFF" />
          <circle cx="149" cy="122" r="2.5" fill="#FFFFFF" opacity="0.8" />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Detailed Layers: Camera
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Start with the big rounded box first. Only add the top bump, band,
            flash, and stacked lens rings after the main corners sit evenly.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}
