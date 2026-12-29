import { useEffect, useState } from "react";
import { ApiError, apiRequest } from "./api";
import {
  saveFacebookProfile,
  withFacebookProfile,
} from "./data/profileStore";
import { addNotification } from "./notifications";
import App from "./App";
import { AuthShell } from "./components/auth/AuthShell";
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
          setUser(withFacebookProfile(currentUser));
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
    const nextUser = withFacebookProfile(authResponse.user);
    if (nextUser?.facebookHandle) {
      saveFacebookProfile(nextUser, nextUser);
    }
    setUser(nextUser);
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

  if (view === "app") {
    return (
      <App
        accessToken={accessToken}
        onSessionEnded={handleSessionEnded}
        onUserUpdated={setUser}
        user={user}
      />
    );
  }

  return (
    <AuthShell>
      {view === "checking" && (
        <div className="relative z-10">Checking your session...</div>
      )}

      {view === "error" && (
        <div className="relative z-10 flex flex-col items-center justify-center gap-4 px-6">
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
        </div>
      )}

      {view === "register" && (
        <Register
          onRegistered={handleRegistered}
          onShowLogin={() => setView("login")}
        />
      )}

      {view === "login" && (
        <LoginPage
          notice={authNotice}
          onLogin={handleLoggedIn}
          onShowRegister={() => {
            setAuthNotice("");
            setView("register");
          }}
        />
      )}
    </AuthShell>
  );
}

export default AuthGate;
