import { useState } from "react";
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

  // Выбор/отмена выбора интереса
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

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isValid) {
      setShowError(true);
      return;
    }

    onNext({ interests: selectedInterests });
  };

  return (
    <>
      <StepHeading title="Your Interests">
        Select a few of your interests and let everyone know what you’re passionate about.
      </StepHeading>

      <form
        onSubmit={handleSubmit}
        className="my-auto flex w-[590px] max-w-full flex-col items-center gap-4"
        noValidate
      >
        {/* Сетка интересов 590px из Figma */}
        <div className="flex w-full max-w-full flex-wrap justify-center gap-2.5">
          {INTERESTS.map((item) => {
            const isSelected = selectedInterests.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className={`flex h-[45px] w-[140px] cursor-pointer items-center gap-2 rounded-[15px] border px-3 transition-all duration-200 hover:-translate-y-px hover:border-brand-pink/50 ${isSelected ? "border-transparent bg-brand-pink text-white shadow-[0_4px_15px_rgba(255,127,192,0.35)]" : "border-[#e8e6ea] bg-white text-brand-pink dark:border-white/[0.12] dark:bg-dark-surface dark:text-white"}`}
                onClick={() => toggleInterest(item.id)}
              >
                <span className="flex size-[18px] shrink-0 items-center justify-center">
                  <InterestIcon id={item.id} />
                </span>
                <span
                  className={`overflow-hidden text-ellipsis whitespace-nowrap text-[14px] font-normal ${isSelected ? "font-medium text-white" : "text-ink dark:text-white"}`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Счётчик и подпись с динамческой валидацией */}
        <div className="mt-1.5 flex flex-col items-center gap-1.5">
          <span className="text-[13px] font-medium text-ink dark:text-white">
            {selectedInterests.length} options selected
          </span>

          <div
            className={`flex items-center gap-1.5 text-[13px] font-normal ${showError && !isValid ? "text-danger" : isValid ? "text-success" : "text-muted dark:text-white/70"}`}
          >
            {showError && !isValid ? (
              <>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle
                    cx="8"
                    cy="8"
                    r="7"
                    stroke="rgba(214, 40, 40, 1)"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M8 5V9M8 11V11.5"
                    stroke="rgba(214, 40, 40, 1)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <span>Choose at least four options.</span>
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle
                    cx="8"
                    cy="8"
                    r="7"
                    stroke={
                      isValid
                        ? "rgba(50, 129, 70, 1)"
                        : "rgba(180, 180, 180, 1)"
                    }
                    strokeWidth="1.5"
                  />
                  <path
                    d="M5 8L7 10L11 6"
                    stroke={
                      isValid
                        ? "rgba(50, 129, 70, 1)"
                        : "rgba(180, 180, 180, 1)"
                    }
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>Choose at least four options.</span>
              </>
            )}
          </div>
        </div>

        {/* Зафиксированная кнопка Next */}
        <div className="absolute inset-x-0 bottom-10 flex h-[86px] flex-col items-center justify-start">
          <PrimaryButton type="submit">Next</PrimaryButton>
        </div>
      </form>
    </>
  );
};

export default Step5Interests;
