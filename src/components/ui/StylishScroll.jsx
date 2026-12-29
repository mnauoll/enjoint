import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
} from "react";
import { useStylishScroll } from "./useStylishScroll";

function syncAutoGrowHeight(element) {
  if (!element) return;

  const prevScrollTop = element.scrollTop;
  const previousHeight = element.offsetHeight;
  const borderOffset = Math.max(previousHeight - element.clientHeight, 0);

  if (previousHeight > 0) {
    element.style.marginBottom = `${previousHeight}px`;
  }
  element.style.height = "auto";
  const nextHeight = element.scrollHeight + borderOffset;
  element.style.height = `${nextHeight}px`;
  element.style.marginBottom = "";
  element.scrollTop = prevScrollTop;
}

export function StylishScrollbarTrack({ scroll, className = "" }) {
  if (!scroll.needsScroll) return null;

  return (
    <div
      aria-hidden="true"
      className={`z-10 w-1.5 cursor-pointer select-none rounded-full bg-brand-pink/15 dark:bg-white/10 ${className}`}
      onPointerDown={scroll.handleTrackPointerDown}
      onPointerMove={scroll.handleTrackPointerMove}
      onPointerUp={scroll.handleTrackPointerUp}
      onPointerCancel={scroll.handleTrackPointerUp}
    >
      <div
        className="absolute inset-x-0 rounded-full bg-[linear-gradient(180deg,#ff7fc0_0%,#ff813e_100%)] shadow-[0_0_10px_rgba(255,127,192,0.45)]"
        style={{
          height: `${scroll.thumbHeight}%`,
          top: `${scroll.thumbOffset}%`,
        }}
      />
    </div>
  );
}

export const StylishTextarea = forwardRef(function StylishTextarea(
  {
    autoGrow = false,
    className = "",
    wrapperClassName = "",
    trackClassName,
    onScroll,
    style,
    value,
    ...props
  },
  forwardedRef,
) {
  const resolvedTrackClassName =
    trackClassName ??
    (autoGrow ? "top-2.5 right-2 bottom-2.5" : "top-2.5 right-2 bottom-3.5");
  const scroll = useStylishScroll({ watch: value });
  const { needsScroll, node, setScrollerRef, updateScrollState } = scroll;
  useImperativeHandle(forwardedRef, () => node, [node]);

  const setTextareaRef = useCallback(
    (element) => {
      if (autoGrow && element) {
        syncAutoGrowHeight(element);
      }
      setScrollerRef(element);
    },
    [autoGrow, setScrollerRef],
  );

  useLayoutEffect(() => {
    if (!autoGrow || !node) return;
    syncAutoGrowHeight(node);
    updateScrollState();
  }, [autoGrow, needsScroll, node, props.placeholder, updateScrollState, value]);

  useLayoutEffect(() => {
    if (!autoGrow || !node || typeof ResizeObserver === "undefined") {
      return undefined;
    }

    let lastWidth = node.clientWidth;
    const observer = new ResizeObserver(() => {
      const nextWidth = node.clientWidth;
      if (nextWidth !== lastWidth) {
        lastWidth = nextWidth;
        syncAutoGrowHeight(node);
        updateScrollState();
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [autoGrow, node, updateScrollState]);

  const mergedStyle =
    style && needsScroll && style.padding
      ? { ...style, paddingRight: 24 }
      : style;

  return (
    <div className={`relative w-full ${wrapperClassName}`}>
      <textarea
        {...props}
        ref={setTextareaRef}
        value={value}
        style={mergedStyle}
        onScroll={(event) => {
          updateScrollState();
          onScroll?.(event);
        }}
        className={`no-scrollbar ${needsScroll ? "pr-5" : ""} ${className}`}
      />
      <StylishScrollbarTrack
        scroll={scroll}
        className={`absolute ${resolvedTrackClassName}`}
      />
    </div>
  );
});
