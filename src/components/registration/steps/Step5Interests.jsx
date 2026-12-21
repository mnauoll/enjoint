import { useEffect, useRef, useState } from "react";
import {
  INTERESTS,
  MIN_INTERESTS,
  normalizeInterests,
} from "../../../data/interests";
import InterestIcon from "../../InterestIcon";
import { PrimaryButton, StepHeading } from "../RegistrationUI";

const Step5Interests = ({ onNext, initialData }) => {
  const [selectedInterests, setSelectedInterests] = useState(() =>
    normalizeInterests(initialData?.interests || []),
  );
  const [showError, setShowError] = useState(false);
  const [scrollState, setScrollState] = useState({
    top: 0,
    max: 0,
    ratio: 1,
  });
  const scrollerRef = useRef(null);
  const dragRef = useRef(null);

  const updateScrollState = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const max = Math.max(scroller.scrollHeight - scroller.clientHeight, 0);
    setScrollState({
      top: scroller.scrollTop,
      max,
      ratio:
        scroller.scrollHeight > 0
          ? scroller.clientHeight / scroller.scrollHeight
          : 1,
    });
  };

  useEffect(() => {
    updateScrollState();
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;

    const observer = new ResizeObserver(updateScrollState);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, []);

  const toggleInterest = (id) => {
    setSelectedInterests((prev) => {
      const isAlreadySelected = prev.includes(id);
      const updated = isAlreadySelected
        ? prev.filter((item) => item !== id)
        : [...prev, id];

      if (updated.length >= MIN_INTERESTS) {
        setShowError(false);
      }
      return updated;
    });
  };

  const isValid = selectedInterests.length >= MIN_INTERESTS;
  const needsScroll = scrollState.max > 4;
  const thumbHeight = Math.max(scrollState.ratio * 100, 22);
  const thumbOffset =
    scrollState.max > 0
      ? (scrollState.top / scrollState.max) * (100 - thumbHeight)
      : 0;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isValid) {
      setShowError(true);
      return;
    }

    onNext({ interests: selectedInterests });
  };

  const handleTrackPointerDown = (event) => {
    const scroller = scrollerRef.current;
    if (!scroller || scrollState.max <= 0) return;

    const track = event.currentTarget;
    const rect = track.getBoundingClientRect();
    const thumbSize = Math.max(rect.height * scrollState.ratio, 28);
    const clickY = event.clientY - rect.top;
    const nextTop = Math.min(
      Math.max(clickY - thumbSize / 2, 0),
      rect.height - thumbSize,
    );
    scroller.scrollTop = (nextTop / (rect.height - thumbSize)) * scrollState.max;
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
  };

  const handleTrackPointerMove = (event) => {
    const drag = dragRef.current;
    const scroller = scrollerRef.current;
    if (!drag || !scroller) return;

    const travel = Math.max(drag.trackHeight - drag.thumbSize, 1);
    const delta = event.clientY - drag.startY;
    scroller.scrollTop = drag.startTop + (delta / travel) * scrollState.max;
    updateScrollState();
  };

  const handleTrackPointerUp = () => {
    dragRef.current = null;
  };

  return (
    <>
      <StepHeading title="Your Interests">
        Select a few of your interests and let everyone know what you’re passionate about.
      </StepHeading>

      <form
        onSubmit={handleSubmit}
        className="flex min-h-0 w-[590px] max-w-full flex-1 flex-col items-center"
        noValidate
      >
        <div className="relative w-full">
          <div
            ref={scrollerRef}
            className="no-scrollbar flex max-h-[min(400px,calc(100vh-340px))] w-full flex-wrap content-start justify-center gap-2.5 overflow-y-auto py-1"
            onScroll={updateScrollState}
          >
            {INTERESTS.map((item) => {
              const isSelected = selectedInterests.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`flex h-[45px] w-[140px] max-w-[calc(50%-5px)] cursor-pointer items-center gap-2 rounded-[15px] border px-3 transition-all duration-200 hover:-translate-y-px hover:border-brand-pink/50 max-[520px]:w-[calc(50%-5px)] ${
                    isSelected
                      ? "border-transparent bg-brand-pink text-white shadow-[0_4px_15px_rgba(255,127,192,0.35)]"
                      : "border-[#e8e6ea] bg-white text-brand-pink dark:border-white/[0.12] dark:bg-dark-surface dark:text-white"
                  }`}
                  onClick={() => toggleInterest(item.id)}
                >
                  <span className="flex size-[18px] shrink-0 items-center justify-center">
                    <InterestIcon id={item.id} />
                  </span>
                  <span
                    className={`min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-[14px] ${
                      isSelected
                        ? "font-medium text-white"
                        : "font-normal text-ink dark:text-white"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {needsScroll && (
            <div
              aria-hidden="true"
              className="absolute top-1 -right-3 bottom-1 w-1.5 cursor-pointer rounded-full bg-brand-pink/15 dark:bg-white/10"
              onPointerDown={handleTrackPointerDown}
              onPointerMove={handleTrackPointerMove}
              onPointerUp={handleTrackPointerUp}
              onPointerCancel={handleTrackPointerUp}
            >
              <div
                className="absolute inset-x-0 rounded-full bg-[linear-gradient(180deg,#ff7fc0_0%,#ff813e_100%)] shadow-[0_0_10px_rgba(255,127,192,0.45)]"
                style={{
                  height: `${thumbHeight}%`,
                  top: `${thumbOffset}%`,
                }}
              />
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-col items-center gap-1">
          <span className="text-[13px] font-medium text-ink dark:text-white">
            {selectedInterests.length} options selected
          </span>

          <div
            className={`flex items-center gap-1.5 text-[13px] font-normal ${
              showError && !isValid
                ? "text-danger"
                : isValid
                  ? "text-success"
                  : "text-muted dark:text-white/70"
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle
                cx="8"
                cy="8"
                r="7"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              {showError && !isValid ? (
                <path
                  d="M8 5V9M8 11V11.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M5 8L7 10L11 6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </svg>
            <span>Choose at least four options.</span>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-6 flex h-[72px] flex-col items-center justify-start">
          <PrimaryButton type="submit">Next</PrimaryButton>
        </div>
      </form>
    </>
  );
};

export default Step5Interests;
