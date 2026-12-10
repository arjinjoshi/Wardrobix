import { useAuth } from "@clerk/react";
import { GUEST_SESSION, useAuthStore } from "./store";

/**
 * Clerk state plus our own bootstrap state, for the current session only.
 * `isBootstrapped` is true once the store has been bootstrapped for the
 * session Clerk reports right now (the guest, or this signed-in user), so it
 * stays false in the gap between a guest signing in and the user being synced.
 */
export function useAuthSession() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const bootstrappedFor = useAuthStore((state) => state.bootstrappedFor);
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);

  const sessionKey = isSignedIn ? userId : GUEST_SESSION;
  const isBootstrapped =
    Boolean(isLoaded) &&
    status !== "loading" &&
    bootstrappedFor !== null &&
    bootstrappedFor === sessionKey;

  return {
    isLoaded: Boolean(isLoaded),
    isSignedIn: Boolean(isSignedIn),
    isBootstrapped,
    status,
    user,
  };
}
