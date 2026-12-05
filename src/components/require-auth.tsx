"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthToken } from "@/lib/auth/session";

type RequireAuthProps = {
  children: React.ReactNode;
};

export function RequireAuth({ children }: RequireAuthProps) {
  const router = useRouter();
  const token = useAuthToken();

  useEffect(() => {
    if (token !== null) {
      return;
    }
    router.replace("/login");
  }, [token, router]);

  if (!token) {
    return null;
  }

  return children;
}
