"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Compass, LogOut } from "lucide-react";
import type { DemoSession } from "@/lib/auth-constants";

interface NavbarProps {
  session: DemoSession | null;
  storageMode: "supabase" | "memory";
}

export function Navbar({ session, storageMode }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#090D16]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5 text-white">
            <Compass className="h-5 w-5 text-sky-400" />
            <span className="font-[family-name:var(--font-heading)] text-base font-semibold tracking-tight">
              RepoMap
            </span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link
              href="/dashboard"
              className={`text-sm transition-colors ${
                pathname.startsWith("/dashboard")
                  ? "font-medium text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Dashboard
            </Link>
            <Link
              href="/guide/expressjs-express"
              className={`text-sm transition-colors ${
                pathname.startsWith("/guide/")
                  ? "font-medium text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Example Guide
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/#mcp-connect"
            title={`MCP Endpoint Active (${storageMode === "supabase" ? "Supabase" : "Memory"})`}
            className="inline-flex items-center gap-2 text-xs text-slate-400 transition-colors hover:text-slate-200"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span>MCP Ready</span>
          </Link>

          {session ? (
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1 text-xs text-slate-300 transition-colors hover:border-white/20 hover:text-white cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <Link
              href="/dashboard"
              className="rounded-md bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-300 transition-colors hover:bg-sky-500/25"
            >
              Workspace
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}