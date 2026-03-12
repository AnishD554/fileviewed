"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeviceFingerprint } from "@/hooks/useDeviceFingerprint";
import { useSessionTimeout } from "@/hooks/useSessionTimeout";

interface FileSummary {
  id: string;
  name: string;
  mimeType: string;
  pageCount: number | null;
}

export default function DashboardPage() {
  const router = useRouter();
  const fingerprint = useDeviceFingerprint();
  useSessionTimeout(30);
  const [files, setFiles] = useState<FileSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFiles() {
      const storedAccessToken =
        typeof window !== "undefined"
          ? window.localStorage.getItem("accessToken")
          : null;
      const refreshToken =
        typeof window !== "undefined"
          ? window.localStorage.getItem("refreshToken")
          : null;

      if (!storedAccessToken || !refreshToken || !fingerprint) {
        setLoading(false);
        return;
      }

      // Simple automatic refresh on page load
      const refreshRes = await fetch("http://localhost:4000/auth/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      let accessToken = storedAccessToken;
      if (refreshRes.ok) {
        const refreshData = await refreshRes.json();
        accessToken = refreshData.accessToken;
        if (typeof window !== "undefined") {
          window.localStorage.setItem("accessToken", refreshData.accessToken);
          window.localStorage.setItem("refreshToken", refreshData.refreshToken);
        }
      }

      const res = await fetch("http://localhost:4000/files/list", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "x-device-fingerprint": fingerprint,
        } as HeadersInit,
      });

      if (!res.ok) {
        setLoading(false);
        return;
      }

      const data = (await res.json()) as { files: FileSummary[] };
      setFiles(data.files);
      setLoading(false);
    }

    loadFiles().catch(() => setLoading(false));
  }, [fingerprint]);

  function handleLogout() {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("accessToken");
      window.localStorage.removeItem("refreshToken");
      window.localStorage.removeItem("userEmail");
    }
    router.push("/login");
  }

  const email =
    typeof window !== "undefined"
      ? window.localStorage.getItem("userEmail")
      : null;

  return (
    <main className="flex min-h-screen flex-col bg-zinc-950 px-4 py-6 text-zinc-50">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Your documents</h1>
          {email && (
            <p className="text-xs text-zinc-400 truncate max-w-[220px]">
              {email}
            </p>
          )}
        </div>
        <button
          onClick={handleLogout}
          className="rounded-full border border-zinc-700 px-3 py-1 text-xs font-medium text-zinc-100"
        >
          Log out
        </button>
      </header>

      <section className="flex-1">
        {loading ? (
          <p className="text-sm text-zinc-400">Loading…</p>
        ) : files.length === 0 ? (
          <p className="text-sm text-zinc-400">
            No files assigned yet. An admin can share a document with you.
          </p>
        ) : (
          <ul className="space-y-3">
            {files.map((file) => (
              <li
                key={file.id}
                className="flex items-center justify-between rounded-xl bg-zinc-900/70 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-zinc-500">
                    {file.mimeType}
                    {file.pageCount
                      ? ` • ${file.pageCount} pages`
                      : undefined}
                  </p>
                </div>
                <Link
                  href={`/viewer/${file.id}`}
                  className="rounded-full bg-zinc-50 px-3 py-1 text-xs font-semibold text-zinc-900"
                >
                  Open
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

