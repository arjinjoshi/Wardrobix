import { useAuth } from "@clerk/react";
import { useAuthStore } from "./store";
import { useEffect } from "react";
import { getMe, syncUser } from "./api";
import { setApiTokenGetter } from "@/lib/api";

export function useBootstrapAuth() {
  const { isLoaded, isSignedIn, userId, getToken } = useAuth();
  const { setLoading, setUser, clearAuth, setError } = useAuthStore();

  useEffect(() => {
    setApiTokenGetter(async () => {
      const token = await getToken();
      return token ?? null;
    });
  }, [getToken]);

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn || !userId) {
      clearAuth();
      return;
    }

    // Ignore a result that arrives after the session has changed.
    let cancelled = false;

    async function run(sessionKey: string) {
      try {
        setLoading();

        await syncUser();
        const me = await getMe();

        if (!cancelled) setUser(me?.user ?? null, sessionKey);
      } catch (error) {
        const errMessage =
          error instanceof Error ? error.message : "Failed to load user";
        if (!cancelled) setError(errMessage, sessionKey);
      }
    }

    void run(userId);

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, userId, clearAuth, setError, setLoading, setUser]);
}
