import { useContext, useEffect, useState } from "react";
import { AuthShellContext } from "./authShellContext";
import { AuthWaveCanvas } from "./AuthWaveCanvas";

const ORBITING_ORBS = [
  { id: "orange", className: "auth-orb-orange", delayX: "-14s", delayY: "-10s" },
  { id: "coral", className: "auth-orb-coral", delayX: "-2s", delayY: "-14s" },
  { id: "pink", className: "auth-orb-pink", delayX: "-6s", delayY: "-2s" },
  { id: "rose", className: "auth-orb-rose", delayX: "-10s", delayY: "-6s" },
];

function readInitialDarkTheme() {
  try {
    return window.localStorage.getItem("theme") === "dark";
  } catch (storageError) {
    console.error("Unable to load saved theme:", storageError);
    return false;
  }
}

export function AuthBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      <div className="auth-perimeter-mask absolute inset-0">
        <div className="auth-conic-ribbon absolute" />
      </div>
      {ORBITING_ORBS.map((orb) => (
        <div
          className="auth-orbit-x absolute inset-0"
          key={orb.id}
          style={{ animationDelay: orb.delayX }}
        >
          <div
            className="auth-orbit-y absolute inset-0"
            style={{ animationDelay: orb.delayY }}
          >
            <div className={`auth-orb absolute ${orb.className}`} />
          </div>
        </div>
      ))}
      <div className="auth-center-vignette absolute inset-0" />
    </div>
  );
}

export function AuthShell({ children }) {
  const [isDark, setIsDark] = useState(readInitialDarkTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    try {
      window.localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch (storageError) {
      console.error("Unable to save selected theme:", storageError);
    }
  }, [isDark]);

  const handleToggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  return (
    <AuthShellContext.Provider
      value={{
        hasShell: true,
        isDark,
        onToggleTheme: handleToggleTheme,
      }}
    >
      <main
        className={`relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#fff] font-rubik text-ink dark:bg-[#05070a] dark:text-white ${
          isDark ? "dark" : ""
        }`}
      >
        <AuthBackground />
        <AuthWaveCanvas isDark={isDark} />
        {children}
      </main>
    </AuthShellContext.Provider>
  );
}

export function EnsureAuthShell({ children }) {
  const shell = useContext(AuthShellContext);
  if (shell.hasShell) {
    return children;
  }
  return <AuthShell>{children}</AuthShell>;
}
