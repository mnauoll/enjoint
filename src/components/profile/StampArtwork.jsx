import { DEFAULT_STAMP_DESIGN } from "../../data/stampStore";
import StampIcon from "./StampIcon";

function buildScallopCirclePath(cx, cy, outerR, innerR, lobes = 32) {
  const step = (Math.PI * 2) / lobes;
  const points = [];
  for (let i = 0; i < lobes; i += 1) {
    const startAngle = i * step;
    const midAngle = startAngle + step / 2;
    const endAngle = startAngle + step;

    const x1 = cx + Math.cos(startAngle) * innerR;
    const y1 = cy + Math.sin(startAngle) * innerR;
    const cx1 = cx + Math.cos(midAngle) * outerR;
    const cy1 = cy + Math.sin(midAngle) * outerR;
    const x2 = cx + Math.cos(endAngle) * innerR;
    const y2 = cy + Math.sin(endAngle) * innerR;

    if (i === 0) {
      points.push(`M ${x1.toFixed(2)} ${y1.toFixed(2)}`);
    }
    points.push(`Q ${cx1.toFixed(2)} ${cy1.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`);
  }
  points.push("Z");
  return points.join(" ");
}

const SCALLOP_PATH = buildScallopCirclePath(50, 50, 49.4, 46.2, 34);

export default function StampArtwork({
  design,
  size = 76,
  variant = "postage",
  className = "",
}) {
  const resolved = {
    iconId: design?.iconId || DEFAULT_STAMP_DESIGN.iconId,
    bgColor: design?.bgColor || DEFAULT_STAMP_DESIGN.bgColor,
    iconColor: design?.iconColor || DEFAULT_STAMP_DESIGN.iconColor,
    borderColor: design?.borderColor || DEFAULT_STAMP_DESIGN.borderColor,
  };

  if (variant === "preview") {
    const iconSize = Math.round(size * 0.42);
    return (
      <div
        className={`relative inline-flex shrink-0 items-center justify-center rounded-full shadow-[0_6px_18px_rgba(0,0,0,0.06)] transition-colors ${className}`}
        style={{
          width: size,
          height: size,
          backgroundColor: resolved.bgColor,
          border: `3px solid ${resolved.borderColor}`,
        }}
      >
        <StampIcon
          color={resolved.iconColor}
          iconId={resolved.iconId}
          size={iconSize}
          strokeWidth={1.75}
        />
      </div>
    );
  }

  const iconSize = Math.round(size * 0.38);

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible"
        viewBox="0 0 100 100"
      >
        <path
          d={SCALLOP_PATH}
          fill={resolved.bgColor}
          stroke={resolved.borderColor}
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <circle
          cx="50"
          cy="50"
          fill="none"
          r="43"
          stroke={resolved.borderColor}
          strokeDasharray="2.8 3.2"
          strokeLinecap="round"
          strokeWidth="1.8"
        />
      </svg>
      <StampIcon
        className="relative z-10"
        color={resolved.iconColor}
        iconId={resolved.iconId}
        size={iconSize}
        strokeWidth={1.8}
      />
    </div>
  );
}
