import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { apiRequest } from "../services/api";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const loadUser = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await apiRequest("GET", "/auth/me");
      setUser(data.user);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const signUp = async (details) => {
    const data = await apiRequest("POST", "/auth/signup", details);
    setUser(data.user);
  };

  const signIn = async (login, password) => {
    const data = await apiRequest("POST", "/auth/login", { login, password });
    setUser(data.user);
  };

  const signOut = async () => {
    await apiRequest("POST", "/auth/logout");
    setUser(null);
  };

  const changePassword = async (details) => {
    const data = await apiRequest("POST", "/auth/change-password", details);
    setUser(data.user);
  };

  const value = {
    user,
    isLoading,
    loadError,
    loadUser,
    signUp,
    signIn,
    signOut,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
