import { create } from "zustand";
import type { AppUser } from "@/lib/types";

type AuthStatus = "idle" | "loading" | "ready" | "error";

// Session key used when nobody is signed in.
export const GUEST_SESSION = "guest";

type AuthStore = {
  status: AuthStatus;
  // Which session the store was bootstrapped for: GUEST_SESSION or a Clerk
  // user id. A guest bootstrap must not count as ready for a signed-in user.
  bootstrappedFor: string | null;
  user: AppUser | null;
  error: string | null;

  setLoading: () => void;
  setUser: (user: AppUser | null, sessionKey: string) => void;
  setError: (message: string, sessionKey: string) => void;
  clearAuth: () => void;
};

export const useAuthStore = create<AuthStore>((set) => ({
  status: "idle",
  bootstrappedFor: null,
  user: null,
  error: null,
  setLoading: () =>
    set({
      status: "loading",
      bootstrappedFor: null,
      error: null,
    }),
  setUser: (user, sessionKey) =>
    set({
      status: "ready",
      bootstrappedFor: sessionKey,
      user,
      error: null,
    }),
  setError: (message, sessionKey) =>
    set({
      status: "error",
      bootstrappedFor: sessionKey,
      user: null,
      error: message,
    }),
  clearAuth: () =>
    set({
      status: "ready",
      bootstrappedFor: GUEST_SESSION,
      user: null,
      error: null,
    }),
}));
