import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, X } from "lucide-react";
import { apiRequest } from "../api";
import { PrimaryButton, StepHeading } from "../components/registration/RegistrationUI";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMPTY_CODE = ["", "", "", "", "", ""];
const AUTH_CARD_CLASS =
  "relative mt-5 box-border flex h-[min(640px,85vh)] w-[674px] max-w-[90vw] flex-col items-center justify-center rounded-3xl border-0 bg-white px-8 pb-[140px] pt-9 shadow-[0_10px_30px_rgba(0,0,0,0.05)] will-change-transform dark:border dark:border-white/[0.07] dark:bg-dark-card dark:shadow-[0_20px_40px_rgba(0,0,0,0.5)]";
const AUTH_CONTENT_CLASS = "flex h-[408.5px] w-full flex-none flex-col items-center";

function AuthHeader({ mode, onBack, onClose }) {
  const isResetFlow = mode !== "login";
  const step = mode === "forgot" ? 1 : mode === "verify" ? 2 : 3;

  return (
    <header className="absolute inset-x-0 top-5 z-10 flex items-center justify-between px-8 max-[640px]:px-3">
      <button
        aria-label="Go back"
        className="flex size-11 items-center justify-center rounded-full border border-[#e8e6ea] bg-white shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-transform duration-150 hover:scale-105 dark:border-white/[0.08] dark:bg-dark-surface"
        onClick={onBack}
        type="button"
      >
        <ArrowLeft className="size-4" />
      </button>

      <div className="flex items-center gap-2">
        <span className="whitespace-nowrap text-[13px] font-normal text-[#555] dark:text-white">
          {isResetFlow ? `ENJOINT · ${step} / 3` : "ENJOINT · Welcome Back"}
        </span>
        {isResetFlow && (
          <div className="flex items-center gap-1">
            {Array.from({ length: 3 }).map((_, index) => (
              <span
                className={`relative h-1 w-5 overflow-hidden rounded-full ${
                  index < step ? "bg-brand-pink" : "bg-ink/15 dark:bg-white/20"
                }`}
                key={index}
              />
            ))}
          </div>
        )}
      </div>

      <button
        aria-label={isResetFlow ? "Cancel password reset" : "Back to registration"}
        className="flex size-11 items-center justify-center rounded-full border border-[#e8e6ea] bg-white shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-transform duration-150 hover:scale-105 dark:border-white/[0.08] dark:bg-dark-surface"
        onClick={onClose}
        type="button"
      >
        <X className="size-4" />
      </button>
    </header>
  );
}

function AuthField({
  autoComplete,
  error,
  id,
  label,
  onValueChange,
  placeholder,
  type = "text",
  value,
}) {
  const isPassword = type === "password";
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const Icon = isPassword ? LockKeyhole : Mail;
  const inputType = isPassword && isPasswordVisible ? "text" : type;

  return (
    <div className="flex flex-col gap-1">
      <label className="text-[13px] font-normal text-muted dark:text-white" htmlFor={id}>
        {label}
      </label>
      <div
        className={`flex h-[50px] w-full items-center gap-3 rounded-full border bg-white px-[18px] shadow-[0_8px_20px_rgba(0,0,0,0.06)] transition-colors dark:border-white/[0.08] dark:bg-dark-surface ${
          error ? "border-danger" : "border-transparent"
        }`}
      >
        <Icon className="size-[18px] shrink-0 text-[#777] dark:text-white/60" />
        <input
          autoComplete={autoComplete}
          className="h-full min-w-0 flex-1 border-0 bg-transparent text-[15px] text-ink outline-none placeholder:text-[#858991] dark:text-white dark:placeholder:text-white/45"
          id={id}
          onChange={(event) => onValueChange(event.target.value)}
          placeholder={placeholder}
          required
          type={inputType}
          value={value}
        />
        {isPassword && (
          <button
            aria-label={isPasswordVisible ? "Hide password" : "Show password"}
            aria-pressed={isPasswordVisible}
            className="flex shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-[#777] transition-colors hover:text-ink dark:text-white/60 dark:hover:text-white"
            onClick={() => setIsPasswordVisible((visible) => !visible)}
            type="button"
          >
            {isPasswordVisible ? (
              <EyeOff className="size-[18px]" />
            ) : (
              <Eye className="size-[18px]" />
            )}
          </button>
        )}
      </div>
      <span className="block min-h-[18px] text-[13px] leading-[18px] text-danger" role={error ? "alert" : undefined}>
        {error}
      </span>
    </div>
  );
}

function LoginPage({ notice, onLogin, onShowRegister }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState(EMPTY_CODE);
  const [resetToken, setResetToken] = useState("");
  const [timer, setTimer] = useState(30);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [successNotice, setSuccessNotice] = useState("");
  const [isDark] = useState(() => {
    try {
      return window.localStorage.getItem("theme") === "dark";
    } catch (storageError) {
      console.error("Unable to load saved theme:", storageError);
      return false;
    }
  });
  const codeInputRefs = useRef([]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    try {
      window.localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch (storageError) {
      console.error("Unable to save selected theme:", storageError);
    }
  }, [isDark]);

  useEffect(() => {
    if (mode !== "verify" || timer <= 0) return undefined;
    const intervalId = window.setInterval(() => {
      setTimer((currentTimer) => Math.max(0, currentTimer - 1));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [mode, timer]);

  const clearMessages = () => {
    setError("");
    setEmailError("");
    setPasswordError("");
    setConfirmPasswordError("");
    setSuccessNotice("");
  };

  const goToLogin = () => {
    setMode("login");
    clearMessages();
    setCode(EMPTY_CODE);
    setResetToken("");
    setPassword("");
    setConfirmPassword("");
  };

  const handleBack = () => {
    clearMessages();
    if (mode === "login") {
      onShowRegister();
    } else if (mode === "verify") {
      setMode("forgot");
    } else if (mode === "reset") {
      setMode("verify");
    } else {
      setMode("login");
    }
  };

  const handleClose = () => {
    if (mode === "login") {
      onShowRegister();
    } else {
      goToLogin();
    }
  };

  const validateEmail = () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setEmailError("Enter a valid e-mail address.");
      return "";
    }
    setEmailError("");
    return normalizedEmail;
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    clearMessages();
    const normalizedEmail = validateEmail();
    if (!normalizedEmail || !password) {
      if (!password) setPasswordError("Password is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: normalizedEmail, password }),
      });
      onLogin(result);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestReset = async (event) => {
    event.preventDefault();
    clearMessages();
    const normalizedEmail = validateEmail();
    if (!normalizedEmail) return;

    setIsSubmitting(true);
    try {
      await apiRequest("/auth/password-reset-requests", {
        method: "POST",
        body: JSON.stringify({ email: normalizedEmail }),
      });
      setEmail(normalizedEmail);
      setCode(EMPTY_CODE);
      setTimer(30);
      setMode("verify");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCodeChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const nextCode = [...code];
    nextCode[index] = value.slice(-1);
    setCode(nextCode);
    setError("");
    if (value && index < nextCode.length - 1) {
      codeInputRefs.current[index + 1]?.focus();
    }
  };

  const handleCodeKeyDown = (index, event) => {
    if (event.key === "Backspace" && !code[index] && index > 0) {
      codeInputRefs.current[index - 1]?.focus();
    }
  };

  const handleCodePaste = (event) => {
    const pastedCode = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pastedCode) return;
    event.preventDefault();
    setCode([...pastedCode, ...Array(6 - pastedCode.length).fill("")]);
    codeInputRefs.current[Math.min(pastedCode.length, 5)]?.focus();
  };

  const handleVerifyCode = async (event) => {
    event.preventDefault();
    clearMessages();
    const enteredCode = code.join("");
    if (enteredCode.length !== 6) {
      setError("Enter the complete 6-digit code.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await apiRequest("/auth/password-reset-requests/verify", {
        method: "POST",
        body: JSON.stringify({ email, code: enteredCode }),
      });
      if (!result?.resetToken) {
        throw new Error("The password reset API returned an invalid response.");
      }
      setResetToken(result.resetToken);
      setMode("reset");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    if (timer > 0 || isSubmitting) return;
    clearMessages();
    setIsSubmitting(true);
    try {
      await apiRequest("/auth/password-reset-requests", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setCode(EMPTY_CODE);
      setTimer(30);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    clearMessages();
    if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await apiRequest("/auth/password-reset", {
        method: "POST",
        body: JSON.stringify({ resetToken, newPassword: password }),
      });
      setSuccessNotice(result?.message || "Password updated. You can now sign in.");
      setPassword("");
      setConfirmPassword("");
      setMode("login");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderLogin = () => (
    <section className={AUTH_CARD_CLASS}>
      <div className={AUTH_CONTENT_CLASS}>
        <StepHeading title="Log In">Sign in into your account</StepHeading>

        {notice && (
          <p className="-mt-3 mb-2 w-full rounded-xl bg-emerald-500/10 p-2 text-center text-xs text-emerald-700 dark:text-emerald-300">
            {notice}
          </p>
        )}
        {(successNotice || error) && (
          <p
            className={`-mt-3 mb-2 w-full rounded-xl p-2 text-center text-xs ${
              error
                ? "bg-red-500/10 text-red-600 dark:text-red-300"
                : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
            }`}
            role={error ? "alert" : "status"}
          >
            {error || successNotice}
          </p>
        )}

        <form className="my-auto flex w-[329px] max-w-full flex-col gap-1.5" onSubmit={handleLogin} noValidate>
          <AuthField
            autoComplete="email"
            error={emailError}
            id="login-email"
            label="E-mail"
            placeholder="alex.morgan@gmail.com"
            onValueChange={(value) => {
              setEmail(value);
              setEmailError("");
            }}
            type="email"
            value={email}
          />
          <AuthField
            autoComplete="current-password"
            error={passwordError}
            id="login-password"
            label="Password"
            placeholder="••••••"
            onValueChange={(value) => {
              setPassword(value);
              setPasswordError("");
            }}
            type="password"
            value={password}
          />
          <button
            className="self-center -mt-5 cursor-pointer border-0 bg-transparent text-[14px] text-ink underline dark:text-white"
            onClick={() => {
              clearMessages();
              setMode("forgot");
            }}
            type="button"
          >
            Forgot Password
          </button>
          <div className="absolute inset-x-0 bottom-10 flex h-[86px] flex-col items-center justify-start">
            <PrimaryButton disabled={isSubmitting} type="submit">
              {isSubmitting ? "SIGNING IN..." : "JOIN"}
            </PrimaryButton>
            <p className="mt-2 text-center text-[15px] font-normal text-ink dark:text-white">
              Don&apos;t you have an account?{" "}
              <button
                className="cursor-pointer border-0 bg-transparent font-[inherit] underline"
                onClick={onShowRegister}
                type="button"
              >
                Create
              </button>
            </p>
          </div>
        </form>
      </div>
    </section>
  );

  const renderForgotPassword = () => (
    <section className={AUTH_CARD_CLASS}>
      <div className={AUTH_CONTENT_CLASS}>
        <StepHeading title="Forgot Password">
          In case that you forgot your password. Don&apos;t worry!
        </StepHeading>
        {error && <p className="-mt-3 mb-2 text-center text-sm text-danger" role="alert">{error}</p>}

        <form className="my-auto flex w-[329px] max-w-full flex-col gap-1.5" onSubmit={handleRequestReset} noValidate>
          <AuthField
            autoComplete="email"
            error={emailError}
            id="reset-email"
            label="Enter your E-mail"
            placeholder="alex.morgan@gmail.com"
            onValueChange={(value) => {
              setEmail(value);
              setEmailError("");
            }}
            type="email"
            value={email}
          />
          <div className="absolute inset-x-0 bottom-10 flex h-[86px] flex-col items-center justify-start">
            <PrimaryButton disabled={isSubmitting} type="submit">
              {isSubmitting ? "SENDING..." : "VERIFY"}
            </PrimaryButton>
            <p className="mt-2 text-center text-[15px] font-normal text-ink dark:text-white">
              Do you have an account?{" "}
              <button
                className="cursor-pointer border-0 bg-transparent font-[inherit] underline"
                onClick={goToLogin}
                type="button"
              >
                Sign In
              </button>
            </p>
          </div>
        </form>
      </div>
    </section>
  );

  const renderVerification = () => (
    <section className={AUTH_CARD_CLASS}>
      <div className={AUTH_CONTENT_CLASS}>
        <StepHeading title="Almost There">
          Please enter the 6-digit code sent to your email for verification.
        </StepHeading>
        <form className="flex w-full flex-1 flex-col items-center" onSubmit={handleVerifyCode}>
          <div className="my-auto flex w-full flex-col items-center justify-center">
            <p className="mb-4 text-[15px] font-medium text-ink dark:text-white">{email}</p>
            <div className="mb-2.5 flex justify-center gap-2.5">
              {code.map((digit, index) => (
                <input
                  aria-label={`Verification digit ${index + 1}`}
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  className={`box-border size-[57px] rounded-[5px] border bg-[#f4f4f4] text-center text-[28px] font-medium text-ink outline-none focus:border-brand-pink dark:border-white/[0.08] dark:bg-dark-surface dark:text-white ${
                    error ? "border-danger" : "border-[#e8e6ea]"
                  }`}
                  inputMode="numeric"
                  key={index}
                  maxLength={1}
                  onChange={(event) => handleCodeChange(index, event.target.value)}
                  onKeyDown={(event) => handleCodeKeyDown(index, event)}
                  onPaste={index === 0 ? handleCodePaste : undefined}
                  ref={(element) => {
                    codeInputRefs.current[index] = element;
                  }}
                  value={digit}
                />
              ))}
            </div>
            {error && <p className="mb-1 text-center text-[13px] text-danger" role="alert">{error}</p>}
            <p className="text-center text-[13px] font-normal text-muted dark:text-white/70">
              Request a new code in 00:{timer < 10 ? `0${timer}` : timer}s
            </p>
          </div>
          <div className="absolute inset-x-0 bottom-10 flex h-[86px] flex-col items-center justify-start">
            <PrimaryButton disabled={isSubmitting} type="submit">
              {isSubmitting ? "VERIFYING..." : "RESET PASSWORD"}
            </PrimaryButton>
            <p className="mt-2 text-center text-[15px] font-normal text-ink dark:text-white">
              Didn&apos;t receive any code?{" "}
              <button
                className="cursor-pointer border-0 bg-transparent font-[inherit] underline disabled:cursor-default disabled:opacity-50"
                disabled={timer > 0 || isSubmitting}
                onClick={handleResendCode}
                type="button"
              >
                Resend Again
              </button>
            </p>
          </div>
        </form>
      </div>
    </section>
  );

  const renderNewPassword = () => (
    <section className={AUTH_CARD_CLASS}>
      <div className={AUTH_CONTENT_CLASS}>
        <StepHeading title="NEW PASSWORD">Please create your new password!</StepHeading>
        {error && <p className="-mt-3 mb-2 text-center text-sm text-danger" role="alert">{error}</p>}

        <form className="my-auto flex w-[329px] max-w-full flex-col gap-1.5" onSubmit={handleResetPassword} noValidate>
          <AuthField
            autoComplete="new-password"
            error={passwordError}
            id="new-password"
            label="Password"
            placeholder="••••••••"
            onValueChange={(value) => {
              setPassword(value);
              setPasswordError("");
            }}
            type="password"
            value={password}
          />
          <AuthField
            autoComplete="new-password"
            error={confirmPasswordError}
            id="confirm-new-password"
            label="Confirm password"
            placeholder="••••••••"
            onValueChange={(value) => {
              setConfirmPassword(value);
              setConfirmPasswordError("");
            }}
            type="password"
            value={confirmPassword}
          />
          <div className="absolute inset-x-0 bottom-10 flex h-[86px] flex-col items-center justify-start">
            <PrimaryButton disabled={isSubmitting} type="submit">
              {isSubmitting ? "UPDATING..." : "RESET PASSWORD"}
            </PrimaryButton>
            <p className="mt-2 text-center text-[15px] font-normal text-ink dark:text-white">
              Don&apos;t you have an account?{" "}
              <button
                className="cursor-pointer border-0 bg-transparent font-[inherit] underline"
                onClick={onShowRegister}
                type="button"
              >
                Create
              </button>
            </p>
          </div>
        </form>
      </div>
    </section>
  );

  const activeScreen =
    mode === "login"
      ? renderLogin()
      : mode === "forgot"
        ? renderForgotPassword()
        : mode === "verify"
          ? renderVerification()
          : renderNewPassword();

  return (
    <main
      className={`relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#fff] bg-[image:radial-gradient(circle_at_100%_0%,rgba(255,129,62,0.35)_0%,transparent_55%),radial-gradient(circle_at_0%_100%,rgba(255,127,192,0.4)_0%,transparent_55%)] font-rubik text-ink dark:bg-[#05070a] dark:bg-[image:linear-gradient(225deg,rgba(255,127,192,0.5)_0%,transparent_50%),linear-gradient(45deg,rgba(255,129,62,0.75)_0%,transparent_60%)] dark:text-white ${isDark ? "dark" : ""}`}
    >
      <AuthHeader
        mode={mode}
        onBack={handleBack}
        onClose={handleClose}
      />
      {activeScreen}
    </main>
  );
}

export default LoginPage;
