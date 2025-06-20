import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuthContext } from "../pages/CheckAuth/useAuthContext";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuthContext();
  const location = useLocation();

  const isEvents = location.pathname === "/events";
  
  const isEventId = /^\/events\/[^/]+$/.test(location.pathname);

  if (!isAuthenticated && !(isEvents || isEventId)) {
    return <Navigate to="/events" replace />;
  }

  return children;
};

export default ProtectedRoute;
