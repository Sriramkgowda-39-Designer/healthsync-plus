import { useEffect } from "react";
import { RouterProvider, useNavigate } from "react-router";
import { router } from "./routes";
import { Toaster } from "sonner";
import { isTokenExpired } from "./api";

function TokenGuard() {
  useEffect(() => {
    const path = window.location.pathname;
    if (path !== "/login" && path !== "/register" && isTokenExpired()) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
  }, []);
  return null;
}

export default function App() {
  return (
    <>
      <TokenGuard />
      <RouterProvider router={router} />
      <Toaster position="top-right" richColors />
    </>
  );
}