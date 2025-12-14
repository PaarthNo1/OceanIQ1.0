import { useSelector } from "react-redux";
import { Navigate } from "react-router";

export default function ProtectedRoute({ children }) {
  const isAuth = useSelector((state) => state.auth.isAuthenticated);
  const rehydrated = useSelector((state) => state._persist?.rehydrated);

  if (!rehydrated) return null;

  return isAuth ? children : <Navigate to="/signin" replace />;
}
