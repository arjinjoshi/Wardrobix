import { useAuthSession } from "@/features/auth/useAuthSession";
import { Navigate, Outlet } from "react-router-dom";
import { Commonloader } from "../common/Loader";

// Pages only for signed-out visitors (sign-in, sign-up and their sub-steps).
export function PublicOnlyLayout() {
  const { isLoaded, isSignedIn } = useAuthSession();

  if (!isLoaded) return <Commonloader />;

  if (isSignedIn) return <Navigate to="/" replace />;

  return <Outlet />;
}
