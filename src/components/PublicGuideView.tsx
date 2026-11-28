"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Code2,
  ExternalLink,
  FileCode2,
  FolderGit2,
  GitBranch,
  Pencil,
  Search,
  Users,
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
    <main className="blueprint-grid min-h-[calc(100vh-3.5rem)] pb-24 pt-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Clean Unboxed Header */}
        <header className="border-b border-white/[0.08] pb-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <a
              href={guide.repo_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-sky-400 transition-colors hover:text-sky-300"
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>
                {guide.repo_owner}/{guide.repo_name}
              </span>
              <ExternalLink className="h-3 w-3" />
            </a>

            <div className="flex flex-wrap items-center gap-2">
              <CopyButton
                text={readmeBadge}
                label="README Badge"
                copiedLabel="Copied"
                variant="default"
              />
              <CopyButton
                text={liveUrl}
                label="Share"
                copiedLabel="Copied"
                variant="default"
              />
              <Link
                href={`/edit/${guide.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white"
              >
                <Pencil className="h-3.5 w-3.5 text-sky-400" />
                <span>Edit</span>
              </Link>
            </div>
          </div>

          <h1 className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {guide.title}
          </h1>

          {/* Minimal Tech Stack Line */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {guide.tech_stack.map((tech) => (
              <span
                key={tech}
                className="rounded-md bg-white/[0.05] px-2.5 py-0.5 font-mono text-xs text-slate-300"
              >
                {tech}
              </span>
            ))}
          </div>

          {/* Perspective Switcher + Summary */}
          <div className="mt-7 flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <p className="max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {perspective === "engineer"
                ? guide.tldr_summary
                : guide.pm_summary}
            </p>

            {/* Segmented Audience Toggle */}
            <div className="inline-flex shrink-0 rounded-lg border border-white/10 bg-slate-950/90 p-1">
              <button
                type="button"
                onClick={() => setPerspective("engineer")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  perspective === "engineer"
                    ? "bg-sky-500/20 text-sky-300"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Engineer</span>
              </button>
              <button
                type="button"
                onClick={() => setPerspective("pm")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  perspective === "pm"
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                <span>Product Manager</span>
              </button>
            </div>
          </div>
        </header>

        {/* Engineer View */}
        {perspective === "engineer" ? (
          <div className="mt-10 space-y-12">
            {/* Architecture Flow Diagram */}
            <section>
              <BlueprintCanvas
                code={guide.mermaid_diagram}
                title={`${guide.repo_owner}/${guide.repo_name} Architecture Flow`}
              />
            </section>

            {/* Sequential Module Walkthrough */}
            <section>
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-[family-name:var(--font-heading)] text-lg font-semibold text-white">
                    Execution Walkthrough ({filteredModules.length})
                  </h2>
                  <p className="text-xs text-slate-400">
                    Step-by-step breakdown of folders, entry files, and responsibilities
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-lg border border-white/10 bg-slate-950/80 p-0.5 font-mono text-xs">
                    {(["all", "core", "supporting"] as const).map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setRoleFilter(role)}
                        className={`rounded-md px-2.5 py-1 capitalize transition-colors cursor-pointer ${
                          roleFilter === role
                            ? "bg-white/10 text-white"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      value={moduleQuery}
                      onChange={(e) => setModuleQuery(e.target.value)}
                      placeholder="Filter modules..."
                      className="w-48 rounded-lg border border-white/10 bg-slate-950/80 py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 outline-none focus:border-sky-400/50"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {filteredModules.map((mod, index) => (
                  <article
                    key={mod.id}
                    className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0B101B]/90 p-5 transition-colors hover:border-white/15"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-sky-400">
                          {String(index + 1).padStart(2, "0")} • {mod.role}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-400">
                          <FolderGit2 className="h-3 w-3 text-sky-400" />
                          {mod.folder_path}
                        </span>
                      </div>

                      <h3 className="mt-2 font-[family-name:var(--font-heading)] text-base font-semibold text-white">
                        {mod.name}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-slate-400">
                        {mod.simple_explanation}
                      </p>
                    </div>

                    {mod.key_files.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5 border-t border-white/[0.06] pt-3">
                        {mod.key_files.map((file) => (
                          <span
                            key={file}
                            className="inline-flex items-center gap-1 rounded bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-slate-300"
                          >
                            <FileCode2 className="h-3 w-3 text-slate-400" />
                            {file}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          </div>
        ) : (
          /* Product Manager View */
          <div className="mt-10 space-y-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/[0.08] bg-[#0B101B]/90 p-5">
                <p className="font-mono text-xs text-emerald-400">
                  Primary Capabilities
                </p>
                <p className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-bold text-white">
                  {coreModules.length} Core Workflows
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Main user-facing features driving the product experience.
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#0B101B]/90 p-5">
                <p className="font-mono text-xs text-sky-400">
                  Supporting Systems
                </p>
                <p className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-bold text-white">
                  {supportingModules.length} Helper Modules
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Background utilities handling formatting, routing, and delivery.
                </p>
              </div>
            </div>

            <section>
              <h2 className="mb-4 font-[family-name:var(--font-heading)] text-lg font-semibold text-white">
                End-to-End Feature Journey
              </h2>

              <div className="space-y-3">
                {guide.modules.map((mod, idx) => (
                  <div
                    key={mod.id}
                    className="flex gap-4 rounded-xl border border-white/[0.08] bg-[#0B101B]/90 p-5"
                  >
                    <span className="font-mono text-xs font-semibold text-emerald-400">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="font-[family-name:var(--font-heading)] text-base font-semibold text-white">
                        {mod.name}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">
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