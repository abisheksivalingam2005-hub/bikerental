import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children }) {
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    // Redirect to login page and remember the page user was trying to visit
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}
