import { createContext, useCallback, useContext, useEffect, useState } from "react";
import authApi from "../api/authApi.js";
import userApi from "../api/userApi.js";
import { STORAGE_KEYS } from "../utils/constants.js";

const AuthContext = createContext(null);

function persistAuth(user, accessToken, refreshToken) {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
  localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
}

function clearPersistedAuth() {
  localStorage.removeItem(STORAGE_KEYS.USER);
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(
    () => localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN) || null
  );
  const [refreshToken, setRefreshToken] = useState(
    () => localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN) || null
  );
  const [loading, setLoading] = useState(true);

  const applyAuth = useCallback((userData, tokens) => {
    setUser(userData);
    setAccessToken(tokens.access_token);
    setRefreshToken(tokens.refresh_token);
    persistAuth(userData, tokens.access_token, tokens.refresh_token);
  }, []);

  const fetchProfile = useCallback(async () => {
    const response = await userApi.getProfile();
    const profile = response.data.data;
    setUser(profile);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(profile));
    return profile;
  }, []);

  useEffect(() => {
    const restoreSession = async () => {
      const storedToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        await fetchProfile();
      } catch {
        clearPersistedAuth();
        setUser(null);
        setAccessToken(null);
        setRefreshToken(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, [fetchProfile]);

  const register = useCallback(
    async (payload) => {
      const response = await authApi.register(payload);
      const { user: userData, access_token, refresh_token } = response.data.data;
      applyAuth(userData, { access_token, refresh_token });
      return userData;
    },
    [applyAuth]
  );

  const login = useCallback(
    async (payload) => {
      const response = await authApi.login(payload);
      const { user: userData, access_token, refresh_token } = response.data.data;
      applyAuth(userData, { access_token, refresh_token });
      return userData;
    },
    [applyAuth]
  );

  const logout = useCallback(async () => {
    try {
      if (accessToken) {
        await authApi.logout();
      }
    } catch {
      // Stateless logout — clear client session regardless
    } finally {
      setUser(null);
      setAccessToken(null);
      setRefreshToken(null);
      clearPersistedAuth();
    }
  }, [accessToken]);

  const refreshAccessToken = useCallback(async () => {
    const storedRefreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    if (!storedRefreshToken) {
      throw new Error("No refresh token available");
    }

    const response = await authApi.refreshToken(storedRefreshToken);
    const newAccessToken = response.data.data.access_token;
    setAccessToken(newAccessToken);
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, newAccessToken);
    return newAccessToken;
  }, []);

  const updateProfile = useCallback(
    async (payload) => {
      const response = await userApi.updateProfile(payload);
      const updatedUser = response.data.data;
      setUser(updatedUser);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      return updatedUser;
    },
    []
  );

  const value = {
    user,
    accessToken,
    refreshToken,
    isAuthenticated: Boolean(accessToken),
    loading,
    register,
    login,
    logout,
    refreshAccessToken,
    fetchProfile,
    updateProfile,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }
  return context;
}
