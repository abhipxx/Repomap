"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Compass,
  Eye,
  FileCode2,
  GitBranch,
  Layers,
  Loader2,
  Pencil,
  PlugZap,
  ShieldCheck,
  Sparkles,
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

  const samplePrompt = `Use the RepoMap MCP tools to fetch https://github.com/expressjs/express, analyze its architecture, and call create_or_update_repo_guide to publish a visual onboarding blueprint.`;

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
    <main className="blueprint-grid relative overflow-hidden">
      {/* Ambient architectural radial glows */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[860px] -translate-x-1/2 rounded-full bg-sky-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute right-0 top-96 h-[340px] w-[420px] rounded-full bg-emerald-500/10 blur-[120px]" />

      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1.5 font-mono text-xs text-sky-300">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Zero AI APIs Inside • Runs on Your Claude via Remote MCP</span>
            </div>

            <h1 className="font-[family-name:var(--font-heading)] text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Turn Any GitHub Repo Into a{" "}
              <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">
                Living Visual Blueprint
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              RepoMap connects directly to your Claude Desktop or Claude Code client
              over Streamable HTTP MCP. Claude inspects the codebase and pushes
              structured architecture diagrams and dual-perspective onboarding guides
              — ready for you to refine and share publicly.
            </p>

            {/* Primary Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleLaunchDemo}
                disabled={launching}
                className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-emerald-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_32px_rgba(56,189,248,0.35)] transition-all hover:scale-[1.01] hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                {launching ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Compass className="h-4 w-4" />
                )}
                <span>
                  {isAuthenticated
                    ? "Open Demo Workspace"
                    : "Launch Demo Workspace"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <Link
                href="/guide/expressjs-express"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-slate-900/70 px-5 py-3.5 text-sm font-semibold text-slate-100 backdrop-blur-md transition-all hover:border-sky-400/50 hover:bg-slate-900"
              >
                <Eye className="h-4 w-4 text-sky-400" />
                <span>View Live Blueprint (express)</span>
              </Link>
            </div>

            {error && (
              <p className="mt-3 text-xs font-medium text-rose-400">{error}</p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-slate-400">
              <span>
                Demo credentials:{" "}
                <code className="rounded bg-white/5 px-1.5 py-0.5 text-amber-300">
                  demo@repomap.dev
                </code>{" "}
                /{" "}
                <code className="rounded bg-white/5 px-1.5 py-0.5 text-amber-300">
                  demo1234
                </code>
              </span>
              <span className="hidden text-slate-600 sm:inline">•</span>
              <a
                href="#mcp-connect"
                className="text-sky-400 underline-offset-4 hover:underline"
              >
                Configure Claude MCP ↓
              </a>
            </div>
          </div>

          {/* Animated Visual Pipeline Preview Card */}
          <div className="lg:col-span-5">
            <div className="glass-panel relative overflow-hidden rounded-2xl p-6 shadow-[0_20px_70px_-20px_rgba(56,189,248,0.28)]">
              <div className="mb-4 flex items-center justify-between border-b border-white/[0.08] pb-3">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-300">
                  MCP Architecture Pipeline
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  3-Stage Flow
                </span>
              </div>

              <div className="space-y-4">
                {/* Node 1 */}
                <div className="rounded-xl border border-sky-400/30 bg-slate-950/80 p-4 transition-colors hover:border-sky-400/60">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sky-400/30 bg-sky-500/15">
                      <Bot className="h-4 w-4 text-sky-300" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-sky-400">
                          01 // CLAUDE + MCP
                        </span>
                      </div>
                      <p className="mt-0.5 font-[family-name:var(--font-heading)] text-sm font-semibold text-white">
                        Claude reads the repo via MCP
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Calls <code className="text-sky-300">fetch_github_repo_context</code>{" "}
                        to inspect trees, manifests, and READMEs cleanly.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Flow Connector */}
                <div className="flex items-center justify-center gap-2 font-mono text-[11px] text-emerald-400">
                  <div className="h-5 w-px bg-gradient-to-b from-sky-400/70 to-emerald-400/70" />
                  <span className="animate-flow-pulse">
                    create_or_update_repo_guide →
                  </span>
                </div>

                {/* Node 2 */}
                <div className="rounded-xl border border-emerald-400/30 bg-slate-950/80 p-4 transition-colors hover:border-emerald-400/60">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-500/15">
                      <Layers className="h-4 w-4 text-emerald-300" />
                    </div>
                    <div>
                      <span className="font-mono text-[11px] text-emerald-400">
                        02 // BLUEPRINT ENGINE
                      </span>
                      <p className="mt-0.5 font-[family-name:var(--font-heading)] text-sm font-semibold text-white">
                        RepoMap renders an interactive visual blueprint
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Zoomable Mermaid.js circuit graph, Engineer &amp; PM perspectives,
                        and module cards.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Flow Connector */}
                <div className="flex items-center justify-center gap-2 font-mono text-[11px] text-amber-400">
                  <div className="h-5 w-px bg-gradient-to-b from-emerald-400/70 to-amber-400/70" />
                  <span className="animate-flow-pulse">human-in-the-loop →</span>
                </div>

                {/* Node 3 */}
                <div className="rounded-xl border border-amber-400/30 bg-slate-950/80 p-4 transition-colors hover:border-amber-400/60">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-500/15">
                      <Pencil className="h-4 w-4 text-amber-300" />
                    </div>
                    <div>
                      <span className="font-mono text-[11px] text-amber-400">
                        03 // REFINE &amp; PUBLISH
                      </span>
                      <p className="mt-0.5 font-[family-name:var(--font-heading)] text-sm font-semibold text-white">
                        You edit &amp; share live
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Tweak Mermaid code in a live split-pane studio, refine summaries,
                        and embed your README badge.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Connect to Claude (MCP) Interactive Setup Card */}
      <section
        id="mcp-connect"
        className="relative mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8"
      >
        <div className="glass-panel rounded-2xl p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
                <PlugZap className="h-3.5 w-3.5" />
                <span>Remote Streamable HTTP MCP</span>
              </div>
              <h2 className="mt-4 font-[family-name:var(--font-heading)] text-2xl font-bold text-white sm:text-3xl">
                Connect to Claude in 30 Seconds
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Add RepoMap to your <code className="text-sky-300">claude_desktop_config.json</code>{" "}
                using <code className="text-emerald-300">mcp-remote</code>. Your own
                Claude session handles all code analysis—zero LLM keys ever live
                in RepoMap.
              </p>

              <div className="mt-6 space-y-3">
                <div className="flex items-start gap-2.5 text-xs text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    <strong className="text-white">fetch_github_repo_context</strong> —
                    Pulls filtered source trees, manifests, and READMEs via GitHub REST API.
                  </span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    <strong className="text-white">create_or_update_repo_guide</strong> —
                    Upserts Mermaid diagrams, summaries, and module cards, returning live URLs.
                  </span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    <strong className="text-white">list_repo_guides</strong> — Lists all
                    published onboarding blueprints stored in RepoMap.
                  </span>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-white/10 bg-slate-950/70 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Try asking Claude
                  </span>
                  <CopyButton text={samplePrompt} label="Copy Prompt" variant="cyan" />
                </div>
                <p className="font-mono text-xs leading-relaxed text-slate-300">
                  {samplePrompt}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-xl border border-sky-400/25 bg-[#060911]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-slate-950/90 px-4 py-3">
                  <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                    <Terminal className="h-4 w-4 text-sky-400" />
                    <span>claude_desktop_config.json</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="hidden rounded border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-400 sm:inline-block">
                      {mcpEndpoint}
                    </span>
                    <CopyButton
                      text={claudeConfigSnippet}
                      label="Copy MCP Config"
                      variant="emerald"
                    />
                  </div>
                </div>
                <pre className="overflow-x-auto p-5 font-mono text-xs leading-6 text-sky-200 sm:text-[13px]">
                  <code>{claudeConfigSnippet}</code>
                </pre>
              </div>

              {/* 3 Feature Highlight Tiles */}
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-white/[0.08] bg-slate-950/60 p-3.5">
                  <GitBranch className="h-4 w-4 text-sky-400" />
                  <p className="mt-2 font-[family-name:var(--font-heading)] text-xs font-semibold text-white">
                    Dual Audience Toggle
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Switch seamlessly between Engineer architecture &amp; PM plain-English flows.
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-slate-950/60 p-3.5">
                  <FileCode2 className="h-4 w-4 text-emerald-400" />
                  <p className="mt-2 font-[family-name:var(--font-heading)] text-xs font-semibold text-white">
                    Split-Pane Mermaid Studio
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Edit Mermaid syntax with live zoomable SVG preview &amp; error guards.
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-slate-950/60 p-3.5">
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <p className="mt-2 font-[family-name:var(--font-heading)] text-xs font-semibold text-white">
                    Permanent Public URLs
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Share <code className="text-slate-200">/guide/owner-repo</code> and
                    embed README badges immediately.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
