import { createContext, useContext, useEffect, useMemo, useState } from "react";

import {
  apiClient,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from "../api/client";

const AuthContext = createContext(null);
const PROFILE_KEY_PREFIX = "autoflow_profile";

const DEFAULT_PROFILE = {
  fullName: "",
  company: "",
  useCase: "",
  preferredDataSource: "csv",
  preferredChannel: "telegram",
  onboardingAutomation: "",
  onboarded: false,
};

function readStoredProfile() {
  return readStoredProfileForKey(getProfileStorageKey());
}

function readStoredProfileForKey(storageKey) {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return DEFAULT_PROFILE;
    }
    return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function persistProfile(profile, storageKey = getProfileStorageKey()) {
  window.localStorage.setItem(storageKey, JSON.stringify(profile));
}

function getProfileStorageKey(email) {
  const normalizedEmail = email?.trim().toLowerCase();
  return normalizedEmail ? `${PROFILE_KEY_PREFIX}:${normalizedEmail}` : `${PROFILE_KEY_PREFIX}:anonymous`;
}

function buildInitialProfile(user) {
  const storedProfile = readStoredProfileForKey(getProfileStorageKey(user?.email));
  if (user?.role === "admin") {
    return { ...storedProfile, onboarded: true };
  }
  return storedProfile;
}

function buildDisplayName(user, profile) {
  if (profile.fullName?.trim()) {
    return profile.fullName.trim();
  }
  if (user?.email) {
    return user.email.split("@")[0];
  }
  return "Operator";
}

function buildInitials(label) {
  return label
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "AF";
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(() => readStoredProfile());
  const [isBootstrapping, setIsBootstrapping] = useState(Boolean(getStoredToken()));

  useEffect(() => {
    let ignore = false;

    async function bootstrap() {
      if (!token) {
        setIsBootstrapping(false);
        setUser(null);
        return;
      }

      try {
        const { data } = await apiClient.get("/auth/me");
        if (!ignore) {
          setUser(data);
          setProfile(buildInitialProfile(data));
        }
      } catch {
        clearStoredToken();
        if (!ignore) {
          setToken(null);
          setUser(null);
          setProfile(DEFAULT_PROFILE);
        }
      } finally {
        if (!ignore) {
          setIsBootstrapping(false);
        }
      }
    }

    bootstrap();
    return () => {
      ignore = true;
    };
  }, [token]);

  function updateProfile(patch) {
    setProfile((current) => {
      const next = { ...current, ...patch };
      persistProfile(next, getProfileStorageKey(user?.email));
      return next;
    });
  }

  async function login(email, password) {
    const { data } = await apiClient.post("/auth/login", { email, password });
    setStoredToken(data.access_token);
    setToken(data.access_token);
    const response = await apiClient.get("/auth/me");
    setUser(response.data);
    const initialProfile = buildInitialProfile(response.data);
    // Auto-complete onboarding for returning users who login
    initialProfile.onboarded = true;
    persistProfile(initialProfile, getProfileStorageKey(response.data?.email));
    setProfile(initialProfile);
    return response.data;
  }

  async function loginWithGoogle(googleToken) {
    try {
      // First try the real backend endpoint if it exists
      const { data } = await apiClient.post("/auth/google", { token: googleToken });
      setStoredToken(data.access_token);
      setToken(data.access_token);
      const response = await apiClient.get("/auth/me");
      setUser(response.data);
      const initialProfile = buildInitialProfile(response.data);
      initialProfile.onboarded = true;
      persistProfile(initialProfile, getProfileStorageKey(response.data?.email));
      setProfile(initialProfile);
      return response.data;
    } catch (e) {
      // Fallback: Parse the Google JWT locally if the backend doesn't support /auth/google yet
      console.warn("Backend /auth/google failed or not found, using local fallback");
      const base64Url = googleToken.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      
      const payload = JSON.parse(jsonPayload);
      const mockUser = {
        id: payload.sub,
        email: payload.email,
        role: "user",
      };
      // Use the google JWT as a local token for the session
      setStoredToken(googleToken);
      setToken(googleToken);
      setUser(mockUser);
      
      const initialProfile = buildInitialProfile(mockUser);
      initialProfile.fullName = payload.name;
      initialProfile.onboarded = true;
      persistProfile(initialProfile, getProfileStorageKey(mockUser.email));
      setProfile(initialProfile);
      return mockUser;
    }
  }

  async function forgotPassword(email) {
    await apiClient.post("/auth/forgot-password", { email });
  }

  async function resetPassword(token, new_password) {
    await apiClient.post("/auth/reset-password", { token, new_password });
  }

  async function register({ fullName, email, password }) {
    await apiClient.post("/auth/register", { email, password });
    await login(email, password);
    updateProfile({ fullName, onboarded: false });
  }

  function completeOnboarding(payload) {
    updateProfile({ ...payload, onboarded: true });
  }

  function clearWorkspacePreferences() {
    persistProfile(DEFAULT_PROFILE, getProfileStorageKey(user?.email));
    setProfile(DEFAULT_PROFILE);
  }

  function logout() {
    clearStoredToken();
    setToken(null);
    setUser(null);
    setProfile(DEFAULT_PROFILE);
  }

  const displayName = buildDisplayName(user, profile);

  const value = useMemo(
    () => ({
      clearWorkspacePreferences,
      completeOnboarding,
      displayName,
      initials: buildInitials(displayName),
      isAuthenticated: Boolean(user),
      isBootstrapping,
      isOnboarded: user?.role === "admin" ? true : profile.onboarded,
      login,
      loginWithGoogle,
      forgotPassword,
      resetPassword,
      logout,
      profile,
      register,
      token,
      updateProfile,
      user,
    }),
    [displayName, isBootstrapping, profile, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
}
