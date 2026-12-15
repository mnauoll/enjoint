import { getInterestById } from "../data/interests";

export function InterestIcon({
  id,
  width = 18,
  height = 16,
  className = "",
  ...props
}) {
  const interest = getInterestById(id);
  if (!interest?.icon) return null;

  const { viewBox, elements } = interest.icon;

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      focusable="false"
      height={height}
      viewBox={viewBox}
      width={width}
      {...props}
    >
      {elements.map(({ tag: Tag, ...attrs }, index) => (
        <Tag key={index} {...attrs} />
      ))}
    </svg>
  );
}

export default InterestIcon;
