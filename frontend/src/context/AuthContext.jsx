import { createContext, useContext, useEffect, useState } from "react";

import { login as loginRequest, getCurrentUser, logout as logoutRequest, hasStoredToken, clearStoredToken } from "../api/auth";
import { TOKEN_KEY, EXPIRED_EVENT, ACTIVITY_EVENT, isIdle, markActivity } from "../api/session";

const ACTIVITY_EVENTS = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart", ACTIVITY_EVENT];
const PING_INTERVAL_MS = 15 * 1000;

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (!hasStoredToken()) {
      setStatus("unauthenticated");
      return;
    }

    if (isIdle()) {
      logoutRequest().catch(() => {});
      setStatus("unauthenticated");
      return;
    }

    getCurrentUser()
      .then((data) => {
        setUser(data);
        setStatus("authenticated");
      })
      .catch(() => {
        clearStoredToken();
        setStatus("unauthenticated");
      });
  }, []);

  useEffect(() => {
    const end = () => {
      setUser(null);
      setStatus("unauthenticated");
    };
    // outro separador terminou ou substituiu a sessão
    const onStorage = (event) => {
      if (event.key !== TOKEN_KEY && event.key !== null) return;
      if (!hasStoredToken()) end();
      else getCurrentUser().then(setUser).catch(() => {});
    };

    window.addEventListener(EXPIRED_EVENT, end);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EXPIRED_EVENT, end);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  // 10 minutos sem actividade terminam a sessão
  useEffect(() => {
    if (status !== "authenticated") return undefined;

    let lastPing = Date.now();
    let expired = false;

    const expire = () => {
      if (expired) return;
      expired = true;
      logoutRequest()
        .catch(() => {})
        .finally(() => {
          setUser(null);
          setStatus("unauthenticated");
        });
    };

    const onActivity = () => {
      if (expired || !hasStoredToken()) return;
      if (isIdle()) {
        expire();
        return;
      }
      markActivity();
      // mantém a sessão viva no servidor enquanto há actividade
      if (Date.now() - lastPing > PING_INTERVAL_MS) {
        lastPing = Date.now();
        getCurrentUser().catch(() => {});
      }
    };

    const check = () => {
      if (hasStoredToken() && isIdle()) expire();
    };

    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, onActivity, true));
    document.addEventListener("visibilitychange", check);
    const timer = window.setInterval(check, 5000);

    return () => {
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, onActivity, true));
      document.removeEventListener("visibilitychange", check);
      window.clearInterval(timer);
    };
  }, [status]);

  const login = (loginCode, password) =>
    loginRequest(loginCode, password).then((loggedInUser) => {
      setUser(loggedInUser);
      setStatus("authenticated");
      return loggedInUser;
    });

  const logout = () =>
    logoutRequest().finally(() => {
      setUser(null);
      setStatus("unauthenticated");
    });

  const markPasswordChanged = () => {
    setUser((current) => (current ? { ...current, mustChangePassword: false } : current));
  };

  return (
    <AuthContext.Provider value={{ user, status, login, logout, markPasswordChanged }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
