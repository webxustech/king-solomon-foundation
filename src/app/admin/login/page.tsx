"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, AlertCircle } from "lucide-react";
import { KsfLogo } from "@/components/brand/KsfLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Unable to reach server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-5"
      style={{
        backgroundColor: "#004540",
        backgroundImage:
          "radial-gradient(circle at 80% 20%, rgba(133,191,24,0.22) 0%, transparent 45%)",
      }}
    >
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-7">
          <KsfLogo variant="dark" />
          <div className="mt-5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8F7F0] text-xs font-bold text-[#004540]">
            <Lock size={13} className="text-[#85BF18]" />
            Authorized Foundation Personnel Only
          </div>
          <h1
            className="text-2xl font-bold text-[#15161C] mt-3"
            style={{ fontFamily: "var(--outfit-font)" }}
          >
            Admin Panel Sign In
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Private backend for managing KSF programs, campaigns, news, messages,
            and website settings.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@kingsolomonfoundation.org"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 focus:border-[#004540] focus:outline-none focus:ring-2 focus:ring-[#85BF18]/30"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 focus:border-[#004540] focus:outline-none focus:ring-2 focus:ring-[#85BF18]/30"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full py-3.5 text-sm font-bold transition cursor-pointer disabled:opacity-60"
            style={{
              backgroundColor: "#004540",
              color: "#FFE175",
              fontFamily: "var(--albert-sans-font)",
            }}
          >
            {loading ? "Authenticating..." : "Sign In to Admin Panel"}
          </button>
        </form>
      </div>
    </div>
  );
}
