"use client";

import { Lock, LogIn } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || "Invalid login credentials.");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0B0B] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#C9A44C]/40 bg-[#171717] p-8 shadow-[0_0_50px_rgba(201,164,76,0.15)]">
        <div className="text-center">
          <img
            src="/media/brand/logo.jpg"
            alt="RanaWood PRODUCTION"
            className="mx-auto h-20 w-20 rounded-full border-2 border-[#C9A44C] object-cover shadow-[0_0_24px_rgba(201,164,76,0.3)]"
          />
          <div className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#C9A44C]">
            <Lock className="h-3.5 w-3.5" /> Protected Studio Console
          </div>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#F5F2EA]">
            Admin Sign In
          </h1>
          <p className="mt-1 text-xs text-[#F5F2EA]/65">
            Sign in with your authorized administrator credentials to manage bookings,
            portfolio galleries, testimonials, and site settings.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8D6A3]">
              Username or Email
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ashishrana"
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-4 py-3 text-sm text-[#F5F2EA] outline-none focus:border-[#C9A44C]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#E8D6A3]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-xl border border-[#C9A44C]/25 bg-[#0B0B0B] px-4 py-3 text-sm text-[#F5F2EA] outline-none focus:border-[#C9A44C]"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C9A44C] to-[#E8D6A3] py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-[#0B0B0B] transition hover:shadow-[0_0_24px_rgba(201,164,76,0.45)] disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {loading ? "VERIFYING..." : "UNLOCK DASHBOARD"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs uppercase tracking-[0.16em] text-[#C9A44C] hover:underline"
          >
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
