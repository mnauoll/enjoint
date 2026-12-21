const p = (d, attrs = {}) => ({ tag: "path", attrs: { d, ...attrs } });
const c = (cx, cy, r, attrs = {}) => ({ tag: "circle", attrs: { cx, cy, r, ...attrs } });
const e = (cx, cy, rx, ry, attrs = {}) => ({
  tag: "ellipse",
  attrs: { cx, cy, rx, ry, ...attrs },
});
const rect = (x, y, width, height, attrs = {}) => ({
  tag: "rect",
  attrs: { x, y, width, height, ...attrs },
});
const l = (x1, y1, x2, y2, attrs = {}) => ({
  tag: "line",
  attrs: { x1, y1, x2, y2, ...attrs },
});
const filled = { fill: "currentColor", stroke: "none" };

export const DEFAULT_STAMP_ICON_ID = "icon-park-outline-coconut-tree";

/**
 * Stamp icons catalog starting with all 56 icons from Figma page `80:2849` in exact Figma grid order,
 * followed by additional community and event-themed icons.
 * Every icon uses `viewBox="0 0 24 24"` and inherits `currentColor`.
 */
export const STAMP_ICONS = [
  // Row 1 (1..11)
  {
    id: "icon-park-outline-peach",
    label: "Peach",
    elements: [
      p("M12 7.5C9 5.5 4.5 7 4.5 11.8C4.5 16.4 8.5 19.8 12 21C15.5 19.8 19.5 16.4 19.5 11.8C19.5 7 15 5.5 12 7.5Z"),
      p("M12 7.5C12.2 5.2 13.8 3.6 16.5 3.5C16.2 5.6 14.5 7.2 12 7.5Z"),
      p("M12 7.5C11.4 9.2 11.4 11 12 12.5"),
    ],
  },
  {
    id: "fluent-animal-turtle-24-regular",
    label: "Animal Turtle",
    elements: [
      p("M5 14.5C5 10.4 8 7.5 12 7.5C16 7.5 19 10.4 19 14.5H5Z"),
      p("M18.6 12.8H20.2C21.2 12.8 22 13.6 22 14.5C22 15.4 21.2 16 20 16H17.5"),
      p("M5 14.5L3 15.5"),
      p("M7.5 14.5V17.5"),
      p("M16.5 14.5V17.5"),
      p("M9.5 8.2L11 11.2H13L14.5 8.2"),
      p("M11 11.2L9 14.5"),
      p("M13 11.2L15 14.5"),
    ],
  },
  {
    id: "iconoven-flower",
    label: "Flower",
    elements: [
      c(12, 8.5, 2),
      p("M12 6.5C10.8 4.2 13.2 4.2 12 6.5Z"),
      c(12, 5.1, 1.7),
      c(15.2, 7.5, 1.7),
      c(14, 11.2, 1.7),
      c(10, 11.2, 1.7),
      c(8.8, 7.5, 1.7),
      l(12, 12.8, 12, 20.5),
      p("M12 17.5C9.5 17.5 8 16 8 14.5C10 14.5 11.5 15.8 12 17.5Z"),
      p("M12 16.5C14.5 16.5 16 15 16 13.5C14 13.5 12.5 14.8 12 16.5Z"),
    ],
  },
  {
    id: "icon-park-outline-pear",
    label: "Pear",
    elements: [
      p("M12 6.5C10 6.5 9.2 8.2 8.7 10.2C8.2 12 6.5 13.3 6.5 15.8C6.5 18.8 8.9 21 12 21C15.1 21 17.5 18.8 17.5 15.8C17.5 13.3 15.8 12 15.3 10.2C14.8 8.2 14 6.5 12 6.5Z"),
      p("M12 6.5V3.5"),
      p("M12 4.5C13.6 3.2 15.5 3.4 16 4.6C14.8 5.4 13.3 5.5 12 4.5Z"),
      c(10.8, 15.8, 0.8, filled),
      c(13.2, 15.8, 0.8, filled),
    ],
  },
  {
    id: "fluent-animal-rabbit-24-regular",
    label: "Animal Rabbit",
    elements: [
      p("M14.5 9.5C14.5 6.5 13.2 3.8 11.8 4C10.6 4.2 10.8 7 12.2 9.5"),
      p("M15.8 9.2C16.8 6.5 16.4 4.2 15.2 4.2C14.1 4.2 13.6 6.5 14 9"),
      p("M11.5 10.2C8.2 10.5 6 12.8 6 15.5C6 17.5 7.5 18.8 9.5 18.8H16.5C18.2 18.8 19.5 17.6 19.5 16C19.5 14.5 18.6 13.6 18.2 12.6C18.6 11.2 17.5 9.6 15.6 9.5C14.2 9.4 12.8 10 11.5 10.2Z"),
      c(5.2, 15.8, 1.4),
      c(16.4, 11.6, 0.7, filled),
    ],
  },
  {
    id: "coolicons-sun-duotone-sharp",
    label: "Sun Duotone Sharp",
    elements: [
      c(12, 12, 4.2),
      l(12, 3, 12, 5.4),
      l(12, 18.6, 12, 21),
      l(3, 12, 5.4, 12),
      l(18.6, 12, 21, 12),
      l(5.6, 5.6, 7.3, 7.3),
      l(16.7, 16.7, 18.4, 18.4),
      l(18.4, 5.6, 16.7, 7.3),
      l(7.3, 16.7, 5.6, 18.4),
    ],
  },
  {
    id: "icon-park-outline-sunshade",
    label: "Sunshade",
    elements: [
      p("M4.5 12.2C6 7.5 10.5 5 15.2 6.5C18.5 7.5 20.5 10.2 20.6 13.5L4.5 12.2Z"),
      l(13.2, 5.9, 13.8, 4),
      l(12.2, 12.8, 9.8, 20),
      p("M4 20H20"),
      p("M12.5 6.2C10.5 8 9.8 10.2 9.5 12.6"),
      p("M14.2 6.4C15.5 8.5 15.8 10.6 15.6 13.1"),
    ],
  },
  {
    id: "icon-park-outline-planet",
    label: "Planet",
    elements: [
      c(12, 12, 5.5),
      p("M4.2 15.6C2.6 14.5 3.6 11.6 7.4 9.5C11.2 7.4 15.7 6.8 18.8 7.8C21.4 8.7 20.8 11.7 16.8 14C12.8 16.2 7.2 17.2 4.2 15.6Z"),
    ],
  },
  {
    id: "iconaut-ai-agent",
    label: "AI Agent",
    elements: [
      rect(4.5, 9, 12, 9.5, { rx: 2.8 }),
      l(10.5, 6.2, 10.5, 9),
      c(10.5, 5.2, 1),
      c(8.5, 13.5, 1, filled),
      c(12.5, 13.5, 1, filled),
      p("M18 3.5L18.8 5.7L21 6.5L18.8 7.3L18 9.5L17.2 7.3L15 6.5L17.2 5.7L18 3.5Z"),
    ],
  },
  {
    id: "andrsrxn-game-controller",
    label: "Game Controller",
    elements: [
      p("M6.8 7.5H17.2C19.5 7.5 21 9.5 21.4 13.5C21.7 16.3 20 18 18.2 17.5L15.6 15.5H8.4L5.8 17.5C4 18 2.3 16.3 2.6 13.5C3 9.5 4.5 7.5 6.8 7.5Z"),
      l(7.5, 10.2, 7.5, 13.2),
      l(6, 11.7, 9, 11.7),
      c(15.5, 10.8, 0.85, filled),
      c(17.4, 12.4, 0.85, filled),
    ],
  },
  {
    id: "iconaut-camera",
    label: "Camera",
    elements: [
      p("M4 8.5C4 7.4 4.9 6.5 6 6.5H8.2L9.5 4.5H14.5L15.8 6.5H18C19.1 6.5 20 7.4 20 8.5V17.5C20 18.6 19.1 19.5 18 19.5H6C4.9 19.5 4 18.6 4 17.5V8.5Z"),
      c(12, 13, 3.2),
      c(16.8, 9.4, 0.7, filled),
    ],
  },

  // Row 2 (12..22)
  {
    id: "icon-park-outline-sunset",
    label: "Sunset",
    elements: [
      p("M4 17.5L9.5 9.5L13.5 14.5L16.2 11.5L20 17.5H4Z"),
      c(17.5, 6.5, 1.8),
      l(4, 20, 20, 20),
    ],
  },
  {
    id: "icon-park-outline-smiling-face",
    label: "Smiling Face",
    elements: [
      c(12, 12, 8.5),
      c(9.2, 10.2, 0.9, filled),
      c(14.8, 10.2, 0.9, filled),
      p("M8.5 14.2C9.5 15.8 10.7 16.5 12 16.5C13.3 16.5 14.5 15.8 15.5 14.2"),
    ],
  },
  {
    id: "iconaut-eye",
    label: "Eye",
    elements: [
      p("M2.8 12C4.8 8.2 8.2 6.5 12 6.5C15.8 6.5 19.2 8.2 21.2 12C19.2 15.8 15.8 17.5 12 17.5C8.2 17.5 4.8 15.8 2.8 12Z"),
      c(12, 12, 3),
      c(12, 12, 1, filled),
    ],
  },
  {
    id: "icon-park-outline-blossom",
    label: "Blossom",
    elements: [
      c(12, 12, 2.2),
      p("M12 9.8C10 6.8 10.8 4 12 4C13.2 4 14 6.8 12 9.8Z"),
      p("M14.1 11.3C16.8 9.6 19.6 10.6 19.6 11.8C19.6 13 17 13.6 14.1 11.3Z"),
      p("M13.3 13.8C15.8 16.2 15.5 19.2 14.2 19.6C13 20 11.8 17.4 13.3 13.8Z"),
      p("M10.7 13.8C8.2 16.2 8.5 19.2 9.8 19.6C11 20 12.2 17.4 10.7 13.8Z"),
      p("M9.9 11.3C7.2 9.6 4.4 10.6 4.4 11.8C4.4 13 7 13.6 9.9 11.3Z"),
    ],
  },
  {
    id: "icon-park-outline-bone",
    label: "Bone",
    elements: [
      p("M16.8 7.2C17.8 6.2 19.4 6.2 20.2 7.2C20.9 8.1 20.6 9.5 19.5 10.2C20.4 11 20.3 12.5 19.3 13.3C18.4 14 17 13.8 16.3 12.8L11.2 17.9C12.2 18.6 12.4 20 11.6 20.9C10.8 21.8 9.3 21.7 8.5 20.8C7.8 21.7 6.3 21.8 5.5 20.9C4.7 20 4.8 18.6 5.8 17.8C4.8 17 4.9 15.5 5.9 14.7C6.8 14 8.2 14.2 8.9 15.2L14 10.1C13 9.4 12.8 8 13.6 7.1C14.4 6.2 15.9 6.3 16.8 7.2Z"),
    ],
  },
  {
    id: "iconaut-chess-queen",
    label: "Chess Queen",
    elements: [
      p("M5.5 18.5H18.5V20.5H5.5V18.5Z"),
      p("M7 18.5L5 9L9 12.5L12 7L15 12.5L19 9L17 18.5H7Z"),
      c(5, 7.5, 1),
      c(12, 5.2, 1),
      c(19, 7.5, 1),
    ],
  },
  {
    id: "icon-park-outline-toxins",
    label: "Toxins",
    elements: [
      p("M12 4.5C7.8 4.5 5 7.3 5 11.2C5 13.5 6.2 15.2 7.8 16.2V19C7.8 19.8 8.5 20.5 9.3 20.5H14.7C15.5 20.5 16.2 19.8 16.2 19V16.2C17.8 15.2 19 13.5 19 11.2C19 7.3 16.2 4.5 12 4.5Z"),
      c(9.3, 11.5, 1.4),
      c(14.7, 11.5, 1.4),
      l(10.5, 17.2, 10.5, 20.5),
      l(13.5, 17.2, 13.5, 20.5),
    ],
  },
  {
    id: "icon-park-outline-sunrise",
    label: "Sunrise",
    elements: [
      p("M7.2 15.5C7.2 12.8 9.3 10.7 12 10.7C14.7 10.7 16.8 12.8 16.8 15.5"),
      l(12, 5.5, 12, 8),
      l(6.3, 7.8, 8, 9.5),
      l(17.7, 7.8, 16, 9.5),
      l(3.5, 15.5, 20.5, 15.5),
      l(6, 18.5, 18, 18.5),
      l(9.2, 21, 14.8, 21),
    ],
  },
  {
    id: "icon-park-outline-carrot",
    label: "Carrot",
    elements: [
      p("M12 21C10.8 21 8.5 14.8 8.5 10.8C8.5 8.8 10 7.5 12 7.5C14 7.5 15.5 8.8 15.5 10.8C15.5 14.8 13.2 21 12 21Z"),
      p("M12 7.5V3.5"),
      p("M12 6.8L9.2 4.2"),
      p("M12 6.8L14.8 4.2"),
      l(9.5, 11.5, 12.2, 11.5),
      l(11.6, 14.8, 14.2, 14.8),
    ],
  },
  {
    id: "icon-park-outline-christmas-tree-one",
    label: "Christmas Tree",
    elements: [
      p("M12 3.5L7.5 10H10L6 15.5H9L5 20H19L15 15.5H18L14 10H16.5L12 3.5Z"),
      l(12, 20, 12, 22),
    ],
  },
  {
    id: "icon-park-outline-coconut-tree",
    label: "Coconut Tree",
    elements: [
      p("M12.2 8.2C11 11.8 10.5 15.2 11 19.5"),
      p("M12.2 8.2C9.5 6.4 6.8 6.8 5.5 9.2"),
      p("M12.2 8.2C9.8 5.2 7.5 4.2 5.8 5.2"),
      p("M12.2 8.2C13.8 5.4 16.5 4.8 18.6 6.4"),
      p("M12.2 8.2C15.5 7.4 18 8.8 18.8 11.2"),
      p("M12.2 8.2C13.8 10.2 14.5 12 14.2 13.8"),
      p("M5.5 19.8C7.8 18.6 10.5 18.4 13.2 19.2C15.4 19.8 17.2 19.6 18.8 18.8"),
    ],
  },

  // Row 3 (23..32)
  {
    id: "icon-park-outline-trace",
    label: "Trace",
    elements: [
      p("M18.8 12A6.8 6.8 0 1 1 12 5.2"),
      p("M15.4 12A3.4 3.4 0 1 1 12 8.6"),
      l(12, 12, 19.2, 4.8),
      p("M16.5 4.8H19.2V7.5"),
    ],
  },
  {
    id: "icon-park-outline-natural-mode",
    label: "Natural Mode",
    elements: [
      p("M8 9.5C8 6.8 9.8 4.8 12 4.2C14.2 4.8 16 6.8 16 9.5C16 12.2 14.2 14 12 14C9.8 14 8 12.2 8 9.5Z"),
      p("M12 4.2C10.8 6.2 10.8 8.5 12 10.5C13.2 8.5 13.2 6.2 12 4.2Z"),
      l(12, 14, 12, 20.5),
      p("M12 19.5C9 19.5 7 17.5 7 15C9.5 15 11.5 17 12 19.5Z"),
      p("M12 19.5C15 19.5 17 17.5 17 15C14.5 15 12.5 17 12 19.5Z"),
    ],
  },
  {
    id: "icon-park-outline-crown-three",
    label: "Crown",
    elements: [
      p("M5 17.5L4 9.5L9 13L12 7.5L15 13L20 9.5L19 17.5H5Z"),
      l(5.5, 20, 18.5, 20),
      c(4, 7.6, 0.9, filled),
      c(12, 5.5, 0.9, filled),
      c(20, 7.6, 0.9, filled),
    ],
  },
  {
    id: "icon-park-outline-high-heeled-shoes",
    label: "High Heeled Shoes",
    elements: [
      p("M4 18.5H13.5C14.5 18.5 15.2 17.6 15.6 16.5L18.5 9.5C19.2 7.8 17.8 6 16.2 6.8L12.2 12.8C11.2 14.3 9.2 15 7.2 15C5.2 15 4 16.5 4 18.5Z"),
      l(18.5, 9.5, 18.5, 18.5),
    ],
  },
  {
    id: "icon-park-outline-deer",
    label: "Deer",
    elements: [
      p("M8 11.5C8 9.8 9.8 8.8 12 8.8C14.2 8.8 16 9.8 16 11.5L14.8 18C14.5 19.4 13.4 20.2 12 20.2C10.6 20.2 9.5 19.4 9.2 18L8 11.5Z"),
      p("M8.2 11.5L5.2 10.5C5 12.2 6.2 13.5 8 13.5"),
      p("M15.8 11.5L18.8 10.5C19 12.2 17.8 13.5 16 13.5"),
      p("M9.8 8.8L7.5 4.5"),
      p("M8.6 6.6L6.2 6.2"),
      p("M14.2 8.8L16.5 4.5"),
      p("M15.4 6.6L17.8 6.2"),
      c(10.2, 13.2, 0.7, filled),
      c(13.8, 13.2, 0.7, filled),
      c(12, 17, 0.9, filled),
    ],
  },
  {
    id: "icon-park-outline-ghost",
    label: "Ghost",
    elements: [
      p("M5.5 19.5V11C5.5 7.4 8.4 4.5 12 4.5C15.6 4.5 18.5 7.4 18.5 11V19.5L16.2 17.6L14.1 19.5L12 17.6L9.9 19.5L7.8 17.6L5.5 19.5Z"),
      c(9.8, 11, 1, filled),
      c(14.2, 11, 1, filled),
    ],
  },
  {
    id: "icon-park-outline-umbrella",
    label: "Umbrella",
    elements: [
      p("M4 13.2C4 8.8 7.6 5.2 12 5.2C16.4 5.2 20 8.8 20 13.2H4Z"),
      l(12, 3.5, 12, 5.2),
      p("M12 13.2V18.2C12 19.5 13 20.5 14.2 20.5C15.4 20.5 16.2 19.6 16.2 18.5"),
    ],
  },
  {
    id: "icon-park-outline-flash-payment",
    label: "Flash Payment",
    elements: [
      p("M13.5 3.5L6.2 13.2H11.6L10.5 20.5L17.8 10.8H12.4L13.5 3.5Z"),
    ],
  },
  {
    id: "icon-park-solid-high-heeled-shoes",
    label: "Koala",
    elements: [
      c(6.2, 10.2, 2.7),
      c(17.8, 10.2, 2.7),
      c(12, 13.2, 6),
      e(12, 14.2, 1.4, 2, filled),
      c(9.5, 12.2, 0.85, filled),
      c(14.5, 12.2, 0.85, filled),
    ],
  },
  {
    id: "icon-park-outline-diamond",
    label: "Diamond",
    elements: [
      p("M6.5 5.5H17.5L21 10.2L12 20L3 10.2L6.5 5.5Z"),
      l(3, 10.2, 21, 10.2),
      p("M9 5.5L8 10.2L12 20L16 10.2L15 5.5"),
    ],
  },

  // Row 4 (33..43)
  {
    id: "fluent-animal-paw-print-16-filled",
    label: "Animal Paw Print",
    elements: [
      e(6.2, 10.2, 1.6, 2.2, filled),
      e(10, 7.2, 1.6, 2.3, filled),
      e(14, 7.2, 1.6, 2.3, filled),
      e(17.8, 10.2, 1.6, 2.2, filled),
      p(
        "M12 11.5C9.2 11.5 6.8 14.2 7.2 16.8C7.5 18.6 9.3 19.2 12 18.8C14.7 19.2 16.5 18.6 16.8 16.8C17.2 14.2 14.8 11.5 12 11.5Z",
        filled,
      ),
    ],
  },
  {
    id: "healthicons-animal-bat",
    label: "Animal Bat",
    elements: [
      p(
        "M2.5 11.5C4.5 9.2 7.2 9.5 9 11L10.2 8.5L11.4 10.2H12.6L13.8 8.5L15 11C16.8 9.5 19.5 9.2 21.5 11.5C19.5 12.5 18.8 14.2 18.2 15.8C16.8 14.6 15.2 14.6 14 15.6L12 17.5L10 15.6C8.8 14.6 7.2 14.6 5.8 15.8C5.2 14.2 4.5 12.5 2.5 11.5Z",
        filled,
      ),
    ],
  },
  {
    id: "famicons-flower-outline",
    label: "Flower Outline",
    elements: [
      c(12, 12, 2.5),
      c(12, 6.2, 2.3),
      c(17, 9.1, 2.3),
      c(17, 14.9, 2.3),
      c(12, 17.8, 2.3),
      c(7, 14.9, 2.3),
      c(7, 9.1, 2.3),
    ],
  },
  {
    id: "icon-park-outline-airplane",
    label: "Airplane",
    elements: [
      p("M12 3.5L13.8 10L20.5 12.5V14.5L13.8 13.5L13.5 18L16 19.8V21L12 19.8L8 21V19.8L10.5 18L10.2 13.5L3.5 14.5V12.5L10.2 10L12 3.5Z"),
    ],
  },
  {
    id: "eva-sun-fill",
    label: "Sun Fill",
    elements: [
      c(12, 12, 4.5, filled),
      l(12, 2.8, 12, 5.2),
      l(12, 18.8, 12, 21.2),
      l(2.8, 12, 5.2, 12),
      l(18.8, 12, 21.2, 12),
      l(5.5, 5.5, 7.2, 7.2),
      l(16.8, 16.8, 18.5, 18.5),
      l(18.5, 5.5, 16.8, 7.2),
      l(7.2, 16.8, 5.5, 18.5),
    ],
  },
  {
    id: "fa7-solid-snowman",
    label: "Snowman",
    elements: [
      p("M8.5 5.8H15.5"),
      rect(9.8, 3, 4.4, 2.8, { rx: 0.6, ...filled }),
      c(12, 9, 2.8),
      c(12, 16.2, 4.4),
      l(7.8, 14, 4.2, 12),
      l(16.2, 14, 19.8, 12),
      c(11, 8.6, 0.6, filled),
      c(13, 8.6, 0.6, filled),
      c(12, 14.8, 0.7, filled),
      c(12, 17.4, 0.7, filled),
    ],
  },
  {
    id: "hugeicons-fish-food",
    label: "Fish Food",
    elements: [
      p("M4 12C6.5 7.8 11.5 7.2 15.8 10.2L19.8 7.5V16.5L15.8 13.8C11.5 16.8 6.5 16.2 4 12Z"),
      c(8.5, 11.2, 0.9, filled),
      p("M11.5 9.2C10.8 11 10.8 13 11.5 14.8"),
    ],
  },
  {
    id: "fluent-food-pizza-24-filled",
    label: "Pizza",
    elements: [
      p("M12 4C8.4 4 5.4 5.2 4 6.5L12 20.5L20 6.5C18.6 5.2 15.6 4 12 4Z"),
      p("M5.6 8.8C7.6 7.8 9.8 7.4 12 7.4C14.2 7.4 16.4 7.8 18.4 8.8"),
      c(10.5, 11.6, 1.1, filled),
      c(14.2, 12.2, 1, filled),
      c(12, 15.4, 1, filled),
    ],
  },
  {
    id: "fluent-food-egg-16-regular",
    label: "Egg",
    elements: [
      p("M12 3.8C8.5 3.8 6 9.5 6 14C6 17.8 8.7 20.2 12 20.2C15.3 20.2 18 17.8 18 14C18 9.5 15.5 3.8 12 3.8Z"),
      c(12, 14.2, 2.5),
    ],
  },
  {
    id: "icon-park-outline-camp",
    label: "Camp",
    elements: [
      p("M3.5 19.5L12 5L20.5 19.5H3.5Z"),
      p("M10.2 19.5L12 14.5L13.8 19.5"),
      l(10.5, 3.5, 12, 5),
      l(13.5, 3.5, 12, 5),
    ],
  },
  {
    id: "iconaut-chess-knight",
    label: "Chess Knight",
    elements: [
      p("M6 19.5H18V21H6V19.5Z"),
      p("M8 19.5C8 15.8 10.5 14 10.5 12C9 12.2 7.6 12.8 6.8 13.4L5.5 11L9.5 6.2L10.5 4L12.5 5.5C15.8 5.8 17.8 8.8 17.2 14.5L16.5 19.5H8Z"),
      c(11.2, 8.8, 0.75, filled),
    ],
  },

  // Row 5 (44..54)
  {
    id: "iconaut-badge-code",
    label: "Badge Code",
    elements: [
      rect(4, 5, 16, 14, { rx: 3.5 }),
      p("M9.8 9.5L7.2 12L9.8 14.5"),
      p("M14.2 9.5L16.8 12L14.2 14.5"),
      l(12.8, 9, 11.2, 15),
    ],
  },
  {
    id: "iconaut-bluesky",
    label: "Bluesky",
    elements: [
      p("M12 11.5C10.2 7.8 6.5 4.8 4.2 5.6C2.8 6.1 3.4 10.4 5.2 12.4C6.6 14 8.8 14 10.2 13.5C7.6 14.2 5.8 16.5 7 18.4C8.2 20.2 10.8 18.4 12 15.5C13.2 18.4 15.8 20.2 17 18.4C18.2 16.5 16.4 14.2 13.8 13.5C15.2 14 17.4 14 18.8 12.4C20.6 10.4 21.2 6.1 19.8 5.6C17.5 4.8 13.8 7.8 12 11.5Z"),
    ],
  },
  {
    id: "icon-park-outline-crab",
    label: "Crab",
    elements: [
      e(12, 14.5, 5.5, 3.8),
      p("M7.5 11.8C5.2 10.5 4.5 8 6.2 6.5C7.4 5.6 8.8 6.8 8.2 8.2"),
      p("M16.5 11.8C18.8 10.5 19.5 8 17.8 6.5C16.6 5.6 15.2 6.8 15.8 8.2"),
      l(10, 10.8, 9.5, 8.8),
      l(14, 10.8, 14.5, 8.8),
      l(6.5, 14.5, 3.5, 15.2),
      l(7.2, 16.8, 4.5, 18.5),
      l(17.5, 14.5, 20.5, 15.2),
      l(16.8, 16.8, 19.5, 18.5),
    ],
  },
  {
    id: "icon-park-outline-castle",
    label: "Castle",
    elements: [
      p("M4.5 20V9.5H8V12H10V7.5L12 4.5L14 7.5V12H16V9.5H19.5V20H4.5Z"),
      p("M10 20V16.5C10 15.4 10.9 14.5 12 14.5C13.1 14.5 14 15.4 14 16.5V20"),
      l(4.5, 9.5, 6.2, 7),
      l(8, 9.5, 6.2, 7),
      l(16, 9.5, 17.8, 7),
      l(19.5, 9.5, 17.8, 7),
    ],
  },
  {
    id: "icon-park-outline-cattle",
    label: "Cattle",
    elements: [
      p("M7 9.5C5.2 8.2 4.5 6.2 5.8 4.5C7 5.8 8.2 6.8 9.8 7.4"),
      p("M17 9.5C18.8 8.2 19.5 6.2 18.2 4.5C17 5.8 15.8 6.8 14.2 7.4"),
      p("M7.5 8.5H16.5L17.5 14.5C17.5 17.2 15.2 19.2 12 19.2C8.8 19.2 6.5 17.2 6.5 14.5L7.5 8.5Z"),
      p("M7.2 14.5C8.5 13.8 10.2 13.5 12 13.5C13.8 13.5 15.5 13.8 16.8 14.5"),
      c(10, 11.4, 0.75, filled),
      c(14, 11.4, 0.75, filled),
      c(10.4, 16.4, 0.65, filled),
      c(13.6, 16.4, 0.65, filled),
    ],
  },
  {
    id: "icon-park-outline-cat",
    label: "Cat",
    elements: [
      p("M5.5 13.5C5.5 9.8 8.4 7.5 12 7.5C15.6 7.5 18.5 9.8 18.5 13.5C18.5 17.2 15.6 19.5 12 19.5C8.4 19.5 5.5 17.2 5.5 13.5Z"),
      p("M6 10.5L5.5 5.2L9.8 7.8"),
      p("M18 10.5L18.5 5.2L14.2 7.8"),
      c(9.5, 13, 0.85, filled),
      c(14.5, 13, 0.85, filled),
      p("M11.2 15.4L12 16.2L12.8 15.4"),
      l(4, 14.2, 6.8, 14.8),
      l(17.2, 14.8, 20, 14.2),
    ],
  },
  {
    id: "icon-park-outline-dolphin",
    label: "Dolphin",
    elements: [
      p("M5 16.5C5.5 10.5 9.5 6.5 15.2 7C17.5 7.2 19.4 8.6 20.5 10.5L18 11.2C16.2 11 14 11.8 12.2 13.6C10.5 15.3 9.2 17.5 8.5 19.5L5 16.5Z"),
      p("M11.2 7.6L12.2 4.5L14.6 7"),
      p("M4 18.5L6.5 16.8L7.5 19.8"),
      c(16.2, 9.2, 0.75, filled),
    ],
  },
  {
    id: "icon-park-outline-duck",
    label: "Duck",
    elements: [
      p("M14.5 9.8C16 9.8 17 8.6 17 7.2C17 5.5 15.6 4.2 13.8 4.2C12 4.2 10.6 5.5 10.6 7.3C10.6 8.5 11.2 9.5 11.8 10.2C9.5 10.8 7.5 11.8 5.2 10.8C4.5 14.5 6.8 18.5 11.8 18.5C16.2 18.5 18.5 16 18.2 12.5C18 11 16.2 10.2 14.5 9.8Z"),
      p("M16.8 7.2H20.2C20.2 8.4 19 9.2 17 9"),
      c(14.4, 6.6, 0.7, filled),
    ],
  },
  {
    id: "icon-park-outline-croissant",
    label: "Croissant",
    elements: [
      p("M5.2 16.8C3.6 13.8 4.8 9.4 8.2 7C11.6 4.6 16.2 5.4 18.8 8.6C20.6 10.8 20.4 14.2 18.8 16.8C17.2 17.8 15.6 16.6 15.4 14.8C14.8 12.2 13.4 10.6 11.5 10.8C9.8 11 8.8 12.8 8.4 15C8.1 16.8 6.6 17.8 5.2 16.8Z"),
      p("M8.8 6.8L10.5 11"),
      p("M14.8 6.2L13.5 11.2"),
      p("M6 12.2L9.2 13.2"),
      p("M18.4 11.8L14.8 13"),
    ],
  },
  {
    id: "icon-park-outline-cruise",
    label: "Cruise",
    elements: [
      p("M4 14.5L6 18.8H18L20 14.5L12 11.5L4 14.5Z"),
      p("M7 13.2V9.5H17V13.2"),
      p("M10 9.5V6.5H14V9.5"),
      p("M3.5 21C5.2 19.8 7 19.8 8.8 21C10.5 19.8 13.5 19.8 15.2 21C17 19.8 18.8 19.8 20.5 21"),
    ],
  },
  {
    id: "icon-park-outline-female",
    label: "Fire",
    elements: [
      p("M12.2 3.5C12.2 3.5 17.5 7.5 17.5 13.2C17.5 17.2 15 20.2 12 20.2C8.8 20.2 6.5 17.4 6.5 13.6C6.5 11.2 7.6 9.2 8.8 8C8.8 9.8 9.8 10.8 10.6 11.2C10.2 8.2 11.2 5.4 12.2 3.5Z"),
      p("M12 20.2C10.4 20.2 9.4 18.8 9.4 17C9.4 15.5 10.6 14 12 12.8C13.4 14 14.6 15.5 14.6 17C14.6 18.8 13.6 20.2 12 20.2Z"),
    ],
  },

  // Row 6 (55..65)
  {
    id: "icon-park-outline-frog",
    label: "Frog",
    elements: [
      c(8.2, 8.2, 2.4),
      c(15.8, 8.2, 2.4),
      c(8.2, 8.2, 0.8, filled),
      c(15.8, 8.2, 0.8, filled),
      p("M5.8 10C4.6 11.4 4 13 4 14.6C4 17.8 7.6 19.8 12 19.8C16.4 19.8 20 17.8 20 14.6C20 13 19.4 11.4 18.2 10"),
      p("M10.4 9.5H13.6"),
      p("M8.2 15.2C9.5 16.5 14.5 16.5 15.8 15.2"),
    ],
  },
  {
    id: "icon-park-outline-elephant",
    label: "Elephant",
    elements: [
      p("M7.5 11C5 10.5 4 8.5 4.8 6.5C5.6 4.8 7.8 5 9.2 6.6"),
      p("M16.5 11C19 10.5 20 8.5 19.2 6.5C18.4 4.8 16.2 5 14.8 6.6"),
      p("M8.5 7.2C9.5 6.4 10.7 6 12 6C13.3 6 14.5 6.4 15.5 7.2C16.8 8.4 17.2 10.4 16.5 12.8C15.9 14.6 14.6 15.5 13.2 15.6V18.2C13.2 19.4 14 20.2 15.2 20.2C16.2 20.2 16.8 19.5 16.8 18.6"),
      p("M8.5 7.2C7.2 8.4 6.8 10.4 7.5 12.8C8.1 14.6 9.4 15.5 10.8 15.6V18.2C10.8 19.6 11.8 20.5 13.2 20.5"),
      c(10, 10.6, 0.75, filled),
      c(14, 10.6, 0.75, filled),
    ],
  },
  {
    id: "coffee",
    label: "Coffee",
    elements: [
      p("M5.5 10.5H15.5V15.5C15.5 18 13.5 19.8 10.5 19.8C7.5 19.8 5.5 18 5.5 15.5V10.5Z"),
      p("M15.5 11.5H17.4C18.8 11.5 19.8 12.5 19.8 13.8C19.8 15.1 18.8 16 17.4 16H15.5"),
      l(8, 6.2, 8, 8.2),
      l(10.5, 5.5, 10.5, 8.2),
      l(13, 6.2, 13, 8.2),
    ],
  },
  {
    id: "clover",
    label: "Clover",
    elements: [
      c(12, 8.8, 3.2),
      c(9.2, 13.8, 3.2),
      c(14.8, 13.8, 3.2),
    ],
  },
  {
    id: "music",
    label: "Music",
    elements: [
      p("M9 17.5V7.5L18 5.5V15.5"),
      c(7, 17.5, 2.2),
      c(16, 15.5, 2.2),
    ],
  },
  {
    id: "icon-park-outline-heart",
    label: "Heart",
    elements: [
      p("M12 20.2C12 20.2 4 15.2 4 9.5C4 6.7 6.2 4.5 9 4.5C10.7 4.5 12 5.4 12 6.8C12 5.4 13.3 4.5 15 4.5C17.8 4.5 20 6.7 20 9.5C20 15.2 12 20.2 12 20.2Z"),
    ],
  },
  {
    id: "icon-park-outline-sparkles",
    label: "Sparkles",
    elements: [
      p("M11 4L12.6 8.9L17.5 10.5L12.6 12.1L11 17L9.4 12.1L4.5 10.5L9.4 8.9L11 4Z"),
      p("M18 14.5L18.8 17.2L21.5 18L18.8 18.8L18 21.5L17.2 18.8L14.5 18L17.2 17.2L18 14.5Z"),
    ],
  },
  {
    id: "icon-park-outline-star",
    label: "Star",
    elements: [
      p("M12 3.8L14.5 9L20.2 9.8L16.1 13.8L17.1 19.5L12 16.8L6.9 19.5L7.9 13.8L3.8 9.8L9.5 9L12 3.8Z"),
    ],
  },
  {
    id: "icon-park-outline-moon",
    label: "Moon",
    elements: [
      p("M19.5 14.8C18.3 15.3 17 15.6 15.6 15.6C10.8 15.6 6.9 11.7 6.9 6.9C6.9 5.7 7.2 4.6 7.6 3.5C5.1 4.8 3.5 7.4 3.5 10.5C3.5 15.2 7.3 19 12 19C15.4 19 18.3 17.3 19.5 14.8Z"),
    ],
  },
  {
    id: "icon-park-outline-rainbow",
    label: "Rainbow",
    elements: [
      p("M3.5 17C3.5 12.3 7.3 8.5 12 8.5C16.7 8.5 20.5 12.3 20.5 17"),
      p("M6.5 17C6.5 14 9 11.5 12 11.5C15 11.5 17.5 14 17.5 17"),
      p("M9.5 17C9.5 15.6 10.6 14.5 12 14.5C13.4 14.5 14.5 15.6 14.5 17"),
    ],
  },
  {
    id: "icon-park-outline-rocket",
    label: "Rocket",
    elements: [
      p("M14.5 4.2C17.2 4.2 19.8 4.2 19.8 4.2C19.8 4.2 19.8 6.8 19.8 9.5C19.8 13.2 16.5 16.5 13.5 18L6 10.5C7.5 7.5 10.8 4.2 14.5 4.2Z"),
      c(15, 9, 1.4),
      p("M8.2 12.8L4.5 13.5L5.8 16.2"),
      p("M11.2 15.8L10.5 19.5L7.8 18.2"),
      l(5.5, 18.5, 3.8, 20.2),
    ],
  },

  // Row 7 (66..76)
  {
    id: "icon-park-outline-headphones",
    label: "Headphones",
    elements: [
      p("M4.5 14V12C4.5 7.9 7.9 4.5 12 4.5C16.1 4.5 19.5 7.9 19.5 12V14"),
      rect(3.5, 13.5, 3.5, 5.5, { rx: 1.5 }),
      rect(17, 13.5, 3.5, 5.5, { rx: 1.5 }),
    ],
  },
  {
    id: "icon-park-outline-vinyl",
    label: "Vinyl Record",
    elements: [
      c(12, 12, 8.2),
      c(12, 12, 2.8),
      c(12, 12, 0.8, filled),
      p("M7.5 8.5C8.5 7.3 10 6.6 11.6 6.5"),
      p("M16.5 15.5C15.5 16.7 14 17.4 12.4 17.5"),
    ],
  },
  {
    id: "icon-park-outline-microphone",
    label: "Microphone",
    elements: [
      rect(9, 3.5, 6, 10, { rx: 3 }),
      p("M6 11.5C6 14.8 8.7 17.5 12 17.5C15.3 17.5 18 14.8 18 11.5"),
      l(12, 17.5, 12, 20.5),
      l(8.5, 20.5, 15.5, 20.5),
    ],
  },
  {
    id: "icon-park-outline-guitar",
    label: "Guitar",
    elements: [
      p("M16.5 3.8L20.2 7.5L18.2 9.5L14.5 5.8L16.5 3.8Z"),
      l(16.2, 7.8, 12.5, 11.5),
      p("M11.5 10.5C9.5 9.8 7.5 10.5 6.8 12.2C5.2 12.5 4 14 4 16C4 18.5 5.5 20 8 20C10 20 11.5 18.8 11.8 17.2C13.5 16.5 14.2 14.5 13.5 12.5L11.5 10.5Z"),
      c(8.8, 15.2, 1.3),
    ],
  },
  {
    id: "icon-park-outline-cocktail",
    label: "Cocktail",
    elements: [
      p("M4.5 5.5H19.5L12 13.5L4.5 5.5Z"),
      l(12, 13.5, 12, 19.8),
      l(8, 19.8, 16, 19.8),
      l(14.5, 8.8, 18.5, 3.5),
      l(7.2, 8.5, 16.8, 8.5),
    ],
  },
  {
    id: "icon-park-outline-ice-cream",
    label: "Ice Cream",
    elements: [
      p("M8.2 11.5L12 20.5L15.8 11.5"),
      p("M7.5 11.5C6.4 11.5 5.5 10.6 5.5 9.5C5.5 8.6 6.1 7.8 7 7.6C7.2 5.3 9.3 3.5 12 3.5C14.7 3.5 16.8 5.3 17 7.6C17.9 7.8 18.5 8.6 18.5 9.5C18.5 10.6 17.6 11.5 16.5 11.5H7.5Z"),
    ],
  },
  {
    id: "icon-park-outline-cupcake",
    label: "Cupcake",
    elements: [
      p("M6.5 13.5L8 19.8H16L17.5 13.5"),
      p("M5.5 13.5C4.4 13.5 3.8 12.5 4.2 11.5C4.6 10.6 5.5 10.2 6.2 10.2C6.4 8.2 8.2 6.8 10.2 7C10.8 5.8 11.5 5.2 12 4.2C12.8 5.2 13.4 6 13.8 7C15.8 6.8 17.6 8.2 17.8 10.2C18.5 10.2 19.4 10.6 19.8 11.5C20.2 12.5 19.6 13.5 18.5 13.5H5.5Z"),
      l(10.5, 15.5, 10.8, 18),
      l(13.5, 15.5, 13.2, 18),
    ],
  },
  {
    id: "icon-park-outline-cherry",
    label: "Cherry",
    elements: [
      c(8, 16.8, 3.2),
      c(16, 16.8, 3.2),
      p("M8.5 13.6C9.2 9.8 11.5 6.8 14.5 4.5"),
      p("M15.8 13.6C15.5 10.2 14.8 7.2 14.5 4.5"),
      p("M14.5 4.5C16.5 4 18.5 4.8 19.2 6.2C17.4 6.8 15.6 6.2 14.5 4.5Z"),
    ],
  },
  {
    id: "icon-park-outline-strawberry",
    label: "Strawberry",
    elements: [
      p("M12 20.5C8.5 20.5 5.5 15.5 5.5 11.2C5.5 8.8 7.4 7.5 10 7.5H14C16.6 7.5 18.5 8.8 18.5 11.2C18.5 15.5 15.5 20.5 12 20.5Z"),
      p("M8.5 5.2L12 7.5L15.5 5.2"),
      l(12, 4, 12, 7.5),
      c(9.8, 11.5, 0.65, filled),
      c(14.2, 11.5, 0.65, filled),
      c(12, 14.2, 0.65, filled),
      c(10.5, 16.8, 0.65, filled),
      c(13.5, 16.8, 0.65, filled),
    ],
  },
  {
    id: "icon-park-outline-mushroom",
    label: "Mushroom",
    elements: [
      p("M4 12.5C4 7.8 7.6 4.5 12 4.5C16.4 4.5 20 7.8 20 12.5H4Z"),
      p("M9.5 12.5V17.8C9.5 19.2 10.6 20.2 12 20.2C13.4 20.2 14.5 19.2 14.5 17.8V12.5"),
      c(9, 8.8, 1.1, filled),
      c(14.5, 8.2, 0.9, filled),
      c(15.8, 10.6, 0.7, filled),
    ],
  },
  {
    id: "icon-park-outline-cactus",
    label: "Cactus",
    elements: [
      p("M9.5 19.5V8C9.5 6.6 10.6 5.5 12 5.5C13.4 5.5 14.5 6.6 14.5 8V19.5"),
      p("M9.5 14H7.2C6 14 5 13 5 11.8V9.5"),
      p("M14.5 12.5H16.8C18 12.5 19 11.5 19 10.3V7.8"),
      l(6.5, 19.5, 17.5, 19.5),
    ],
  },

  // Row 8 (77..88)
  {
    id: "icon-park-outline-butterfly",
    label: "Butterfly",
    elements: [
      l(12, 6.5, 12, 18.5),
      p("M12 9.5C9.5 5.8 4.2 5.2 3.8 8.8C3.5 11.4 6.2 13 9.2 13C6.5 13.8 5.2 16.5 6.8 18.2C8.4 19.8 11 18.2 12 15.5"),
      p("M12 9.5C14.5 5.8 19.8 5.2 20.2 8.8C20.5 11.4 17.8 13 14.8 13C17.5 13.8 18.8 16.5 17.2 18.2C15.6 19.8 13 18.2 12 15.5"),
      p("M10.5 4.8L12 6.8L13.5 4.8"),
    ],
  },
  {
    id: "icon-park-outline-dog",
    label: "Dog",
    elements: [
      p("M7 9.5C7 7.2 9.2 5.8 12 5.8C14.8 5.8 17 7.2 17 9.5V15C17 17.8 14.8 19.8 12 19.8C9.2 19.8 7 17.8 7 15V9.5Z"),
      p("M7.2 8.2L4.2 10.5C3.5 12.2 4.2 14.5 6 14.8L7 13.5"),
      p("M16.8 8.2L19.8 10.5C20.5 12.2 19.8 14.5 18 14.8L17 13.5"),
      c(9.8, 11.8, 0.85, filled),
      c(14.2, 11.8, 0.85, filled),
      e(12, 14.8, 1.3, 0.95, filled),
      p("M10.5 17C11.3 17.6 12.7 17.6 13.5 17"),
    ],
  },
  {
    id: "icon-park-outline-bird",
    label: "Bird",
    elements: [
      p("M16.5 8.5C16.5 6.3 14.7 4.5 12.5 4.5C10.5 4.5 8.9 5.9 8.6 7.8L4 14.5H9.5C10.2 16.8 12.2 18.2 14.8 18.2C17.8 18.2 19.5 15.8 19.5 12.8C19.5 10.8 18.2 9.2 16.5 8.5Z"),
      p("M16.5 7.2L19.8 6.5L17.8 9"),
      c(13.5, 7.5, 0.75, filled),
      l(11.5, 18.2, 10.8, 20.5),
      l(14.5, 18.2, 14.5, 20.5),
    ],
  },
  {
    id: "icon-park-outline-whale",
    label: "Whale",
    elements: [
      p("M3.8 14.8C3.8 10.5 7.2 7.8 11.8 7.8C15.2 7.8 17.2 9.8 17.8 12.8C19 12.4 20.2 11.2 20.8 9.8C21 12.4 19.8 15 17.5 16.2C15.8 17.1 13.5 17.5 10.5 17.5H5.5C4.5 17.5 3.8 16.4 3.8 14.8Z"),
      c(8, 12.2, 0.8, filled),
      p("M10.5 7.8C10.5 5.8 9.5 4.5 8.2 4.2"),
      p("M10.5 7.8C11.2 5.8 12.5 4.8 13.8 4.8"),
    ],
  },
  {
    id: "icon-park-outline-bicycle",
    label: "Bicycle",
    elements: [
      c(6.5, 15.8, 3.2),
      c(17.5, 15.8, 3.2),
      p("M6.5 15.8L10.2 9.8H15.2L12 15.8H6.5Z"),
      p("M17.5 15.8L14.6 7.5H12.5"),
      l(8.8, 7.5, 11.4, 7.5),
      l(10.2, 9.8, 9.6, 7.5),
    ],
  },
  {
    id: "icon-park-outline-skateboard",
    label: "Skateboard",
    elements: [
      p("M3.5 11.5C4.5 13 6 13.5 8 13.5H16C18 13.5 19.5 13 20.5 11.5"),
      c(7.5, 16.5, 1.6),
      c(16.5, 16.5, 1.6),
    ],
  },
  {
    id: "icon-park-outline-basketball",
    label: "Basketball",
    elements: [
      c(12, 12, 8.2),
      l(3.8, 12, 20.2, 12),
      l(12, 3.8, 12, 20.2),
      p("M6.2 6.2C8.5 8.5 8.5 15.5 6.2 17.8"),
      p("M17.8 6.2C15.5 8.5 15.5 15.5 17.8 17.8"),
    ],
  },
  {
    id: "icon-park-outline-mountain",
    label: "Mountain",
    elements: [
      p("M3 19L9.8 6.5L14.2 14.5L16.8 10.2L21 19H3Z"),
      p("M7.5 10.8L9.8 12.2L12 10.6"),
    ],
  },
  {
    id: "icon-park-outline-compass",
    label: "Compass",
    elements: [
      c(12, 12, 8.2),
      p("M15.8 8.2L13.6 13.6L8.2 15.8L10.4 10.4L15.8 8.2Z"),
      c(12, 12, 0.8, filled),
    ],
  },
  {
    id: "icon-park-outline-ticket",
    label: "Ticket",
    elements: [
      p("M4 7.5C4 6.7 4.7 6 5.5 6H18.5C19.3 6 20 6.7 20 7.5V10C18.6 10 17.5 10.9 17.5 12C17.5 13.1 18.6 14 20 14V16.5C20 17.3 19.3 18 18.5 18H5.5C4.7 18 4 17.3 4 16.5V14C5.4 14 6.5 13.1 6.5 12C6.5 10.9 5.4 10 4 10V7.5Z"),
      l(10, 8.5, 10, 10),
      l(10, 14, 10, 15.5),
    ],
  },
  {
    id: "icon-park-outline-palette",
    label: "Palette",
    elements: [
      p("M12 4C7.6 4 4 7.4 4 11.8C4 16.2 7.6 19.8 11.8 19.8C13.2 19.8 14.2 18.8 14.2 17.6C14.2 16.9 13.9 16.3 13.6 15.8C13.3 15.3 13.6 14.5 14.4 14.5H16.2C18.4 14.5 20 12.9 20 10.6C20 6.8 16.4 4 12 4Z"),
      c(8.2, 10.5, 1, filled),
      c(11.2, 7.8, 1, filled),
      c(15, 8.5, 1, filled),
      c(8.5, 14.5, 1, filled),
    ],
  },
  {
    id: "icon-park-outline-book-open",
    label: "Book",
    elements: [
      p("M12 6.8C10.2 5.5 7.5 5.2 4.2 5.8V18.2C7.5 17.6 10.2 17.9 12 19.2C13.8 17.9 16.5 17.6 19.8 18.2V5.8C16.5 5.2 13.8 5.5 12 6.8Z"),
      l(12, 6.8, 12, 19.2),
    ],
  },
];

const ICON_BY_ID = new Map(STAMP_ICONS.map((icon) => [icon.id, icon]));

const ALIAS_TO_ID = {
  circles: "clover",
  "good-vibes": "music",
  palm: "icon-park-outline-coconut-tree",
  "coconut-tree": "icon-park-outline-coconut-tree",
  koala: "icon-park-solid-high-heeled-shoes",
  "koala-bear": "icon-park-solid-high-heeled-shoes",
  fire: "icon-park-outline-female",
  "fire-two": "icon-park-outline-female",
  sun: "coolicons-sun-duotone-sharp",
  smile: "icon-park-outline-smiling-face",
  flower: "iconoven-flower",
  crown: "icon-park-outline-crown-three",
  diamond: "icon-park-outline-diamond",
  cat: "icon-park-outline-cat",
  pizza: "fluent-food-pizza-24-filled",
  heart: "icon-park-outline-heart",
  sparkles: "icon-park-outline-sparkles",
  star: "icon-park-outline-star",
  moon: "icon-park-outline-moon",
  rocket: "icon-park-outline-rocket",
};

export function hasStampIcon(iconId) {
  if (typeof iconId !== "string") return false;
  const key = iconId.trim();
  return (
    ICON_BY_ID.has(key) ||
    Object.prototype.hasOwnProperty.call(ALIAS_TO_ID, key)
  );
}

export function resolveStampIconId(iconId, fallback = DEFAULT_STAMP_ICON_ID) {
  if (typeof iconId === "string") {
    const key = iconId.trim();
    if (ICON_BY_ID.has(key)) return key;
    if (Object.prototype.hasOwnProperty.call(ALIAS_TO_ID, key)) {
      return ALIAS_TO_ID[key];
    }
  }
  return fallback;
}

export function getStampIcon(iconId) {
  const resolved = resolveStampIconId(iconId, DEFAULT_STAMP_ICON_ID);
  return (
    ICON_BY_ID.get(resolved) ||
    ICON_BY_ID.get(DEFAULT_STAMP_ICON_ID)
  );
}
