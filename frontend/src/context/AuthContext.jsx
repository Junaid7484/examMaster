import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

const getResponseData = (response) => {
  return response.data?.data || response.data;
};

export const AuthProvider = ({ children }) => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStudent = async () => {
      const token = sessionStorage.getItem("examMasterToken");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");
        const data = getResponseData(response);

        setStudent(data.student || null);
      } catch (error) {
        sessionStorage.removeItem("examMasterToken");
        setStudent(null);
      } finally {
        setLoading(false);
      }
    };

    loadStudent();
  }, []);

  const register = async (formData) => {
    const response = await api.post("/auth/register", formData);
    const data = getResponseData(response);

    if (!data.token || !data.student) {
      throw new Error("Invalid registration response from server.");
    }

    sessionStorage.setItem("examMasterToken", data.token);
    setStudent(data.student);

    return data;
  };

  const login = async (formData) => {
    const response = await api.post("/auth/login", formData);
    const data = getResponseData(response);

    if (!data.token || !data.student) {
      throw new Error("Invalid login response from server.");
    }

    sessionStorage.setItem("examMasterToken", data.token);
    setStudent(data.student);

    return data;
  };

  // Update logged-in student profile
  const updateProfile = async (profileData) => {
    const response = await api.patch("/auth/me", profileData);
    const data = getResponseData(response);

    if (!data.student) {
      throw new Error("Invalid profile response from server.");
    }

    setStudent(data.student);

    return data;
  };

  const logout = () => {
    sessionStorage.removeItem("examMasterToken");
    setStudent(null);
  };

  return (
    <AuthContext.Provider
      value={{
        student,
        loading,
        register,
        login,
        logout,
        updateProfile,
        isAuthenticated: Boolean(student),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
