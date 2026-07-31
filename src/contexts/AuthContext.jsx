import React, { createContext, useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          const res = await api.get("/auth/me");
          setUser(res.data.user);
        }
      } catch {
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (username, password) => {
    try {
      const res = await api.post("/auth/login", { username, password });
      localStorage.setItem("token", res.data.token);
      setUser(res.data.user);
      toast.success("Logged in successfully!");
      return res.data.user;
    } catch (err) {
      toast.error(err?.response?.data?.message || "Login failed");
      throw err;
    }
  };

  const signup = async (payload) => {
    try {
      const res = await api.post("/auth/signup", payload);
      localStorage.setItem("token", res.data.token);
      setUser(res.data.user);
      toast.success("Account created! " + (res.data.user.isActive ? "" : "Pending admin approval."));
      return res.data;
    } catch (err) {
      toast.error(err?.response?.data?.message || "Signup failed");
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    toast.info("Logged out");
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);