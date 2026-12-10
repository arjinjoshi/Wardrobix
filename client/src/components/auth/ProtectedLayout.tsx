import { useAuthSession } from "@/features/auth/useAuthSession";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Commonloader } from "../common/Loader";

export function ProtectedLayout() {
  const { isLoaded, isSignedIn, isBootstrapped } = useAuthSession();
  const location = useLocation();

  if (!isLoaded || (isSignedIn && !isBootstrapped)) return <Commonloader />;

  if (!isSignedIn) {
    return (
      <Navigate
        to="/sign-in"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <Outlet />;
}
