// react
import { useEffect } from "react";

// @shared - apis
import usersApi from "@shared/apis/usersApi";

// @shared - services
import type { ApiError } from "@shared/services/apiClient";

// @shared - stores
import { useAuthStore } from "@shared/stores/useAuthStore";

export const AuthBootstrap = () => {
  // -- state --
  const hydrate = useAuthStore((state) => state.hydrate);
  const setLogin = useAuthStore((state) => state.setLogin);
  const logout = useAuthStore((state) => state.logout);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);

  // -- effects --
  useEffect(() => {
    console.log("[env]", { NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL });
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!accessToken || !refreshToken) {
      return;
    }

    let isActive = true;

    const validateSession = async () => {
      try {
        const user = await usersApi.getMe();
        if (!isActive) {
          return;
        }
        setLogin({ accessToken, refreshToken, user });
      } catch (error) {
        if (!isActive) {
          return;
        }
        const status = (error as ApiError).status;
        if (status === 401 || status === 403) {
          logout();
        }
      }
    };

    void validateSession();

    return () => {
      isActive = false;
    };
  }, [accessToken, refreshToken, setLogin, logout]);

  // -- render --
  return null;
};
