import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { authService } from "../services/authService";

export default function PublicRoute() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let active = true;

    const checkAuthentication = async () => {
      try {
        await authService.getMe();

        if (active) {
          setStatus("authenticated");
        }
      } catch (error) {
        if (active) {
          setStatus("unauthenticated");
        }
      }
    };

    checkAuthentication();

    return () => {
      active = false;
    };
  }, []);

  if (status === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F3F6FC]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />

          <p className="mt-4 text-gray-500 text-sm">
            Checking authentication...
          </p>
        </div>
      </div>
    );
  }

  if (status === "authenticated") {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}