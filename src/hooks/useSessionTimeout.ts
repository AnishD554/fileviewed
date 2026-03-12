"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function useSessionTimeout(minutes: number) {
  const router = useRouter();

  useEffect(() => {
    let timeoutId: number | undefined;

    function resetTimer() {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
      timeoutId = window.setTimeout(() => {
        if (typeof window !== "undefined") {
          window.localStorage.removeItem("accessToken");
          window.localStorage.removeItem("refreshToken");
          window.localStorage.removeItem("userEmail");
        }
        router.push("/login");
      }, minutes * 60 * 1000);
    }

    resetTimer();

    const events = ["mousemove", "keydown", "touchstart", "scroll"];
    events.forEach((name) => window.addEventListener(name, resetTimer));

    return () => {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
      events.forEach((name) =>
        window.removeEventListener(name, resetTimer),
      );
    };
  }, [minutes, router]);
}

