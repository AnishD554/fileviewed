"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDeviceFingerprint } from "@/hooks/useDeviceFingerprint";
import { useSessionTimeout } from "@/hooks/useSessionTimeout";

interface UserSummary {
  id: string;
  email: string;
  role: "USER" | "ADMIN";
  createdAt: string;
}

export default function AdminUsersPage() {
  const router = useRouter();
  const fingerprint = useDeviceFingerprint();
  useSessionTimeout(30);

  const [users, setUsers] = useState<UserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function fetchUsers() {
    const accessToken =
      typeof window !== "undefined"
        ? window.localStorage.getItem("accessToken")
        : null;
    if (!accessToken || !fingerprint) {
      setLoading(false);
      return;
    }

    const res = await fetch("http://localhost:4000/admin/users", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "x-device-fingerprint": fingerprint,
      } as HeadersInit,
    });

    if (!res.ok) {
      setLoading(false);
      return;
    }

    const data = (await res.json()) as { users: UserSummary[] };
    setUsers(data.users);
    setLoading(false);
  }

  useEffect(() => {
    fetchUsers().catch(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fingerprint]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const accessToken =
      typeof window !== "undefined"
        ? window.localStorage.getItem("accessToken")
        : null;
    if (!accessToken || !fingerprint) {
      router.push("/login");
      return;
    }

    const res = await fetch("http://localhost:4000/admin/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
        "x-device-fingerprint": fingerprint,
      },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(data.error || "Failed to create user");
      return;
    }

    setMessage("User created.");
    setEmail("");
    setPassword("");
    await fetchUsers();
  }

  async function handleResetDevice(userId: string) {
    const accessToken =
      typeof window !== "undefined"
        ? window.localStorage.getItem("accessToken")
        : null;
    if (!accessToken || !fingerprint) {
      router.push("/login");
      return;
    }

    const res = await fetch(
      `http://localhost:4000/admin/users/${userId}/reset-device`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "x-device-fingerprint": fingerprint,
        } as HeadersInit,
      },
    );

    if (!res.ok) {
      setMessage("Failed to reset device");
      return;
    }
    setMessage("Device reset; user can bind a new device on next login.");
  }

  const myEmail =
    typeof window !== "undefined"
      ? window.localStorage.getItem("userEmail")
      : null;

  return (
    <main className="flex min-h-screen flex-col bg-zinc-950 px-4 py-6 text-zinc-50">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Admin – Users</h1>
          {myEmail && (
            <p className="text-xs text-zinc-400 truncate max-w-[220px]">
              Signed in as {myEmail} (admin)
            </p>
          )}
        </div>
        <button
          onClick={() => router.push("/dashboard")}
          className="rounded-full border border-zinc-700 px-3 py-1 text-xs font-medium text-zinc-100"
        >
          Back
        </button>
      </header>

      <section className="mb-6 rounded-2xl bg-zinc-900/70 p-4 ring-1 ring-zinc-800">
        <h2 className="mb-3 text-sm font-semibold text-zinc-100">
          Create user
        </h2>
        <form onSubmit={handleCreate} className="space-y-3 text-sm">
          <div className="space-y-1">
            <label className="block text-zinc-300" htmlFor="new-email">
              Email
            </label>
            <input
              id="new-email"
              type="email"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs outline-none ring-0 focus:border-zinc-400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <label className="block text-zinc-300" htmlFor="new-password">
              Password
            </label>
            <input
              id="new-password"
              type="password"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs outline-none ring-0 focus:border-zinc-400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>
          <button
            type="submit"
            className="mt-1 flex w-full items-center justify-center rounded-lg bg-zinc-50 px-4 py-2 text-xs font-medium text-zinc-900"
          >
            Create user
          </button>
        </form>
      </section>

      <section className="flex-1 rounded-2xl bg-zinc-900/70 p-4 ring-1 ring-zinc-800">
        <h2 className="mb-3 text-sm font-semibold text-zinc-100">
          Existing users
        </h2>
        {loading ? (
          <p className="text-sm text-zinc-400">Loading…</p>
        ) : users.length === 0 ? (
          <p className="text-sm text-zinc-400">No users yet.</p>
        ) : (
          <ul className="space-y-2 text-xs">
            {users.map((u) => (
              <li
                key={u.id}
                className="flex items-center justify-between rounded-lg bg-zinc-950 px-3 py-2"
              >
                <div className="max-w-[220px]">
                  <p className="truncate">{u.email}</p>
                  <p className="text-[10px] text-zinc-500">
                    {u.role} • {new Date(u.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  className="rounded-full border border-zinc-700 px-2 py-1 text-[10px]"
                  onClick={() => handleResetDevice(u.id)}
                >
                  Reset device
                </button>
              </li>
            ))}
          </ul>
        )}
        {message && (
          <p className="mt-3 text-xs text-zinc-300" role="status">
            {message}
          </p>
        )}
      </section>
    </main>
  );
}

