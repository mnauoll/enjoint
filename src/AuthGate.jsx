import { useEffect, useState } from "react";
import { ApiError, apiRequest } from "./api";
import { addNotification } from "./notifications";
import App from "./App";
import LoginPage from "./pages/LoginPage";
import Register from "./pages/Register";

const ACCESS_TOKEN_KEY = "enjoint_access_token";

function AuthGate() {
  const [initialToken] = useState(() =>
    window.sessionStorage.getItem(ACCESS_TOKEN_KEY),
  );
  const [accessToken, setAccessToken] = useState(initialToken);
  const [user, setUser] = useState(null);
  const [view, setView] = useState(initialToken ? "checking" : "register");
  const [authNotice, setAuthNotice] = useState("");
  const [restoreError, setRestoreError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!initialToken) return;

    let isActive = true;

    apiRequest("/auth/me", { token: initialToken })
      .then((currentUser) => {
        if (isActive) {
          setUser(currentUser);
          setView("app");
        }
      })
      .catch((error) => {
        if (!isActive) return;

        if (error instanceof ApiError && error.status === 401) {
          window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
          setAccessToken(null);
          setUser(null);
          setAuthNotice("Your session has expired. Please sign in again.");
          setView("login");
          return;
        }

        setRestoreError(error.message);
        setView("error");
      });

    return () => {
      isActive = false;
    };
  }, [initialToken, retryCount]);

  const startSession = (authResponse) => {
    window.sessionStorage.setItem(ACCESS_TOKEN_KEY, authResponse.access_token);
    setAccessToken(authResponse.access_token);
    setUser(authResponse.user);
    setAuthNotice("");
    setView("app");
  };

  const handleRegistered = (authResponse) => {
    addNotification(authResponse.user, {
      kind: "account",
      title: "Your account was created",
      detail: authResponse.user?.username
        ? `Welcome, ${authResponse.user.username}`
        : "Welcome to Enjoint",
    });
    startSession(authResponse);
  };

  const handleLoggedIn = startSession;

  const handleSessionEnded = (message) => {
    window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    setAccessToken(null);
    setUser(null);
    setAuthNotice(message);
    setView("login");
  };

  if (view === "checking") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fff] font-rubik text-ink dark:bg-[#05070a] dark:text-white">
        Checking your session...
      </main>
    );
  }

  if (view === "error") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#fff] px-6 font-rubik text-ink dark:bg-[#05070a] dark:text-white">
        <p role="alert" className="text-center">
          Could not check your session: {restoreError}
        </p>
        <button
          type="button"
          className="rounded-full bg-brand-pink px-5 py-3 text-white"
          onClick={() => {
            setRestoreError("");
            setView("checking");
            setRetryCount((count) => count + 1);
          }}
        >
          Retry
        </button>
      </main>
    );
  }

  if (view === "register") {
    return (
      <Register
        onRegistered={handleRegistered}
        onShowLogin={() => setView("login")}
      />
    );
  }

  if (view === "login") {
    return (
      <LoginPage
        notice={authNotice}
        onLogin={handleLoggedIn}
        onShowRegister={() => {
          setAuthNotice("");
          setView("register");
        }}
      />
    );
  }

  return (
    <App
      accessToken={accessToken}
      onSessionEnded={handleSessionEnded}
      onUserUpdated={setUser}
      user={user}
    />
  );
}

export default AuthGate;
