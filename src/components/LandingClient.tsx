"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bot,
  Compass,
  Eye,
  Layers,
  Loader2,
  Pencil,
  Terminal,
} from "lucide-react";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/auth-constants";
import { CopyButton } from "./CopyButton";

interface LandingClientProps {
  initialAppUrl: string;
  isAuthenticated: boolean;
}

export function LandingClient({
  initialAppUrl,
  isAuthenticated,
}: LandingClientProps) {
  const router = useRouter();
  const [appUrl, setAppUrl] = useState(initialAppUrl);
  const [launching, setLaunching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setAppUrl(window.location.origin);
    }
  }, []);

  const mcpEndpoint = `${appUrl.replace(/\/+$/, "")}/api/mcp`;
  const claudeConfigSnippet = JSON.stringify(
    {
      mcpServers: {
        repomap: {
          command: "npx",
          args: ["-y", "mcp-remote", mcpEndpoint],
        },
      },
    },
    null,
    2
  );

  const samplePrompt = `Use RepoMap to fetch https://github.com/expressjs/express, analyze its architecture, and call create_or_update_repo_guide to publish a visual onboarding blueprint.`;

  async function handleLaunchDemo() {
    if (isAuthenticated) {
      router.push("/dashboard");
      return;
    }

    setLaunching(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: DEMO_EMAIL,
          password: DEMO_PASSWORD,
        }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Unable to sign into demo workspace.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while launching demo workspace.");
    } finally {
      setLaunching(false);
    }
  }

  return (
    <main className="blueprint-grid min-h-screen">
      {/* Focused Hero */}
      <section className="mx-auto max-w-4xl px-4 pb-14 pt-16 text-center sm:px-6 lg:pt-20">
        <p className="font-mono text-xs uppercase tracking-widest text-sky-400">
          Remote MCP Server • Zero AI Keys Inside
        </p>

        <h1 className="mt-4 font-[family-name:var(--font-heading)] text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Turn Any GitHub Repo Into a{" "}
          <span className="text-sky-400">Living Visual Blueprint</span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-400">
          Connect RepoMap to Claude over Streamable HTTP MCP. Your Claude session
          analyzes the codebase and publishes interactive Mermaid diagrams and
          dual-audience guides you can refine and share.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleLaunchDemo}
            disabled={launching}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 disabled:opacity-60 cursor-pointer"
          >
            {launching ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Compass className="h-4 w-4" />
            )}
            <span>
              {isAuthenticated ? "Open Workspace" : "Launch Demo Workspace"}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <Link
            href="/guide/expressjs-express"
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-slate-900/70 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-white/30 hover:text-white"
          >
            <Eye className="h-4 w-4 text-sky-400" />
            <span>View Example Blueprint</span>
          </Link>
        </div>

        {error && (
          <p className="mt-3 text-xs font-medium text-rose-400">{error}</p>
        )}

        <p className="mt-4 font-mono text-xs text-slate-500">
          Demo login: <span className="text-slate-300">{DEMO_EMAIL}</span> /{" "}
          <span className="text-slate-300">{DEMO_PASSWORD}</span>
        </p>
      </section>

      {/* Horizontal 3-Stage Architecture Pipeline */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-mono text-xs uppercase tracking-wider text-slate-400">
            How It Works
          </h2>
          <span className="font-mono text-xs text-slate-500">
            3-Stage MCP Pipeline
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {/* Stage 1 */}
          <div className="relative rounded-xl border border-white/10 bg-[#0B101B]/90 p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-sky-400">01 • Inspect</span>
              <Bot className="h-4 w-4 text-sky-400" />
            </div>
            <h3 className="mt-3 font-[family-name:var(--font-heading)] text-base font-semibold text-white">
              Claude reads the repo via MCP
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Calls{" "}
              <code className="text-slate-200">fetch_github_repo_context</code>{" "}
              to pull filtered file trees, manifests, and READMEs.
            </p>
            <div className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[11px] text-sky-400">
              → create_or_update_repo_guide
            </div>
          </div>

          {/* Stage 2 */}
          <div className="relative rounded-xl border border-white/10 bg-[#0B101B]/90 p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-emerald-400">
                02 • Render
              </span>
              <Layers className="h-4 w-4 text-emerald-400" />
            </div>
            <h3 className="mt-3 font-[family-name:var(--font-heading)] text-base font-semibold text-white">
              RepoMap builds the blueprint
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Generates a zoomable Mermaid.js architecture graph, Engineer &amp;
              PM views, and module breakdown cards.
            </p>
            <div className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[11px] text-emerald-400">
              → /edit/[slug] studio
            </div>
          </div>

          {/* Stage 3 */}
          <div className="relative rounded-xl border border-white/10 bg-[#0B101B]/90 p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-amber-400">
                03 • Publish
              </span>
              <Pencil className="h-4 w-4 text-amber-400" />
            </div>
            <h3 className="mt-3 font-[family-name:var(--font-heading)] text-base font-semibold text-white">
              You refine &amp; share live
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Tweak diagram syntax in a split-pane editor, polish explanations,
              and share the public onboarding link.
            </p>
            <div className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-[11px] text-amber-400">
              → /guide/[slug] public URL
            </div>
          </div>
        </div>
      </section>

      {/* Connect to Claude (MCP) */}
      <section
        id="mcp-connect"
        className="mx-auto max-w-6xl px-4 pb-20 sm:px-6"
      >
        <div className="rounded-xl border border-white/10 bg-[#0B101B]/90 p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-white">
                Connect Claude to RepoMap
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Add this server to{" "}
                <code className="text-slate-200">claude_desktop_config.json</code>.
                Your Claude client runs all reasoning; RepoMap stores and
                renders the output.
              </p>

              <ul className="mt-5 space-y-2 font-mono text-xs text-slate-300">
                <li>• fetch_github_repo_context</li>
                <li>• create_or_update_repo_guide</li>
                <li>• list_repo_guides</li>
              </ul>

              <div className="mt-6 rounded-lg border border-white/10 bg-slate-950/80 p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-[11px] text-slate-400">
                    Sample Claude Prompt
                  </span>
                  <CopyButton text={samplePrompt} label="Copy" variant="cyan" />
                </div>
                <p className="font-mono text-xs leading-relaxed text-slate-300">
                  {samplePrompt}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-lg border border-white/10 bg-[#060911]">
                <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5">
                  <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                    <Terminal className="h-3.5 w-3.5 text-sky-400" />
                    <span>claude_desktop_config.json</span>
                  </div>
                  <CopyButton
                    text={claudeConfigSnippet}
                    label="Copy Config"
                    variant="emerald"
                  />
                </div>
                <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-sky-200">
                  <code>{claudeConfigSnippet}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}