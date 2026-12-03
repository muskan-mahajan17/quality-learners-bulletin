import { Navigate } from "react-router-dom";
import { getLoggedInUser, hasRole, isAdminRole } from "./utils/rbac";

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
    if (!hasRole(user, ...allowedList)) {
      return <Navigate to={isAdminRole(user) ? "/admin-dashboard" : "/"} replace />;
    }
  }

  return children;
}

export default ProtectedRoute;
