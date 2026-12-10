import { useAuthSession } from "@/features/auth/useAuthSession";
import type { UserRole } from "@/lib/types";
import { Navigate, Outlet } from "react-router-dom";
import { Commonloader } from "../common/Loader";

type RoleGuardLayoutProps = {
  allow: UserRole[];
};

export function RoleGuardLayout({ allow }: RoleGuardLayoutProps) {
  const { isBootstrapped, user } = useAuthSession();

  if (!isBootstrapped) {
    return <Commonloader />;
  }

  if (!user) {
    return <Navigate to="/sign-in" replace />;
  }

  if (!allow.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
