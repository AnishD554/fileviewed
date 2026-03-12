"use client";

import { useEffect, useState } from "react";

function computeFingerprint(): string {
  if (typeof window === "undefined") return "server";

  const data = [
    navigator.userAgent,
    navigator.language,
    String(window.screen.width),
    String(window.screen.height),
    String(window.devicePixelRatio),
    Intl.DateTimeFormat().resolvedOptions().timeZone ?? "",
    navigator.platform,
  ].join("|");

  return btoa(data);
}

export function useDeviceFingerprint() {
  const [fingerprint, setFingerprint] = useState<string | null>(null);

  useEffect(() => {
    const stored =
      typeof window !== "undefined"
        ? window.localStorage.getItem("deviceFingerprint")
        : null;
    if (stored) {
      setFingerprint(stored);
      return;
    }

    const fp = computeFingerprint();
    if (typeof window !== "undefined") {
      window.localStorage.setItem("deviceFingerprint", fp);
    }
    setFingerprint(fp);
  }, []);

  return fingerprint;
}

