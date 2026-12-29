import { useCallback, useEffect, useRef, useState } from "react";

export function useStylishScroll({ watch, threshold = 3 } = {}) {
  const scrollerRef = useRef(null);
  const dragRef = useRef(null);
  const [node, setNode] = useState(null);
  const [scrollState, setScrollState] = useState({
    top: 0,
    max: 0,
    ratio: 1,
  });

  const setScrollerRef = useCallback((element) => {
    scrollerRef.current = element;
    setNode(element);
  }, []);

  const updateScrollState = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const max = Math.max(scroller.scrollHeight - scroller.clientHeight, 0);
    const ratio =
      scroller.scrollHeight > 0
        ? scroller.clientHeight / scroller.scrollHeight
        : 1;
    const top = scroller.scrollTop;

    setScrollState((prev) => {
      if (
        Math.abs(prev.top - top) < 0.5 &&
        Math.abs(prev.max - max) < 0.5 &&
        Math.abs(prev.ratio - ratio) < 0.002
      ) {
        return prev;
      }
      return { top, max, ratio };
    });
  }, []);

  useEffect(() => {
    if (!node) return undefined;

    updateScrollState();
    node.addEventListener("scroll", updateScrollState, { passive: true });

    const resizeObserver = new ResizeObserver(updateScrollState);
    resizeObserver.observe(node);
    if (node.firstElementChild) {
      resizeObserver.observe(node.firstElementChild);
    }

    const mutationObserver = new MutationObserver(updateScrollState);
    mutationObserver.observe(node, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      node.removeEventListener("scroll", updateScrollState);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [node, updateScrollState]);

  useEffect(() => {
    updateScrollState();
  }, [updateScrollState, watch]);

  const needsScroll = scrollState.max > threshold;
  const thumbHeight = Math.max(scrollState.ratio * 100, 22);
  const thumbOffset =
    scrollState.max > 0
      ? (scrollState.top / scrollState.max) * (100 - thumbHeight)
      : 0;

  const handleTrackPointerDown = useCallback(
    (event) => {
      const scroller = scrollerRef.current;
      if (!scroller || scrollState.max <= 0) return;

      event.preventDefault();
      event.stopPropagation();

      const track = event.currentTarget;
      const rect = track.getBoundingClientRect();
      const thumbSize = Math.max(rect.height * scrollState.ratio, 24);
      const travel = Math.max(rect.height - thumbSize, 1);
      const clickY = event.clientY - rect.top;
      const nextTop = Math.min(Math.max(clickY - thumbSize / 2, 0), travel);

      scroller.scrollTop = (nextTop / travel) * scrollState.max;
      updateScrollState();

      dragRef.current = {
        startY: event.clientY,
        startTop: scroller.scrollTop,
        trackHeight: rect.height,
        thumbSize,
      };
      try {
        track.setPointerCapture(event.pointerId);
      } catch {
        // Synthetic or already-released pointers can skip capture.
      }
    },
    [scrollState.max, scrollState.ratio, updateScrollState],
  );

  const handleTrackPointerMove = useCallback(
    (event) => {
      const drag = dragRef.current;
      const scroller = scrollerRef.current;
      if (!drag || !scroller) return;

      const travel = Math.max(drag.trackHeight - drag.thumbSize, 1);
      const delta = event.clientY - drag.startY;
      scroller.scrollTop = drag.startTop + (delta / travel) * scrollState.max;
      updateScrollState();
    },
    [scrollState.max, updateScrollState],
  );

  const handleTrackPointerUp = useCallback(() => {
    dragRef.current = null;
  }, []);

  return {
    node,
    setScrollerRef,
    updateScrollState,
    needsScroll,
    thumbHeight,
    thumbOffset,
    handleTrackPointerDown,
    handleTrackPointerMove,
    handleTrackPointerUp,
  };
}
