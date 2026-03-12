import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-4 py-8 text-zinc-50">
      <div className="w-full max-w-md rounded-2xl bg-zinc-900/70 p-6 shadow-xl ring-1 ring-zinc-800">
        <h1 className="mb-2 text-center text-2xl font-semibold">
          Secure Document Viewer
        </h1>
        <p className="mb-6 text-center text-sm text-zinc-400">
          Mobile-first, device-locked access to sensitive files.
        </p>
        <div className="space-y-3">
          <Link
            href="/login"
            className="flex w-full items-center justify-center rounded-lg bg-zinc-50 px-4 py-2.5 text-sm font-medium text-zinc-900 transition hover:bg-zinc-200 active:bg-zinc-300"
          >
            Sign in
          </Link>
        </div>
        <p className="mt-6 text-center text-xs text-zinc-500">
          Accounts are provisioned by an administrator. Optimized for phone and
          desktop; biometric login (Face ID / passkey) can be added via
          device-native WebAuthn.
        </p>
      </div>
    </main>
  );
}

