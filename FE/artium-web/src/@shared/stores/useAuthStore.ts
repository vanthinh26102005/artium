// third-party
import { create } from "zustand";

// @shared - types
import type { LoginResponse, UserPayload } from "@shared/types/auth";

const ACCESS_TOKEN_KEY = "artium.auth.accessToken";
const REFRESH_TOKEN_KEY = "artium.auth.refreshToken";
const USER_KEY = "artium.auth.user";

type AuthState = {
  user: UserPayload | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setSession: (payload: LoginResponse) => void;
  setAccessToken: (token: string | null) => void;
  clearSession: () => void;
  hydrate: () => void;
};

const isBrowser = () => typeof window !== "undefined";

const readUserFromStorage = () => {
  if (!isBrowser()) {
    return null;
  }

  const rawUser = window.localStorage.getItem(USER_KEY);
  if (!rawUser) {
    return null;
  }

  try {
    return JSON.parse(rawUser) as UserPayload;
  } catch {
    return null;
  }
};

const setStorageItem = (key: string, value: string | null) => {
  if (!isBrowser()) {
    return;
  }

  if (value === null) {
    window.localStorage.removeItem(key);
    return;
  }

  window.localStorage.setItem(key, value);
};

const setUserInStorage = (user: UserPayload | null) => {
  if (!isBrowser()) {
    return;
  }

  if (!user) {
    window.localStorage.removeItem(USER_KEY);
    return;
  }

  try {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    window.localStorage.removeItem(USER_KEY);
  }
};

const getAuthState = (user: UserPayload | null, accessToken: string | null) =>
  Boolean(user && accessToken);

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  setSession: (payload) => {
    const { accessToken, refreshToken, user } = payload;
    const isAuthenticated = getAuthState(user, accessToken);

    setStorageItem(ACCESS_TOKEN_KEY, accessToken);
    setStorageItem(REFRESH_TOKEN_KEY, refreshToken);
    setUserInStorage(user);

    set({ user, accessToken, refreshToken, isAuthenticated });
  },
  setAccessToken: (token) => {
    const user = get().user;
    const isAuthenticated = getAuthState(user, token);

    setStorageItem(ACCESS_TOKEN_KEY, token);
    set({ accessToken: token, isAuthenticated });
  },
  clearSession: () => {
    setStorageItem(ACCESS_TOKEN_KEY, null);
    setStorageItem(REFRESH_TOKEN_KEY, null);
    setUserInStorage(null);
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
  },
  hydrate: () => {
    if (!isBrowser()) {
      return;
    }

    const accessToken = window.localStorage.getItem(ACCESS_TOKEN_KEY);
    const refreshToken = window.localStorage.getItem(REFRESH_TOKEN_KEY);
    const user = readUserFromStorage();
    const isAuthenticated = getAuthState(user, accessToken);

    set({ user, accessToken, refreshToken, isAuthenticated });
  },
}));

export type { AuthState };
