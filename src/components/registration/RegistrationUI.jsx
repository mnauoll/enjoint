export const AUTH_CARD_CLASS =
  "relative z-10 mt-5 box-border flex h-[min(560px,86vh)] min-h-[500px] w-[392px] max-w-[92vw] flex-col items-center justify-center rounded-3xl border-0 bg-white px-5 pb-[108px] pt-6 shadow-[0_10px_30px_rgba(0,0,0,0.06)] will-change-transform dark:border dark:border-white/[0.08] dark:bg-dark-card dark:shadow-[0_20px_40px_rgba(0,0,0,0.5)]";

export const AUTH_CARD_WIDE_CLASS =
  "relative z-10 mt-5 box-border flex h-[min(700px,92vh)] min-h-[560px] w-[674px] max-w-[94vw] flex-col items-center justify-center rounded-3xl border-0 bg-white px-8 pb-[100px] pt-6 shadow-[0_10px_30px_rgba(0,0,0,0.06)] will-change-transform dark:border dark:border-white/[0.08] dark:bg-dark-card dark:shadow-[0_20px_40px_rgba(0,0,0,0.5)]";

export function StepHeading({ title, children }) {
  return (
    <div className="mb-3 flex w-full flex-col items-center gap-1 px-1">
      <h1 className="m-0 text-center text-[28px] leading-[1.15] font-bold tracking-[-0.02em] text-ink sm:text-[32px] dark:text-white">
        {title}
      </h1>
      {children && (
        <p className="m-0 max-w-[320px] text-center text-[13px] leading-[1.4] font-normal text-muted dark:text-white/70">
          {children}
        </p>
      )}
    </div>
  );
}

export function PrimaryButton({ type, onClick, children, disabled = false }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="flex h-[46px] w-[240px] max-w-full cursor-pointer items-center justify-center rounded-full border-0 bg-[linear-gradient(90deg,#ff7fc0_0%,#ff813e_100%)] text-[16px] font-semibold text-white transition-[transform,opacity] duration-150 hover:opacity-95 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[linear-gradient(135deg,#ff7fc0_0%,#ff813e_100%)] dark:text-[#141414]"
    >
      {children}
    </button>
  );
}
