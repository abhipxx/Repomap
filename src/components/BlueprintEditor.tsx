"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Code2,
  ExternalLink,
  FileCode,
  Layers,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Tag,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type { GuideModule, ModuleRole, RepoGuide } from "@/lib/types";
import { BlueprintCanvas } from "./BlueprintCanvas";

interface BlueprintEditorProps {
  initialGuide: RepoGuide;
}

export function BlueprintEditor({ initialGuide }: BlueprintEditorProps) {
  const [title, setTitle] = useState(initialGuide.title);
  const [tldrSummary, setTldrSummary] = useState(initialGuide.tldr_summary);
  const [pmSummary, setPmSummary] = useState(initialGuide.pm_summary);
  const [techStack, setTechStack] = useState<string[]>(initialGuide.tech_stack);
  const [newTag, setNewTag] = useState("");
  const [mermaidDiagram, setMermaidDiagram] = useState(
    initialGuide.mermaid_diagram
  );
  const [modules, setModules] = useState<GuideModule[]>(initialGuide.modules);
  const [isPublished, setIsPublished] = useState(initialGuide.is_published);

  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  function markDirty() {
    if (!dirty) setDirty(true);
  }

  function addTechTag() {
    const trimmed = newTag.trim();
    if (!trimmed) return;
    if (!techStack.includes(trimmed)) {
      setTechStack((prev) => [...prev, trimmed]);
      markDirty();
    }
    setNewTag("");
  }

  function removeTechTag(tag: string) {
    setTechStack((prev) => prev.filter((t) => t !== tag));
    markDirty();
  }

  function updateModule(index: number, patch: Partial<GuideModule>) {
    setModules((prev) =>
      prev.map((mod, i) => (i === index ? { ...mod, ...patch } : mod))
    );
    markDirty();
  }

  function addModule() {
    const id = `mod-${Date.now().toString(36)}`;
    setModules((prev) => [
      ...prev,
      {
        id,
        name: "New Architecture Module",
        folder_path: "src/module/",
        simple_explanation: "Describe what this module owns and how it connects.",
        key_files: ["src/module/index.ts"],
        role: "core",
      },
    ]);
    markDirty();
  }

  function deleteModule(index: number) {
    setModules((prev) => prev.filter((_, i) => i !== index));
    markDirty();
  }

  function moveModule(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= modules.length) return;
    setModules((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
    markDirty();
  }

  function addKeyFile(modIndex: number, filePath: string) {
    const trimmed = filePath.trim();
    if (!trimmed) return;
    const mod = modules[modIndex];
    if (mod.key_files.includes(trimmed)) return;
    updateModule(modIndex, { key_files: [...mod.key_files, trimmed] });
  }

  function removeKeyFile(modIndex: number, filePath: string) {
    const mod = modules[modIndex];
    updateModule(modIndex, {
      key_files: mod.key_files.filter((f) => f !== filePath),
    });
  }

  async function handleSaveAndPublish() {
    setSaving(true);
    setToast(null);
    try {
      const res = await fetch(`/api/guides/${initialGuide.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          tldr_summary: tldrSummary,
          pm_summary: pmSummary,
          tech_stack: techStack,
          mermaid_diagram: mermaidDiagram,
          modules,
          is_published: isPublished,
        }),
      });

      const data = (await res.json()) as { guide?: RepoGuide; error?: string };
      if (!res.ok) {
        setToast({
          type: "error",
          message: data.error ?? "Failed to save blueprint.",
        });
        return;
      }

      setDirty(false);
      setToast({
        type: "success",
        message: isPublished
          ? "Blueprint saved & published live!"
          : "Draft blueprint saved.",
      });
      setTimeout(() => setToast(null), 4000);
    } catch {
      setToast({
        type: "error",
        message: "Network error while saving changes.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="blueprint-grid min-h-[calc(100vh-4rem)] pb-20 pt-8">
      {/* Floating Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-xl ${
            toast.type === "success"
              ? "border-emerald-400/40 bg-emerald-950/90 text-emerald-200"
              : "border-rose-400/40 bg-rose-950/90 text-rose-200"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Sticky Action Bar */}
        <div className="glass-panel mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-sky-400/40 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-sky-300">
                  {initialGuide.repo_owner}/{initialGuide.repo_name}
                </span>
                {dirty && (
                  <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-medium text-amber-300">
                    Human Edited • Unsaved
                  </span>
                )}
              </div>
              <p className="font-[family-name:var(--font-heading)] text-base font-bold text-white sm:text-lg">
                Blueprint Visual Studio
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => {
                  setIsPublished(e.target.checked);
                  markDirty();
                }}
                className="h-3.5 w-3.5 accent-emerald-400"
              />
              <span>Publicly Visible</span>
            </label>

            <Link
              href={`/guide/${initialGuide.slug}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/10 px-3.5 py-2 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/20"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View Live Guide</span>
            </Link>

            <button
              type="button"
              onClick={handleSaveAndPublish}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 px-5 py-2 text-xs font-bold text-slate-950 shadow-[0_0_24px_rgba(245,158,11,0.3)] transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>Save &amp; Publish Live</span>
            </button>
          </div>
        </div>

        {/* Section 1: Metadata & Dual Summaries */}
        <section className="glass-panel rounded-2xl p-6">
          <div className="mb-5 flex items-center gap-2 border-b border-white/[0.08] pb-3">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <h2 className="font-[family-name:var(--font-heading)] text-base font-bold text-white">
              Guide Identity &amp; Audience Summaries
            </h2>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="lg:col-span-2">
              <label className="mb-1.5 block font-mono text-xs text-slate-300">
                Blueprint Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  markDirty();
                }}
                className="w-full rounded-xl border border-white/15 bg-slate-950/90 px-4 py-2.5 text-sm font-medium text-white outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 font-mono text-xs text-sky-300">
                <Code2 className="h-3.5 w-3.5" />
                Developer TL;DR Summary (Engineer Mode)
              </label>
              <textarea
                rows={4}
                value={tldrSummary}
                onChange={(e) => {
                  setTldrSummary(e.target.value);
                  markDirty();
                }}
                className="w-full rounded-xl border border-white/15 bg-slate-950/90 px-4 py-3 text-sm leading-relaxed text-slate-100 outline-none focus:border-sky-400"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 font-mono text-xs text-emerald-300">
                <Users className="h-3.5 w-3.5" />
                Product Manager Summary (Non-Tech Mode)
              </label>
              <textarea
                rows={4}
                value={pmSummary}
                onChange={(e) => {
                  setPmSummary(e.target.value);
                  markDirty();
                }}
                className="w-full rounded-xl border border-white/15 bg-slate-950/90 px-4 py-3 text-sm leading-relaxed text-slate-100 outline-none focus:border-emerald-400"
              />
            </div>

            {/* Tech Stack Tags */}
            <div className="lg:col-span-2">
              <label className="mb-2 flex items-center gap-1.5 font-mono text-xs text-slate-300">
                <Tag className="h-3.5 w-3.5 text-sky-400" />
                Tech Stack Tags
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {techStack.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-500/10 px-2.5 py-1 font-mono text-xs text-sky-200"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTechTag(tag)}
                      aria-label={`Remove ${tag}`}
                      className="rounded p-0.5 text-sky-300/70 hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <div className="inline-flex items-center gap-1.5">
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTechTag();
                      }
                    }}
                    placeholder="Add tag + Enter"
                    className="w-40 rounded-lg border border-white/15 bg-slate-950/90 px-3 py-1 font-mono text-xs text-white placeholder:text-slate-500 outline-none focus:border-sky-400"
                  />
                  <button
                    type="button"
                    onClick={addTechTag}
                    className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-sky-400/40 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Split-Pane Mermaid Diagram Studio */}
        <section className="mt-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-sky-400" />
              <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-white">
                Split-Pane Mermaid Diagram Studio
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-400">
              Edits on the left update the SVG Blueprint Canvas on the right in real time
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Dark-Mode Code Editor */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-amber-400/25 bg-[#060911] lg:col-span-5">
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-slate-950/90 px-4 py-2.5">
                <span className="font-mono text-xs font-semibold text-amber-300">
                  diagram.mmd
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  Mermaid Flowchart Syntax
                </span>
              </div>
              <textarea
                value={mermaidDiagram}
                onChange={(e) => {
                  setMermaidDiagram(e.target.value);
                  markDirty();
                }}
                spellCheck={false}
                rows={16}
                className="min-h-[380px] w-full flex-1 resize-y bg-[#060911] p-4 font-mono text-xs leading-6 text-sky-100 outline-none focus:ring-1 focus:ring-amber-400/40"
              />
            </div>

            {/* Right: Live SVG Blueprint Preview */}
            <div className="lg:col-span-7">
              <BlueprintCanvas
                code={mermaidDiagram}
                title="Live Blueprint Preview"
              />
            </div>
          </div>
        </section>

        {/* Section 3: Interactive Module Cards Editor */}
        <section className="mt-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-white">
                Interactive Module Cards ({modules.length})
              </h2>
              <p className="text-xs text-slate-400">
                Customize module explanations, folder paths, key files, and display order.
              </p>
            </div>
            <button
              type="button"
              onClick={addModule}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Module</span>
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {modules.map((mod, idx) => (
              <div
                key={mod.id}
                className="glass-panel flex flex-col justify-between rounded-2xl p-5"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
                    <span className="font-mono text-xs text-slate-400">
                      MODULE #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveModule(idx, -1)}
                        disabled={idx === 0}
                        title="Move module up"
                        className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:border-sky-400/40 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveModule(idx, 1)}
                        disabled={idx === modules.length - 1}
                        title="Move module down"
                        className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:border-sky-400/40 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteModule(idx)}
                        title="Delete module"
                        className="rounded-lg border border-rose-400/25 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block font-mono text-[11px] text-slate-400">
                        Module Name
                      </label>
                      <input
                        type="text"
                        value={mod.name}
                        onChange={(e) =>
                          updateModule(idx, { name: e.target.value })
                        }
                        className="w-full rounded-lg border border-white/15 bg-slate-950/90 px-3 py-2 text-sm font-medium text-white outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] text-slate-400">
                        Role
                      </label>
                      <select
                        value={mod.role}
                        onChange={(e) =>
                          updateModule(idx, {
                            role: e.target.value as ModuleRole,
                          })
                        }
                        className="w-full rounded-lg border border-white/15 bg-slate-950/90 px-2.5 py-2 font-mono text-xs text-white outline-none focus:border-amber-400"
                      >
                        <option value="core">core</option>
                        <option value="supporting">supporting</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-slate-400">
                      Folder / Entry Path
                    </label>
                    <input
                      type="text"
                      value={mod.folder_path}
                      onChange={(e) =>
                        updateModule(idx, { folder_path: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/15 bg-slate-950/90 px-3 py-1.5 font-mono text-xs text-sky-300 outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-slate-400">
                      Plain-English Explanation
                    </label>
                    <textarea
                      rows={3}
                      value={mod.simple_explanation}
                      onChange={(e) =>
                        updateModule(idx, {
                          simple_explanation: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-white/15 bg-slate-950/90 px-3 py-2 text-xs leading-relaxed text-slate-200 outline-none focus:border-amber-400"
                    />
                  </div>

                  {/* Key Files Editor */}
                  <div>
                    <label className="mb-1.5 flex items-center gap-1 font-mono text-[11px] text-slate-400">
                      <FileCode className="h-3 w-3 text-emerald-400" />
                      Key Files
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {mod.key_files.map((kf) => (
                        <span
                          key={kf}
                          className="inline-flex items-center gap-1 rounded border border-white/10 bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                        >
                          {kf}
                          <button
                            type="button"
                            onClick={() => removeKeyFile(idx, kf)}
                            className="text-slate-400 hover:text-rose-300 cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <KeyFileInput onAdd={(file) => addKeyFile(idx, file)} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function KeyFileInput({ onAdd }: { onAdd: (file: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <div className="mt-2 flex items-center gap-1.5">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onAdd(value);
            setValue("");
          }
        }}
        placeholder="Add file path (e.g. lib/router/index.js)"
        className="flex-1 rounded-lg border border-white/10 bg-slate-950/80 px-2.5 py-1 font-mono text-[11px] text-white placeholder:text-slate-600 outline-none focus:border-sky-400"
      />
      <button
        type="button"
        onClick={() => {
          onAdd(value);
          setValue("");
        }}
        className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-slate-200 hover:border-sky-400/40 cursor-pointer"
      >
        + File
      </button>
    </div>
  );
}
