"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Boxes,
  CheckCircle2,
  Code2,
  ExternalLink,
  FileCode2,
  FolderGit2,
  GitBranch,
  Pencil,
  Search,
  Sparkles,
  Users,
  Workflow,
} from "lucide-react";
import type { ModuleRole, RepoGuide } from "@/lib/types";
import { BlueprintCanvas } from "./BlueprintCanvas";
import { CopyButton } from "./CopyButton";

interface PublicGuideViewProps {
  guide: RepoGuide;
  initialAppUrl: string;
}

type AudiencePerspective = "engineer" | "pm";

export function PublicGuideView({
  guide,
  initialAppUrl,
}: PublicGuideViewProps) {
  const [perspective, setPerspective] =
    useState<AudiencePerspective>("engineer");
  const [roleFilter, setRoleFilter] = useState<"all" | ModuleRole>("all");
  const [moduleQuery, setModuleQuery] = useState("");
  const [origin, setOrigin] = useState(initialAppUrl);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const liveUrl = `${origin.replace(/\/+$/, "")}/guide/${guide.slug}`;
  const readmeBadge = `[![Visual Guide](https://img.shields.io/badge/Codebase-Visual_Blueprint-38bdf8?style=for-the-badge)](${liveUrl})`;

  const filteredModules = useMemo(() => {
    const q = moduleQuery.trim().toLowerCase();
    return guide.modules.filter((mod) => {
      if (roleFilter !== "all" && mod.role !== roleFilter) return false;
      if (!q) return true;
      return (
        mod.name.toLowerCase().includes(q) ||
        mod.folder_path.toLowerCase().includes(q) ||
        mod.simple_explanation.toLowerCase().includes(q) ||
        mod.key_files.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [guide.modules, roleFilter, moduleQuery]);

  const coreModules = guide.modules.filter((m) => m.role === "core");
  const supportingModules = guide.modules.filter(
    (m) => m.role === "supporting"
  );

  return (
    <main className="blueprint-grid min-h-[calc(100vh-4rem)] pb-20 pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Hero / Repository Banner */}
        <section className="glass-panel rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={guide.repo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 font-mono text-xs text-sky-300 transition-colors hover:bg-sky-500/20"
                >
                  <GitBranch className="h-3.5 w-3.5" />
                  <span>
                    {guide.repo_owner}/{guide.repo_name}
                  </span>
                  <ExternalLink className="h-3 w-3" />
                </a>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  Public Onboarding Blueprint
                </span>
              </div>

              <h1 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {guide.title}
              </h1>

              {/* Tech Stack Pills */}
              <div className="mt-4 flex flex-wrap gap-2">
                {guide.tech_stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-white/10 bg-slate-900/80 px-2.5 py-1 font-mono text-xs text-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
              <CopyButton
                text={readmeBadge}
                label="Copy README Badge"
                copiedLabel="Badge Copied!"
                variant="cyan"
              />
              <CopyButton
                text={liveUrl}
                label="Share Link"
                copiedLabel="URL Copied!"
                variant="default"
              />
              <Link
                href={`/edit/${guide.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3.5 py-1.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/20"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit Blueprint</span>
              </Link>
            </div>
          </div>

          {/* Animated Audience Perspective Toggle */}
          <div className="mt-7 border-t border-white/[0.08] pt-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Audience Perspective
                </p>
                <p className="text-xs text-slate-400">
                  Switch between technical code architecture and non-technical product flow
                </p>
              </div>

              <div className="relative inline-grid grid-cols-2 rounded-xl border border-white/15 bg-slate-950/90 p-1">
                <div
                  className={`pointer-events-none absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-lg transition-transform duration-300 ease-out ${
                    perspective === "engineer"
                      ? "translate-x-0 bg-gradient-to-r from-sky-500/25 to-cyan-500/20 ring-1 ring-sky-400/50"
                      : "translate-x-full bg-gradient-to-r from-emerald-500/25 to-teal-500/20 ring-1 ring-emerald-400/50"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setPerspective("engineer")}
                  className={`relative z-10 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    perspective === "engineer"
                      ? "text-sky-200"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Engineer / Contributor</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPerspective("pm")}
                  className={`relative z-10 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    perspective === "pm"
                      ? "text-emerald-200"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Product Manager / Non-Tech</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Perspective 1: Engineer / Contributor Mode */}
        {perspective === "engineer" ? (
          <div className="mt-8 space-y-8">
            {/* Developer TL;DR */}
            <section className="glass-panel rounded-2xl p-6">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-sky-300">
                <Code2 className="h-4 w-4" />
                <span>Developer Architecture TL;DR</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                {guide.tldr_summary}
              </p>
            </section>

            {/* Interactive Zoomable Mermaid Diagram */}
            <section>
              <BlueprintCanvas
                code={guide.mermaid_diagram}
                title={`${guide.repo_owner}/${guide.repo_name} — System Data Flow`}
              />
            </section>

            {/* Filterable Module Cards */}
            <section>
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <Boxes className="h-5 w-5 text-sky-400" />
                  <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-white">
                    Codebase Modules ({filteredModules.length})
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex rounded-xl border border-white/10 bg-slate-950/80 p-1 font-mono text-xs">
                    {(["all", "core", "supporting"] as const).map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setRoleFilter(role)}
                        className={`rounded-lg px-3 py-1 capitalize transition-colors cursor-pointer ${
                          roleFilter === role
                            ? "bg-sky-500/20 text-sky-200"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      value={moduleQuery}
                      onChange={(e) => setModuleQuery(e.target.value)}
                      placeholder="Filter modules or files..."
                      className="w-56 rounded-xl border border-white/10 bg-slate-950/80 py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 outline-none focus:border-sky-400/50"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {filteredModules.map((mod) => (
                  <article
                    key={mod.id}
                    className="glass-panel glass-panel-hover flex flex-col justify-between rounded-2xl p-6"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-white">
                          {mod.name}
                        </h3>
                        <span
                          className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                            mod.role === "core"
                              ? "border-sky-400/35 bg-sky-500/15 text-sky-300"
                              : "border-emerald-400/35 bg-emerald-500/10 text-emerald-300"
                          }`}
                        >
                          {mod.role}
                        </span>
                      </div>

                      <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-sky-400/20 bg-slate-950/90 px-2.5 py-1 font-mono text-xs text-sky-300">
                        <FolderGit2 className="h-3.5 w-3.5" />
                        <span>{mod.folder_path}</span>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-slate-300">
                        {mod.simple_explanation}
                      </p>
                    </div>

                    {mod.key_files.length > 0 && (
                      <div className="mt-4 border-t border-white/[0.08] pt-3.5">
                        <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                          Key Entry Files
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {mod.key_files.map((file) => (
                            <span
                              key={file}
                              className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-slate-950/80 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                            >
                              <FileCode2 className="h-3 w-3 text-emerald-400" />
                              {file}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          </div>
        ) : (
          /* Perspective 2: Product Manager / Non-Tech Mode (Zero file paths or code jargon) */
          <div className="mt-8 space-y-8">
            <section className="glass-panel rounded-2xl border-emerald-400/25 p-6 sm:p-8">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-emerald-300">
                <Sparkles className="h-4 w-4" />
                <span>Product &amp; Business Flow Overview</span>
              </div>
              <p className="mt-3 text-base leading-relaxed text-slate-100 sm:text-lg">
                {guide.pm_summary}
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-slate-950/70 p-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-emerald-300">
                    Core Product Capabilities
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-bold text-white">
                    {coreModules.length} Primary Pillars
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Essential user-facing workflows that power the main experience.
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-950/70 p-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                    Supporting Foundations
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-bold text-white">
                    {supportingModules.length} Helper Capabilities
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Background services that format, deliver, or customize outputs.
                  </p>
                </div>
              </div>
            </section>

            {/* Step-by-Step User Journey / Feature Flow */}
            <section className="glass-panel rounded-2xl p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-2.5">
                <Workflow className="h-5 w-5 text-emerald-400" />
                <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-white">
                  End-to-End Feature Journey
                </h2>
              </div>

              <div className="space-y-4">
                {guide.modules.map((mod, idx) => (
                  <div
                    key={mod.id}
                    className="relative flex gap-4 rounded-xl border border-white/[0.08] bg-slate-950/75 p-5 transition-colors hover:border-emerald-400/35"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 font-mono text-xs font-bold text-emerald-300">
                      {String(idx + 1).padStart(2, "0")}
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-[family-name:var(--font-heading)] text-base font-bold text-white">
                          {mod.name}
                        </h3>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                            mod.role === "core"
                              ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
                              : "border-sky-400/30 bg-sky-500/10 text-sky-300"
                          }`}
                        >
                          {mod.role === "core"
                            ? "Primary Workflow"
                            : "Supporting Capability"}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-300">
                        {mod.simple_explanation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
