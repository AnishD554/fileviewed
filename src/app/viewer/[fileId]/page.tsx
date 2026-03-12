"use client";

import { useEffect, useState } from "react";
import { useDeviceFingerprint } from "@/hooks/useDeviceFingerprint";
import { useSessionTimeout } from "@/hooks/useSessionTimeout";

interface PageProps {
  params: { fileId: string };
}

export default function ViewerPage({ params }: PageProps) {
  const { fileId } = params;
  const fingerprint = useDeviceFingerprint();
  useSessionTimeout(30);
  const [page, setPage] = useState(1);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [deviceId] = useState<string | null>(null); // placeholder for future device binding

  useEffect(() => {
    function preventDefault(e: Event) {
      e.preventDefault();
    }

    function keyHandler(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        ["p", "s", "c"].includes(e.key.toLowerCase())
      ) {
        e.preventDefault();
      }
    }

    document.addEventListener("contextmenu", preventDefault);
    document.addEventListener("copy", preventDefault);
    document.addEventListener("dragstart", preventDefault);
    document.addEventListener("selectstart", preventDefault);
    window.addEventListener("keydown", keyHandler);

    return () => {
      document.removeEventListener("contextmenu", preventDefault);
      document.removeEventListener("copy", preventDefault);
      document.removeEventListener("dragstart", preventDefault);
      document.removeEventListener("selectstart", preventDefault);
      window.removeEventListener("keydown", keyHandler);
    };
  }, []);

  useEffect(() => {
    async function fetchPage() {
      const storedAccessToken =
        typeof window !== "undefined"
          ? window.localStorage.getItem("accessToken")
          : null;
      const refreshToken =
        typeof window !== "undefined"
          ? window.localStorage.getItem("refreshToken")
          : null;

      if (!storedAccessToken || !refreshToken || !fingerprint) return;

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

      const url = `http://localhost:4000/files/${fileId}/page/${page}`;
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "x-device-fingerprint": fingerprint,
        } as HeadersInit,
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      setImageUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return objectUrl;
      });
    }

    fetchPage().catch(() => {});
  }, [fileId, page, fingerprint]);

  const email =
    typeof window !== "undefined"
      ? window.localStorage.getItem("userEmail")
      : "";

  return (
    <main className="flex min-h-screen flex-col bg-black text-zinc-50">
      <div className="flex items-center justify-between px-4 py-3 text-xs text-zinc-400">
        <span>Secure Viewer</span>
        <span>
          Page {page}
          {deviceId ? ` • Device ${deviceId.slice(0, 6)}…` : ""}
        </span>
      </div>
      <section className="relative flex-1 overflow-hidden bg-zinc-950">
        {imageUrl ? (
          <div className="relative flex h-full items-center justify-center">
            <img
              src={imageUrl}
              alt="Secure page"
              className="max-h-full max-w-full select-none touch-none"
              draggable={false}
            />
            <div className="pointer-events-none absolute inset-0 select-none touch-none">
              <div className="h-full w-full bg-[radial-gradient(circle_at_0_0,rgba(255,255,255,0.06),transparent_40%),radial-gradient(circle_at_100%_100%,rgba(255,255,255,0.06),transparent_40%)]" />
              <div className="absolute inset-0 flex flex-wrap items-center justify-center gap-8 opacity-40">
                {Array.from({ length: 12 }).map((_, i) => (
                  <p
                    key={i}
                    className="animate-[watermark-move_12s_linear_infinite] text-xs font-semibold text-white"
                    style={{ animationDelay: `${i * 0.4}s` }}
                  >
                    {email} • {fingerprint?.slice(0, 10)}… •{" "}
                    {new Date().toLocaleString()}
                  </p>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="flex h-full items-center justify-center text-sm text-zinc-400">
            Loading page…
          </p>
        )}
      </section>
      <nav className="flex items-center justify-between border-t border-zinc-800 bg-zinc-950 px-3 py-2 text-xs">
        <button
          className="rounded-full border border-zinc-700 px-3 py-1 disabled:opacity-40"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
        >
          Previous
        </button>
        <p className="text-[10px] text-zinc-500">
          Printing and copy are disabled. Screenshots are still technically
          possible on any device.
        </p>
        <button
          className="rounded-full border border-zinc-700 px-3 py-1"
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </nav>
      <style jsx global>{`
        @media print {
          body {
            display: none !important;
          }
        }
        @keyframes watermark-move {
          0% {
            transform: translate3d(0, 0, 0) rotate(-20deg);
          }
          100% {
            transform: translate3d(40px, 40px, 0) rotate(-20deg);
          }
        }
      `}</style>
    </main>
  );
}

