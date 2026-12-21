import { useEffect, useRef, useState } from "react";
import { PrimaryButton, StepHeading } from "../RegistrationUI";

function formatCityLabel(cityName, country) {
  return [cityName, country].filter(Boolean).join(", ");
}

const Step7Location = ({ onNext, initialData }) => {
  const [locationEnabled, setLocationEnabled] = useState(
    initialData?.locationEnabled !== undefined
      ? initialData.locationEnabled
      : true,
  );
  const [isManual, setIsManual] = useState(
    initialData?.isManualLocation || false,
  );
  const [city, setCity] = useState(initialData?.city || "");
  const [coords, setCoords] = useState(initialData?.coords || null);
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [cityError, setCityError] = useState("");
  const [scrollState, setScrollState] = useState({
    top: 0,
    max: 0,
    ratio: 1,
  });
  const searchRequestId = useRef(0);
  const fieldRef = useRef(null);
  const selectedLabelRef = useRef(initialData?.city || "");
  const scrollerRef = useRef(null);
  const dragRef = useRef(null);

  useEffect(() => {
    if (locationEnabled && !isManual && !coords) {
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setCoords({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            });
          },
          (error) => {
            console.log("Geolocation permission denied or error:", error);
          },
        );
      }
    }
  }, [locationEnabled, isManual, coords]);

  useEffect(() => {
    if (!isManual) return undefined;

    const query = city.trim();
    if (query.length < 2 || query === selectedLabelRef.current) {
      setSuggestions([]);
      setIsSearching(false);
      setSearchError("");
      return undefined;
    }

    const controller = new AbortController();
    const requestId = searchRequestId.current + 1;
    searchRequestId.current = requestId;
    const timeoutId = window.setTimeout(async () => {
      setIsSearching(true);
      setSearchError("");

      try {
        const params = new URLSearchParams({
          q: query,
          limit: "8",
          lang: "en",
          osm_tag: "place:city",
        });
        params.append("osm_tag", "place:town");
        const response = await fetch(
          `https://photon.komoot.io/api/?${params.toString()}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error(`City search failed with status ${response.status}`);
        }

        const result = await response.json();
        if (searchRequestId.current !== requestId) return;

        const nextSuggestions = (result.features || [])
          .map((feature) => {
            const properties = feature.properties || {};
            const [longitude, latitude] = feature.geometry?.coordinates || [];
            const cityName = properties.name || properties.city || properties.town;
            const country = properties.country;
            if (!cityName || !country) return null;

            return {
              label: formatCityLabel(cityName, country),
              city: cityName,
              country,
              coords:
                Number.isFinite(latitude) && Number.isFinite(longitude)
                  ? { lat: latitude, lng: longitude }
                  : null,
            };
          })
          .filter(Boolean)
          .filter(
            (suggestion, index, list) =>
              list.findIndex((item) => item.label === suggestion.label) === index,
          );

        setSuggestions(nextSuggestions);
        setActiveIndex(-1);
      } catch (error) {
        if (error.name === "AbortError") return;
        console.error("Unable to search for cities:", error);
        if (searchRequestId.current === requestId) {
          setSuggestions([]);
          setSearchError("Could not search cities. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted && searchRequestId.current === requestId) {
          setIsSearching(false);
        }
      }
    }, 280);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [city, isManual]);

  useEffect(() => {
    if (!isManual) return undefined;

    const handlePointerDown = (event) => {
      if (!fieldRef.current?.contains(event.target)) {
        setSuggestions([]);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isManual]);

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
  }, [suggestions, isSearching, searchError, isManual]);

  const needsScroll = scrollState.max > 4;
  const thumbHeight = Math.max(scrollState.ratio * 100, 22);
  const thumbOffset =
    scrollState.max > 0
      ? (scrollState.top / scrollState.max) * (100 - thumbHeight)
      : 0;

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

  const handleToggle = () => {
    setLocationEnabled((prev) => !prev);
  };

  const selectCity = (suggestion) => {
    selectedLabelRef.current = suggestion.label;
    setCity(suggestion.label);
    setCoords(suggestion.coords);
    setSuggestions([]);
    setActiveIndex(-1);
    setCityError("");
  };

  const handleCityKeyDown = (event) => {
    if (event.key === "ArrowDown" && suggestions.length) {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % suggestions.length);
    } else if (event.key === "ArrowUp" && suggestions.length) {
      event.preventDefault();
      setActiveIndex((index) =>
        index <= 0 ? suggestions.length - 1 : index - 1,
      );
    } else if (event.key === "Enter" && suggestions.length) {
      event.preventDefault();
      selectCity(suggestions[Math.max(activeIndex, 0)]);
    } else if (event.key === "Escape") {
      setSuggestions([]);
    }
  };

  const handleNext = (e) => {
    e?.preventDefault();
    if (isManual && !city.trim()) {
      setCityError("Choose a city from the list.");
      return;
    }

    onNext({
      locationEnabled: isManual ? true : locationEnabled,
      isManualLocation: isManual,
      city: isManual ? city.trim() : "",
      coords: isManual ? coords : locationEnabled ? coords : null,
    });
  };

  const handleSkip = () => {
    onNext({
      locationEnabled: false,
      isManualLocation: false,
      city: "",
      coords: null,
    });
  };

  return (
    <>
      <StepHeading title="Your Location">
        Enable your location to discover people nearby.
      </StepHeading>

      <div className="my-auto flex w-full max-w-[332px] flex-col items-center">
        <div className={`mb-5 flex items-center justify-center rounded-full bg-brand-pink/10 ${isManual ? "size-14" : "size-20"}`}>
          <svg width="28" height="32" viewBox="0 0 20 24" fill="none">
            <path
              d="M10 1C5.02944 1 1 5.02944 1 10C1 16.5 10 23 10 23C10 23 19 16.5 19 10C19 5.02944 14.9706 1 10 1Z"
              stroke="rgba(255, 127, 192, 1)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle
              cx="10"
              cy="10"
              r="3.5"
              stroke="rgba(255, 127, 192, 1)"
              strokeWidth="1.8"
            />
          </svg>
        </div>

        {!isManual ? (
          <div className="flex w-full max-w-full flex-col items-center">
            <div className="mb-3 flex h-[50px] w-full max-w-full items-center justify-between rounded-full bg-brand-pink/10 px-[18px] dark:border dark:border-white/[0.08] dark:bg-dark-surface">
              <span className="text-[15px] font-medium text-ink dark:text-white">
                Location access
              </span>

              <button
                type="button"
                className={`flex h-[26px] w-11 cursor-pointer items-center rounded-full border-0 p-[3px] transition-colors duration-200 ${locationEnabled ? "justify-end bg-brand-pink" : "justify-start bg-[#e8e6ea]"}`}
                onClick={handleToggle}
              >
                <div className="size-5 rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,0.15)]" />
              </button>
            </div>

            <div className="flex min-h-[38px] flex-col items-center gap-1">
              {locationEnabled ? (
                <>
                  <div className="flex items-center gap-1.5 text-[13px] font-normal text-success">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle
                        cx="8"
                        cy="8"
                        r="7"
                        stroke="rgba(50, 129, 70, 1)"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M5 8L7 10L11 6"
                        stroke="rgba(50, 129, 70, 1)"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>Location access allowed.</span>
                  </div>
                  <p className="m-0 text-center text-[12px] font-normal text-muted dark:text-white/70">
                    Your location helps you find people nearby.
                  </p>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-1.5 text-[13px] font-normal text-muted dark:text-white/70">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle
                        cx="8"
                        cy="8"
                        r="7"
                        stroke="rgba(119, 119, 119, 1)"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M5 8H11"
                        stroke="rgba(119, 119, 119, 1)"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span>Skipped. Continue without location.</span>
                  </div>
                  <p className="m-0 text-center text-[12px] font-normal text-muted dark:text-white/70">
                    Location access is not enabled. You can add it later.
                  </p>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="relative mb-2 flex w-full max-w-full flex-col gap-1.5" ref={fieldRef}>
            <label className="text-center text-[14px] font-medium text-ink dark:text-white">
              What is your city?
            </label>
            <div
              className={`flex h-[50px] w-full items-center gap-3 rounded-full border bg-white px-[18px] shadow-[0_8px_20px_rgba(0,0,0,0.06)] dark:bg-dark-surface ${
                cityError
                  ? "border-danger"
                  : "border-transparent dark:border-white/[0.08]"
              }`}
            >
              <span className="flex items-center justify-center">
                <svg width="16" height="18" viewBox="0 0 20 24" fill="none">
                  <path
                    d="M10 1C5.02944 1 1 5.02944 1 10C1 16.5 10 23 10 23C10 23 19 16.5 19 10C19 5.02944 14.9706 1 10 1Z"
                    stroke="rgba(119, 119, 119, 1)"
                    strokeWidth="1.6"
                  />
                  <circle
                    cx="10"
                    cy="10"
                    r="3"
                    stroke="rgba(119, 119, 119, 1)"
                    strokeWidth="1.6"
                  />
                </svg>
              </span>
              <input
                type="text"
                className="w-full border-0 bg-transparent text-[15px] font-normal text-ink outline-none dark:text-white"
                placeholder="Enter your city (e.g. Paris)"
                value={city}
                onChange={(e) => {
                  selectedLabelRef.current = "";
                  setCity(e.target.value);
                  setCoords(null);
                  setCityError("");
                }}
                onKeyDown={handleCityKeyDown}
                autoComplete="off"
                autoFocus
                aria-autocomplete="list"
                aria-expanded={suggestions.length > 0}
              />
            </div>

            {(isSearching || searchError || suggestions.length > 0) && (
              <div className="relative w-full">
                <ul
                  ref={scrollerRef}
                  className="no-scrollbar z-20 max-h-[148px] w-full overflow-y-auto rounded-2xl border border-[#eceaee] bg-white py-1 shadow-[0_10px_24px_rgba(0,0,0,0.08)] dark:border-white/[0.1] dark:bg-dark-surface"
                  onScroll={updateScrollState}
                >
                  {isSearching && suggestions.length === 0 ? (
                    <li className="px-4 py-2 text-[13px] text-muted dark:text-white/70">
                      Searching cities...
                    </li>
                  ) : searchError ? (
                    <li className="px-4 py-2 text-[13px] text-danger">
                      {searchError}
                    </li>
                  ) : (
                    suggestions.map((suggestion, index) => (
                      <li key={suggestion.label}>
                        <button
                          type="button"
                          className={`flex w-full cursor-pointer px-4 py-2 text-left text-[13px] transition-colors ${
                            index === activeIndex
                              ? "bg-brand-pink/15 text-ink dark:text-white"
                              : "text-ink hover:bg-brand-pink/10 dark:text-white dark:hover:bg-brand-pink/15"
                          }`}
                          onClick={() => selectCity(suggestion)}
                        >
                          {suggestion.label}
                        </button>
                      </li>
                    ))
                  )}
                </ul>

                {needsScroll && (
                  <div
                    aria-hidden="true"
                    className="absolute top-2 right-1.5 bottom-2 w-1.5 cursor-pointer rounded-full bg-brand-pink/15 dark:bg-white/10"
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
            )}

            <span className="block min-h-[18px] text-center text-[13px] leading-[18px] text-danger">
              {cityError}
            </span>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-6 flex h-[78px] flex-col items-center justify-start">
          <PrimaryButton type="button" onClick={handleNext}>
            Next
          </PrimaryButton>

          <div className="mt-2.5 flex items-baseline justify-center gap-4">
            <button
              type="button"
              className="cursor-pointer border-0 bg-transparent p-0 text-[14px] leading-[18px] font-normal text-ink underline transition-opacity hover:opacity-70 dark:text-white"
              onClick={handleSkip}
            >
              Skip
            </button>

            <button
              type="button"
              className="cursor-pointer border-0 bg-transparent p-0 text-[14px] leading-[18px] font-normal text-ink underline transition-opacity hover:opacity-70 dark:text-white"
              onClick={() => {
                setIsManual((prev) => !prev);
                setSuggestions([]);
                setCityError("");
              }}
            >
              {isManual ? "Use Auto Location" : "Enter Location Manually"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Step7Location;
