"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDeviceFingerprint } from "@/hooks/useDeviceFingerprint";
import { useSessionTimeout } from "@/hooks/useSessionTimeout";

export default function AdminUploadPage() {
  const router = useRouter();
  const fingerprint = useDeviceFingerprint();
  useSessionTimeout(30);
  const [file, setFile] = useState<File | null>(null);
  const [userIds, setUserIds] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !fingerprint) return;
    setLoading(true);
    setMessage(null);

    const accessToken =
      typeof window !== "undefined"
        ? window.localStorage.getItem("accessToken")
        : null;
    if (!accessToken) {
      router.push("/login");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("assignedUserIds", userIds);

    const res = await fetch("http://localhost:4000/upload", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "x-device-fingerprint": fingerprint,
      } as HeadersInit,
      body: formData,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMessage(data.error || "Upload failed");
    } else {
      setMessage("File uploaded and assigned.");
    }

    setLoading(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 py-8 text-zinc-50">
      <div className="w-full max-w-md rounded-2xl bg-zinc-900/70 p-6 shadow-xl ring-1 ring-zinc-800">
        <h1 className="mb-4 text-center text-2xl font-semibold">
          Admin upload
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1 text-sm">
            <label className="block text-zinc-300" htmlFor="file">
              File
            </label>
            <input
              id="file"
              type="file"
              className="w-full text-xs text-zinc-200"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              required
            />
          </div>
          <div className="space-y-1 text-sm">
            <label className="block text-zinc-300" htmlFor="userIds">
              Assign to user IDs (comma-separated)
            </label>
            <textarea
              id="userIds"
              className="h-20 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs outline-none ring-0 focus:border-zinc-400"
              value={userIds}
              onChange={(e) => setUserIds(e.target.value)}
              placeholder="user-id-1,user-id-2"
            />
          </div>
          {message && (
            <p className="text-xs text-zinc-300" role="status">
              {message}
            </p>
          )}
          <button
            type="submit"
            disabled={loading || !file}
            className="mt-2 flex w-full items-center justify-center rounded-lg bg-zinc-50 px-4 py-2.5 text-sm font-medium text-zinc-900 transition hover:bg-zinc-200 active:bg-zinc-300 disabled:cursor-not-allowed disabled:bg-zinc-600"
          >
            {loading ? "Uploading…" : "Upload"}
          </button>
        </form>
      </div>
    </main>
  );
}

