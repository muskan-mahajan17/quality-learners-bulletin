import { Navigate } from "react-router-dom";
import { getLoggedInUser, isAdminRole, normalizeRole } from "./utils/rbac";

function ProtectedRoute({ children, allowedRole }) {
  const token =
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const user = getLoggedInUser();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole) {
    const allowedList = Array.isArray(allowedRole) ? allowedRole : [allowedRole];
    const normalizedAllowed = allowedList.map(normalizeRole);
    const userRole = normalizeRole(user.role);

    if (!normalizedAllowed.includes(userRole)) {
      return <Navigate to={isAdminRole(userRole) ? "/admin-dashboard" : "/"} replace />;
    }
  }

  return children;
}

export default ProtectedRoute;
