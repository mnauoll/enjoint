import { useState, useEffect, useRef } from "react";
import { PrimaryButton, StepHeading } from "../RegistrationUI";
import { apiRequest } from "../../../api";

const Step2Verification = ({ email, onSuccess }) => {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [codeStatus, setCodeStatus] = useState("idle"); // 'idle' | 'success' | 'error'
  const [requestError, setRequestError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timer, setTimer] = useState(30);
  const inputRefs = useRef([]);

  useEffect(() => {
    let interval = null;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleCodeChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value.slice(-1);
    setCode(newCode);
    setCodeStatus("idle");
    setRequestError("");

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const enteredCode = code.join("");
    setRequestError("");
    setCodeStatus("idle");

    if (enteredCode.length !== 6) {
      setCodeStatus("error");
      setRequestError("Enter the complete 6-digit code.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await apiRequest("/auth/email-verifications/verify", {
        method: "POST",
        body: JSON.stringify({ email, code: enteredCode }),
      });
      setCodeStatus("success");
      setTimeout(() => {
        onSuccess({ emailVerificationToken: result.verificationToken });
      }, 300);
    } catch (error) {
      setCodeStatus("error");
      setRequestError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    if (timer !== 0 || isSubmitting) return;

    setRequestError("");
    setIsSubmitting(true);
    try {
      await apiRequest("/auth/email-verifications", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setTimer(30);
      setCode(["", "", "", "", "", ""]);
      setCodeStatus("idle");
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <StepHeading title="Almost There">
        Please enter the 6-digit code sent to your email for verification.
      </StepHeading>

      <form
        onSubmit={handleVerify}
        className="flex w-full flex-1 flex-col items-center"
      >
        {/* Этот оберточный блок выравнивает содержимое ровно по центру карточки */}
        <div className="my-auto flex w-full flex-col items-center justify-center">
          <p className="mb-4 text-[15px] font-medium text-ink dark:text-white">
            {email || "alex.morgan@gmail.com"}
          </p>

          {/* 6 ячеек кода */}
          <div className="mb-2.5 flex justify-center gap-2">
            {code.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => (inputRefs.current[idx] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                className={`box-border size-[48px] rounded-xl border bg-[#f4f4f4] text-center text-[24px] font-medium text-ink outline-none transition-colors focus:border-brand-pink focus:bg-white sm:size-[50px] dark:bg-dark-surface dark:focus:bg-dark-surface dark:text-white dark:border-white/[0.08] ${codeStatus === "error" ? "border-danger" : "border-[#e8e6ea]"}`}
                value={digit}
                onChange={(e) => handleCodeChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
              />
            ))}
          </div>

          {/* Сообщения о статусе */}
          <div
            className={`mb-1.5 flex min-h-[18px] items-center justify-center gap-1.5 text-center text-[13px] leading-[18px] font-normal text-ink dark:text-white ${codeStatus === "success" ? "text-success" : ""} ${codeStatus === "error" ? "text-danger" : ""}`}
          >
            {codeStatus === "success" && (
              <>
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
                <span>E-mail verified. You’re ready for the next step.</span>
              </>
            )}
            {codeStatus === "error" && (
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
                <span>Could not verify the code. Please try again.</span>
              </>
            )}
          </div>
          {requestError && (
            <p role="alert" className="mb-1 text-center text-[13px] text-danger">
              {requestError}
            </p>
          )}

          {/* Таймер */}
          <p className="text-center text-[13px] font-normal text-muted dark:text-white/70">
            Request a new code in 00:{timer < 10 ? `0${timer}` : timer}s
          </p>
        </div>

        {/* Кнопка снизу */}
        <div className="absolute inset-x-0 bottom-7 flex h-[78px] flex-col items-center justify-start">
          <PrimaryButton type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "VERIFYING..."
              : codeStatus === "error"
                ? "Retry verification"
                : "Next"}
          </PrimaryButton>

          <p className="mt-2 text-center text-[14px] font-normal text-ink dark:text-white">
            Didn't receive any code?
            <button
              type="button"
              onClick={handleResendCode}
              disabled={timer > 0 || isSubmitting}
              className={`ml-1 border-0 bg-transparent font-[inherit] text-[inherit] text-ink underline dark:text-white ${timer > 0 || isSubmitting ? "cursor-default opacity-50" : "cursor-pointer"}`}
            >
              Resend Again
            </button>
          </p>
        </div>
      </form>
    </>
  );
};

export default Step2Verification;
