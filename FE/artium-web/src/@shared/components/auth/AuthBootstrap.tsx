// react
import { useEffect, useRef } from "react";

// @domains - auth
import { refreshMe, hydrateAuth } from "@domains/auth/services/authSession";
import { useAuthStore } from "@domains/auth/stores/useAuthStore";

export const AuthBootstrap = () => {
  // -- state --
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const didRefreshRef = useRef(false);

  // -- effects --
  useEffect(() => {
    hydrateAuth();
  }, [hydrateAuth]);

  useEffect(() => {
    if (!isHydrated || didRefreshRef.current || user) {
      return;
    }

    didRefreshRef.current = true;

    if (!accessToken || !refreshToken) {
      return;
    }

    void refreshMe();
  }, [isHydrated, user, accessToken, refreshToken, refreshMe]);

  // -- render --
  return null;
};
