"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDeviceFingerprint } from "@/hooks/useDeviceFingerprint";

export default function SignupPage() {
  const router = useRouter();
  const fingerprint = useDeviceFingerprint();

  // Redirect away immediately; signup is admin-only.
  if (typeof window !== "undefined") {
    router.replace("/login");
  }

  return null;
}

