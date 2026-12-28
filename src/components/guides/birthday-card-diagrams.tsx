import { cn } from "@/lib/cn";

/**
 * Reusable single tiny striped birthday candle SVG element (upright by default;
 * rotate via `<g transform>` to march cleanly around all four card borders).
 */
function BorderCandle({
  x,
  y,
  fill,
  rotate = 0,
}: {
  x: number;
  y: number;
  fill: string;
  rotate?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      {/* Teardrop flame */}
      <path
        d="M 0 -22 C -4.5 -16 -4.5 -10 0 -10 C 4.5 -10 4.5 -16 0 -22 Z"
        fill="#FFCB59"
        stroke="#222849"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* Wick */}
      <line x1="0" y1="-10" x2="0" y2="-6" stroke="#222849" strokeWidth="1.8" strokeLinecap="round" />
      {/* Body */}
      <rect x="-5" y="-6" width="10" height="22" rx="3" fill={fill} stroke="#222849" strokeWidth="2" />
      {/* Two diagonal stripes */}
      <line x1="-4.5" y1="2" x2="4.5" y2="-2" stroke="#222849" strokeWidth="1.3" opacity="0.4" />
      <line x1="-4.5" y1="10" x2="4.5" y2="6" stroke="#222849" strokeWidth="1.3" opacity="0.4" />
    </g>
  );
}

/**
 * Tiny four-point sparkle dot for filling gaps cleanly between border candles.
 */
function TinySparkle({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M 0 -7 C 0.8 -2 2 -0.8 7 0 C 2 0.8 0.8 2 0 7 C -0.8 2 -2 0.8 -7 0 C -2 -0.8 -0.8 -2 0 -7 Z"
      fill="#FFCB59"
      stroke="#222849"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  );
}

/**
 * Front cover of a folded birthday card framed by a four-sided candle border
 * surrounding generous blank writing space.
 */
export function BirthdayCardFrontSvg({ className }: { className?: string }) {
  const palette = ["#FFAD95", "#A8E6CF", "#899DEC", "#FFF3DB"] as const;
  return (
    <svg
      role="img"
      aria-label="Front of a folded birthday card with a four-sided border of striped candles in coral, mint, periwinkle, and cream around a wide blank center rectangle left open for a greeting"
      viewBox="0 0 280 340"
      fill="none"
      className={cn("mx-auto w-full max-w-[260px]", className)}
    >
      <desc>
        Short striped candles march along all four margins with flames pointing
        inward slightly spaced from a roomy open center box for lettering.
      </desc>
      {/* Card paper silhouette */}
      <rect x="10" y="10" width="260" height="320" rx="14" fill="#FFFEFA" stroke="#222849" strokeWidth="3.2" />
      {/* Light dashed pencil margin showing the writing boundary */}
      <rect x="54" y="66" width="172" height="208" rx="10" fill="#FFFDF5" stroke="#14645D" strokeWidth="1.8" strokeDasharray="5 5" opacity="0.65" />

      {/* Top border candles (flames up) */}
      <BorderCandle x={72} y={42} fill={palette[0]} />
      <BorderCandle x={117} y={42} fill={palette[1]} />
      <BorderCandle x={163} y={42} fill={palette[2]} />
      <BorderCandle x={208} y={42} fill={palette[3]} />

      {/* Bottom border candles */}
      <BorderCandle x={72} y={302} fill={palette[2]} />
      <BorderCandle x={117} y={302} fill={palette[3]} />
      <BorderCandle x={163} y={302} fill={palette[0]} />
      <BorderCandle x={208} y={302} fill={palette[1]} />

      {/* Left border candles pointing left */}
      <BorderCandle x={34} y={98} fill={palette[1]} rotate={-90} />
      <BorderCandle x={34} y={170} fill={palette[3]} rotate={-90} />
      <BorderCandle x={34} y={242} fill={palette[0]} rotate={-90} />

      {/* Right border candles pointing right */}
      <BorderCandle x={246} y={98} fill={palette[3]} rotate={90} />
      <BorderCandle x={246} y={170} fill={palette[2]} rotate={90} />
      <BorderCandle x={246} y={242} fill={palette[1]} rotate={90} />

      {/* Corner sparkles */}
      <TinySparkle x={36} y={38} scale={0.9} />
      <TinySparkle x={244} y={38} scale={0.9} />
      <TinySparkle x={36} y={302} scale={0.9} />
      <TinySparkle x={244} y={302} scale={0.9} />

      {/* Quiet guide lines in open center space */}
      <text x="140" y="158" textAnchor="middle" fill="#6E788E" fontSize="13" fontWeight="700">
        OPEN SPACE
      </text>
      <text x="140" y="177" textAnchor="middle" fill="#6E788E" fontSize="11" fontWeight="600">
        for greeting or name
      </text>
    </svg>
  );
}

/**
 * Inside spread of the same folded birthday card: quiet left flap with one
 * small corner candle, open right message page with faint pencil lines and
 * three tiny candles tucked under the signature.
 */
export function BirthdayCardInsideSvg({ className }: { className?: string }) {
  return (
    <svg
      role="img"
      aria-label="Inside spread of a folded birthday card showing a mostly blank left flap with one small corner candle and a roomy right page with four faint writing lines and three tiny candles below the signature line"
      viewBox="0 0 380 280"
      fill="none"
      className={cn("mx-auto w-full max-w-[380px]", className)}
    >
      <desc>
        Open inside view: the center fold separates a quiet left page (one tiny
        candle in the lower corner) from a spacious right message page with
        four light writing guides and three short candles underneath.
      </desc>
      {/* Card base */}
      <rect x="8" y="10" width="364" height="260" rx="14" fill="#FFFEFA" stroke="#222849" strokeWidth="3.2" />
      {/* Center fold crease */}
      <line x1="190" y1="14" x2="190" y2="266" stroke="#222849" strokeWidth="1.8" strokeDasharray="5 5" opacity="0.35" />

      {/* Left inside flap: generous blank cream + one tiny corner candle */}
      <TinySparkle x={52} y={200} scale={0.75} />
      <BorderCandle x={76} y={224} fill="#A8E6CF" />
      <TinySparkle x={102} y={206} scale={0.65} />

      {/* Right inside page: roomy writing space with 4 light pencil guide lines */}
      <line x1="216" y1="68" x2="346" y2="68" stroke="#14645D" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" />
      <line x1="216" y1="98" x2="346" y2="98" stroke="#14645D" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" />
      <line x1="216" y1="128" x2="346" y2="128" stroke="#14645D" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" />
      <line x1="216" y1="158" x2="316" y2="158" stroke="#14645D" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.45" />

      {/* Subtle label inside writing guide zone */}
      <text x="281" y="50" textAnchor="middle" fill="#6E788E" fontSize="11" fontWeight="700">
        NOTE &amp; SIGNATURE
      </text>

      {/* Three tiny tucked candles below the signature line */}
      <BorderCandle x={256} y={224} fill="#FFAD95" />
      <BorderCandle x={281} y={220} fill="#FFCB59" />
      <BorderCandle x={306} y={224} fill="#899DEC" />
    </svg>
  );
}

/**
 * Hero display combining front cover and open inside spread cleanly side by side.
 */
export function BirthdayCardShowcase({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,290px)_minmax(0,1fr)]", className)}>
      <figure className="flex flex-col items-center gap-3 rounded-card-lg border border-ink/10 bg-surface p-5 text-center shadow-card">
        <BirthdayCardFrontSvg />
        <figcaption className="flex flex-col gap-0.5">
          <span className="font-display text-sm font-extrabold text-ink">
            Front Cover · Candle Border
          </span>
          <span className="text-xs leading-5 text-ink-secondary">
            Four-sided striped candles around a roomy center box.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col items-center justify-center gap-3 rounded-card-lg border border-ink/10 bg-surface p-5 text-center shadow-card">
        <BirthdayCardInsideSvg />
        <figcaption className="flex max-w-[44ch] flex-col gap-0.5">
          <span className="font-display text-sm font-extrabold text-ink">
            Inside Spread · Writing Space + Corner Echo
          </span>
          <span className="text-xs leading-5 text-ink-secondary">
            One small candle on the left flap and three tiny candles below the
            note guides keep the message easy to read.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

/**
 * Common mistake comparison: oversized candles crowding the message space
 * versus slim outer-margin candles leaving a roomy open center.
 */
export function CandleBorderMistake({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      <figure className="flex flex-col gap-3 rounded-card-lg border border-coral/60 bg-coral/15 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Mistake: oversized candles fill the whole card front leaving barely a tiny narrow strip for writing"
          viewBox="0 0 240 160"
          fill="none"
          className="mx-auto w-full max-w-[220px]"
        >
          <desc>Huge chunky candles encroach into the center so handwriting has nowhere comfortable to fit.</desc>
          <rect x="20" y="10" width="200" height="140" rx="10" fill="#FFFEFA" stroke="#222849" strokeWidth="2.8" />
          {/* Oversized candles crowding inward */}
          <rect x="34" y="28" width="24" height="54" rx="5" fill="#FFAD95" stroke="#222849" strokeWidth="2.4" />
          <rect x="66" y="22" width="24" height="60" rx="5" fill="#FFCB59" stroke="#222849" strokeWidth="2.4" />
          <rect x="150" y="24" width="24" height="58" rx="5" fill="#899DEC" stroke="#222849" strokeWidth="2.4" />
          <rect x="182" y="30" width="24" height="52" rx="5" fill="#A8E6CF" stroke="#222849" strokeWidth="2.4" />
          <rect x="96" y="88" width="48" height="48" rx="5" fill="#FFAD95" stroke="#222849" strokeWidth="2.4" />
          <text x="120" y="64" textAnchor="middle" fill="#C43B2B" fontSize="11" fontWeight="800">
            cramped
          </text>
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Mistake: Oversized Candles
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Drawing thick candles straight into the middle squeezes your
            greeting into an awkward gap.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col gap-3 rounded-card-lg border border-teal/40 bg-mint/25 p-5 shadow-subtle">
        <svg
          role="img"
          aria-label="Fix: narrow candle border tucked along the outer edges leaving a wide clean rectangular space inside for lettering"
          viewBox="0 0 240 160"
          fill="none"
          className="mx-auto w-full max-w-[220px]"
        >
          <desc>Keep candles slim and near the edges so the dashed writing area takes up most of the card front.</desc>
          <rect x="20" y="10" width="200" height="140" rx="10" fill="#FFFEFA" stroke="#222849" strokeWidth="2.8" />
          <rect x="46" y="42" width="148" height="76" rx="8" fill="#FFFDF5" stroke="#14645D" strokeWidth="1.8" strokeDasharray="5 4" />
          <BorderCandle x={62} y={29} fill="#FFAD95" />
          <BorderCandle x={120} y={29} fill="#A8E6CF" />
          <BorderCandle x={178} y={29} fill="#899DEC" />
          <BorderCandle x={62} y={133} fill="#899DEC" />
          <BorderCandle x={120} y={133} fill="#FFF3DB" />
          <BorderCandle x={178} y={133} fill="#FFAD95" />
          <text x="120" y="84" textAnchor="middle" fill="#14645D" fontSize="12" fontWeight="800">
            roomy note area
          </text>
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Fix: Slim Border, Open Middle
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Lightly box off the middle writing zone first, then keep every
            candle outside that dashed frame.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

/**
 * Friend variation: same candle-border card with two side candles swapped for
 * small personal doodles (a tiny teacup and a five-point star) in the friend's
 * favorite two colors.
 */
export function FriendCardVariation({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>
      <figure className="flex flex-col items-center gap-3 rounded-card-lg border border-border bg-surface p-5 text-center shadow-subtle">
        <svg
          role="img"
          aria-label="Original candle border card front with alternating four-color striped candles around the blank writing box"
          viewBox="0 0 240 190"
          fill="none"
          className="mx-auto w-full max-w-[220px]"
        >
          <desc>Base version using striped candles in four balanced colors along top, bottom, and sides.</desc>
          <rect x="16" y="10" width="208" height="170" rx="12" fill="#FFFEFA" stroke="#222849" strokeWidth="2.8" />
          <rect x="52" y="48" width="136" height="94" rx="8" fill="#FFFDF5" stroke="#14645D" strokeWidth="1.6" strokeDasharray="4 4" opacity="0.6" />
          <BorderCandle x={72} y={32} fill="#FFAD95" />
          <BorderCandle x={120} y={32} fill="#A8E6CF" />
          <BorderCandle x={168} y={32} fill="#899DEC" />
          <BorderCandle x={72} y={162} fill="#899DEC" />
          <BorderCandle x={120} y={162} fill="#FFF3DB" />
          <BorderCandle x={168} y={162} fill="#FFAD95" />
          <BorderCandle x={34} y={95} fill="#A8E6CF" rotate={-90} />
          <BorderCandle x={206} y={95} fill="#FFF3DB" rotate={90} />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Original: All-Candle Border
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Clean striped candles in coral, mint, periwinkle, and cream.
          </span>
        </figcaption>
      </figure>

      <figure className="flex flex-col items-center gap-3 rounded-card-lg border border-teal/40 bg-yellow/15 p-5 text-center shadow-subtle">
        <svg
          role="img"
          aria-label="Friend variation card front colored only in mint and warm yellow with the left candle swapped for a tiny teacup and the right candle swapped for a five-point star"
          viewBox="0 0 240 190"
          fill="none"
          className="mx-auto w-full max-w-[220px]"
        >
          <desc>Same card layout personalized with just two colors (mint and warm yellow) plus a small teacup on the left and a star on the right.</desc>
          <rect x="16" y="10" width="208" height="170" rx="12" fill="#FFFEFA" stroke="#222849" strokeWidth="2.8" />
          <rect x="52" y="48" width="136" height="94" rx="8" fill="#FFFDF5" stroke="#14645D" strokeWidth="1.6" strokeDasharray="4 4" opacity="0.6" />
          {/* Two-color palette: mint & warm yellow */}
          <BorderCandle x={72} y={32} fill="#A8E6CF" />
          <BorderCandle x={120} y={32} fill="#FFCB59" />
          <BorderCandle x={168} y={32} fill="#A8E6CF" />
          <BorderCandle x={72} y={162} fill="#FFCB59" />
          <BorderCandle x={120} y={162} fill="#A8E6CF" />
          <BorderCandle x={168} y={162} fill="#FFCB59" />
          {/* Left swap: tiny teacup */}
          <g transform="translate(34 95)">
            <path d="M 8 -5 C 14 -6 14 5 7 5" stroke="#222849" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <path d="M -9 -6 C -9 4 -5 8 0 8 C 5 8 9 4 9 -6 Z" fill="#A8E6CF" stroke="#222849" strokeWidth="2.2" strokeLinejoin="round" />
            <ellipse cx="0" cy="-6" rx="9" ry="3" fill="#FFF3DB" stroke="#222849" strokeWidth="1.8" />
          </g>
          {/* Right swap: five-point star */}
          <polygon
            transform="translate(206 95)"
            points="0,-12 3.5,-4 12,-3.5 5.5,2.5 7.5,11 0,6.5 -7.5,11 -5.5,2.5 -12,-3.5 -3.5,-4"
            fill="#FFCB59"
            stroke="#222849"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
        <figcaption className="flex flex-col gap-1">
          <span className="font-display text-base font-extrabold text-ink">
            Friend Variation: Two-Color + Hobby Swap
          </span>
          <span className="text-sm leading-5 text-ink-secondary">
            Pick your friend&apos;s two favorite colors and trade the left and
            right candles for tiny favorite icons (here, a teacup and a star).
          </span>
        </figcaption>
      </figure>
    </div>
  );
}