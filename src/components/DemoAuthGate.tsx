"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/auth-constants";

interface DemoAuthGateProps {
  redirectTo: string;
}

export function DemoAuthGate({ redirectTo }: DemoAuthGateProps) {
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn(submitEmail: string, submitPassword: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: submitEmail, password: submitPassword }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Authentication failed.");
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="glass-panel rounded-2xl p-7 shadow-2xl">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15">
            <KeyRound className="h-5 w-5 text-sky-400" />
          </div>
          <div>
            <h1 className="font-[family-name:var(--font-heading)] text-xl font-bold text-white">
              Workspace Access Required
            </h1>
            <p className="text-xs text-slate-400">
              Sign in with the pre-seeded demo account to edit or manage blueprints.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => signIn(DEMO_EMAIL, DEMO_PASSWORD)}
          className="mb-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.35)] transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ShieldCheck className="h-4 w-4" />
          )}
          <span>One-Click Launch Demo Workspace</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        <div className="mb-4 flex items-center gap-2 text-[11px] uppercase tracking-wider text-slate-500">
          <div className="h-px flex-1 bg-white/10" />
          <span>or sign in manually</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            signIn(email, password);
          }}
          className="space-y-3"
        >
          <div>
            <label className="mb-1 block font-mono text-xs text-slate-400">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-slate-950/90 px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
              required
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-xs text-slate-400">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-slate-950/90 px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
              required
            />
          </div>

          {error && (
            <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-sky-400/40 hover:bg-white/10 cursor-pointer"
          >
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
