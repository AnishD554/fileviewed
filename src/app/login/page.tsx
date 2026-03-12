"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDeviceFingerprint } from "@/hooks/useDeviceFingerprint";

export default function LoginPage() {
  const router = useRouter();
  const fingerprint = useDeviceFingerprint();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fingerprint) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("http://localhost:4000/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-device-fingerprint": fingerprint,
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      if (typeof window !== "undefined") {
        window.localStorage.setItem("accessToken", data.accessToken);
        window.localStorage.setItem("refreshToken", data.refreshToken);
        window.localStorage.setItem("userEmail", data.user.email);
      }

      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 py-8 text-zinc-50">
      <div className="w-full max-w-md rounded-2xl bg-zinc-900/70 p-6 shadow-xl ring-1 ring-zinc-800">
        <h1 className="mb-4 text-center text-2xl font-semibold">Sign in</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-sm text-zinc-300" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm outline-none ring-0 focus:border-zinc-400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              inputMode="email"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm text-zinc-300" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm outline-none ring-0 focus:border-zinc-400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && (
            <p className="text-xs text-red-400" role="status">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading || !fingerprint}
            className="mt-2 flex w-full items-center justify-center rounded-lg bg-zinc-50 px-4 py-2.5 text-sm font-medium text-zinc-900 transition hover:bg-zinc-200 active:bg-zinc-300 disabled:cursor-not-allowed disabled:bg-zinc-600"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
          <p className="pt-2 text-center text-xs text-zinc-500">
            On supported phones, this flow can later be upgraded to use
            passkeys / Face ID via WebAuthn while still talking to the same
            backend.
          </p>
        </form>
      </div>
    </main>
  );
}

