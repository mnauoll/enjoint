import { createElement } from "react";
import { getStampIcon } from "../../data/stampIcons";

export default function StampIcon({
  iconId,
  color,
  size = 32,
  strokeWidth = 1.7,
  className = "",
  title,
}) {
  const icon = getStampIcon(iconId);

  return (
    <svg
      aria-hidden={title ? undefined : "true"}
      aria-label={title || undefined}
      className={className}
      fill="none"
      height={size}
      role={title ? "img" : undefined}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
      style={color ? { color } : undefined}
      viewBox="0 0 24 24"
      width={size}
    >
      {icon.elements.map((element, index) =>
        createElement(element.tag, {
          ...element.attrs,
          key: `${icon.id}-${index}`,
        }),
      )}
    </svg>
  );
}
