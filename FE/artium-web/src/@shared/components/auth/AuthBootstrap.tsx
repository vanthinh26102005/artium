// react
import { useEffect } from "react";

// @shared - apis
import usersApi from "@shared/apis/usersApi";

// @shared - stores
import { useAuthStore } from "@shared/stores/useAuthStore";

export const AuthBootstrap = () => {
  // -- state --
  const hydrate = useAuthStore((state) => state.hydrate);
  const setSession = useAuthStore((state) => state.setSession);
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);

  // -- effects --
  useEffect(() => {
    console.log("[env]", { NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL });
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!accessToken || !refreshToken || user) {
      return;
    }

    let isActive = true;

    const validateSession = async () => {
      try {
        const user = await usersApi.getMe();
        if (!isActive) {
          return;
        }
        if (!user || (!user.id && !user.email)) {
          return;
        }
        setSession({ accessToken, refreshToken, user });
      } catch (error) {
        if (!isActive) {
          return;
        }
      }
    };

    void validateSession();

    return () => {
      isActive = false;
    };
  }, [accessToken, refreshToken, user, setSession]);

  // -- render --
  return null;
};
