import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../../token/refresh";

type Props = {
  children: React.ReactNode;
};

const AdminRoute: React.FC<Props> = ({ children }) => {
  const [allowed, setAllowed] = useState<null | boolean>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const resp = await api.get("/api/Profile");
        const userTypes = resp.data?.userTypes;
        setAllowed(Array.isArray(userTypes) && userTypes.length === 0);
      } catch (e) {
        setAllowed(false);
      }
    };
    fetchProfile();
  }, []);

  if (allowed === null) return null;

  return allowed ? <>{children}</> : <Navigate to="/events" replace />;
};

export default AdminRoute;
