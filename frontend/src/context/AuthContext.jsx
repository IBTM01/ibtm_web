import { createContext, useContext, useEffect, useState } from "react";

import { login as loginRequest, getCurrentUser, logout as logoutRequest, hasStoredToken, clearStoredToken } from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | authenticated | unauthenticated

  useEffect(() => {
    if (!hasStoredToken()) {
      setStatus("unauthenticated");
      return;
    }

    getCurrentUser()
      .then((data) => {
        setUser(data);
        setStatus("authenticated");
      })
      .catch(() => {
        // Token guardado já não é válido (sessão apagada no
        // backend, por exemplo) — limpa e trata como "por entrar".
        clearStoredToken();
        setStatus("unauthenticated");
      });
  }, []);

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

  // Chamado depois de trocar a palavra-passe com sucesso, para
  // tirar a bandeira "mustChangePassword" do utilizador em memória
  // sem precisar de ir buscar tudo outra vez ao backend.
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
