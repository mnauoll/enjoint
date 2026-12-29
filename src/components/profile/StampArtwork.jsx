import {
  DEFAULT_STAMP_DESIGN,
  buildScallopCirclePath,
  normalizeStampBorderStyle,
  normalizeStampShape,
} from "../../data/stampStore";
import StampIcon from "./StampIcon";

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
    borderStyle: normalizeStampBorderStyle(
      design?.borderStyle,
      DEFAULT_STAMP_DESIGN.borderStyle,
    ),
    shape: normalizeStampShape(design?.shape, DEFAULT_STAMP_DESIGN.shape),
  };
  const isDashed = resolved.borderStyle === "dashed";
  const isPlainCircle = resolved.shape === "circle" || variant === "preview";

  const iconSize = Math.round(size * (isPlainCircle ? 0.4 : 0.38));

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
        {isPlainCircle ? (
          <circle
            cx="50"
            cy="50"
            fill={resolved.bgColor}
            r="46.5"
            stroke={resolved.borderColor}
            strokeDasharray={isDashed ? "3 3.64" : undefined}
            strokeLinecap={isDashed ? "round" : undefined}
            strokeWidth="2.4"
          />
        ) : (
          <>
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
              strokeDasharray={isDashed ? "2.8 3.2" : undefined}
              strokeLinecap={isDashed ? "round" : undefined}
              strokeWidth="1.8"
            />
          </>
        )}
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
