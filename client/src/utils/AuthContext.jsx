import React, { createContext, useContext, useEffect, useState } from "react";
import { Login, Register, UpdateProfile } from "../api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("visioncraft-user") || "null");
    } catch (error) {
      localStorage.removeItem("visioncraft-user");
      return null;
    }
  });

  const saveSession = (response) => {
    localStorage.setItem("visioncraft-token", response.token);
    localStorage.setItem("visioncraft-user", JSON.stringify(response.user));
    setUser(response.user);
  };

  const signIn = async (credentials) => {
    const { data } = await Login(credentials);
    saveSession(data);
  };

  const signUp = async (details) => {
    const { data } = await Register(details);
    saveSession(data);
  };

  const updateProfile = async (details) => {
    const { data } = await UpdateProfile(details);
    saveSession(data);
  };

  const signOut = () => {
    localStorage.removeItem("visioncraft-token");
    localStorage.removeItem("visioncraft-user");
    setUser(null);
  };

  useEffect(() => {
    const handleBlockedAccount = () => {
      localStorage.removeItem("visioncraft-token");
      localStorage.removeItem("visioncraft-user");
      setUser(null);
    };

    window.addEventListener("visioncraft:account-blocked", handleBlockedAccount);
    return () =>
      window.removeEventListener(
        "visioncraft:account-blocked",
        handleBlockedAccount
      );
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, signIn, signUp, updateProfile, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
