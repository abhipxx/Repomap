"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Boxes,
  Clock,
  ExternalLink,
  GitBranch,
  Layers,
  Pencil,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { RepoGuide } from "@/lib/types";
import { CopyButton } from "./CopyButton";
import { useRouter } from "next/navigation";

interface DashboardClientProps {
  initialGuides: RepoGuide[];
  initialAppUrl: string;
}

function formatTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function DashboardClient({
  initialGuides,
  initialAppUrl,
}: DashboardClientProps) {
  const router = useRouter();
  const [guides, setGuides] = useState<RepoGuide[]>(initialGuides);
  const [origin, setOrigin] = useState(initialAppUrl);
  const [search, setSearch] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRepoUrl, setNewRepoUrl] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return guides;
    return guides.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.repo_owner.toLowerCase().includes(q) ||
        g.repo_name.toLowerCase().includes(q) ||
        g.slug.toLowerCase().includes(q) ||
        g.tech_stack.some((t) => t.toLowerCase().includes(q))
    );
  }, [guides, search]);

  async function handleCreateBlankBlueprint(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      const res = await fetch("/api/guides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repo_url: newRepoUrl,
          title: newTitle || "Repository Architecture Blueprint",
          tldr_summary:
            "Draft architecture summary — refine this blueprint manually or let Claude update it via MCP.",
          pm_summary:
            "Plain-English product flow summary — explain what this system does for end users.",
          tech_stack: ["TypeScript"],
          mermaid_diagram:
            "flowchart LR\n  Entry[Entry Point] --> Core[Core Logic]\n  Core --> Output[Response]",
          modules: [
            {
              name: "Core Module",
              folder_path: "src/",
              simple_explanation: "Primary application source directory.",
              key_files: ["src/index.ts"],
              role: "core",
            },
          ],
          is_published: true,
        }),
      });
      const data = (await res.json()) as { guide?: RepoGuide; error?: string };
      if (!res.ok || !data.guide) {
        setCreateError(data.error ?? "Failed to create blueprint.");
        return;
      }

      setGuides((prev) => [
        data.guide!,
        ...prev.filter((g) => g.slug !== data.guide!.slug),
      ]);
      setShowCreateModal(false);
      setNewRepoUrl("");
      setNewTitle("");
      router.push(`/edit/${data.guide.slug}`);
    } catch {
      setCreateError("Network error while creating blueprint.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <main className="blueprint-grid min-h-[calc(100vh-4rem)] pb-16 pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-md border border-sky-400/25 bg-sky-500/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-sky-300">
              <Layers className="h-3.5 w-3.5" />
              <span>Blueprint Command Center</span>
            </div>
            <h1 className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-white">
              Repository Blueprints
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Guides pushed by Claude via <code className="text-emerald-300">/api/mcp</code>{" "}
              appear here immediately for review, visual editing, and README sharing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter repos or tech..."
                className="w-60 rounded-xl border border-white/10 bg-slate-950/80 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-sky-400/60"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-sky-400/40 bg-sky-500/15 px-4 py-2 text-sm font-semibold text-sky-200 transition-all hover:bg-sky-500/25 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>New Blueprint</span>
            </button>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          <div className="glass-panel rounded-xl px-4 py-3.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Active Blueprints
            </p>
            <p className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-bold text-white">
              {guides.length}
            </p>
          </div>
          <div className="glass-panel rounded-xl px-4 py-3.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Total Mapped Modules
            </p>
            <p className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-bold text-sky-300">
              {guides.reduce((sum, g) => sum + g.modules.length, 0)}
            </p>
          </div>
          <div className="glass-panel rounded-xl px-4 py-3.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              MCP Ingest Endpoint
            </p>
            <div className="mt-1 flex items-center justify-between gap-2">
              <code className="truncate font-mono text-xs text-emerald-300">
                {origin.replace(/\/+$/, "")}/api/mcp
              </code>
              <CopyButton
                text={`${origin.replace(/\/+$/, "")}/api/mcp`}
                label="Copy"
                variant="emerald"
              />
            </div>
          </div>
        </div>

        {/* Blueprints Grid */}
        {filtered.length === 0 ? (
          <div className="glass-panel mt-8 rounded-2xl p-12 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-sky-400" />
            <h2 className="mt-3 font-[family-name:var(--font-heading)] text-lg font-semibold text-white">
              No matching blueprints found
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Clear your search filter or ask Claude to generate a blueprint via MCP.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {filtered.map((guide) => {
              const liveUrl = `${origin.replace(/\/+$/, "")}/guide/${guide.slug}`;
              const badgeMarkdown = `[![Visual Guide](https://img.shields.io/badge/Codebase-Visual_Blueprint-38bdf8?style=for-the-badge)](${liveUrl})`;

              return (
                <article
                  key={guide.slug}
                  className="glass-panel glass-panel-hover flex flex-col justify-between rounded-2xl p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-2 font-mono text-xs text-sky-300">
                        <GitBranch className="h-3.5 w-3.5" />
                        <span>
                          {guide.repo_owner}/{guide.repo_name}
                        </span>
                      </div>

                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                          guide.is_published
                            ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
                            : "border-amber-400/30 bg-amber-500/10 text-amber-300"
                        }`}
                      >
                        {guide.is_published ? "Live" : "Draft"}
                      </span>
                    </div>

                    <h2 className="mt-3 font-[family-name:var(--font-heading)] text-xl font-bold text-white">
                      {guide.title}
                    </h2>

                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-300">
                      {guide.tldr_summary}
                    </p>

                    {/* Tech Stack Pills */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {guide.tech_stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/10 bg-slate-900/80 px-2.5 py-0.5 font-mono text-[11px] text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Metadata Row */}
                    <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-white/[0.08] pt-4 font-mono text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Boxes className="h-3.5 w-3.5 text-sky-400" />
                        {guide.modules.length} Modules
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-emerald-400" />
                        Updated {formatTimestamp(guide.updated_at)}
                      </span>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/edit/${guide.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/20"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit Blueprint</span>
                    </Link>

                    <Link
                      href={`/guide/${guide.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/25"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>View Live Guide</span>
                    </Link>

                    <CopyButton
                      text={badgeMarkdown}
                      label="Copy README Badge"
                      copiedLabel="Badge Copied!"
                      variant="default"
                      className="ml-auto"
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Draft Blueprint Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-white">
                Create New Blueprint Scaffold
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Start an editable blueprint manually, or ask Claude to populate any
              repo automatically over MCP.
            </p>

            <form onSubmit={handleCreateBlankBlueprint} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block font-mono text-xs text-slate-300">
                  GitHub Repository URL
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://github.com/vercel/next.js"
                  value={newRepoUrl}
                  onChange={(e) => setNewRepoUrl(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-slate-950/90 px-3 py-2 font-mono text-sm text-white outline-none focus:border-sky-400"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-xs text-slate-300">
                  Blueprint Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="Next.js App Router Architecture"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-slate-950/90 px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
                />
              </div>

              {createError && (
                <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                  {createError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-lg bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300 disabled:opacity-60 cursor-pointer"
                >
                  {creating ? "Creating..." : "Create & Edit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
