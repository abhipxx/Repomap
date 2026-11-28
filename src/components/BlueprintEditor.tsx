"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type { GuideModule, ModuleRole, RepoGuide } from "@/lib/types";
import { BlueprintCanvas } from "./BlueprintCanvas";

interface BlueprintEditorProps {
  initialGuide: RepoGuide;
}

type EditorTab = "overview" | "diagram" | "modules";

export function BlueprintEditor({ initialGuide }: BlueprintEditorProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>("overview");
  const [expandedId, setExpandedId] = useState<string | null>(
    initialGuide.modules[0]?.id ?? null
  );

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
    setExpandedId(id);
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
          : "Draft saved.",
      });
      setTimeout(() => setToast(null), 3500);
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
    <main className="blueprint-grid min-h-[calc(100vh-3.5rem)] pb-24 pt-8">
      {/* Toast Feedback */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium shadow-xl backdrop-blur-md ${
            toast.type === "success"
              ? "border-emerald-400/40 bg-emerald-950/90 text-emerald-200"
              : "border-rose-400/40 bg-rose-950/90 text-rose-200"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Clean Unboxed Header */}
        <header className="border-b border-white/[0.08] pb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:border-white/25 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </Link>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-sky-400">
                    {initialGuide.repo_owner}/{initialGuide.repo_name}
                  </span>
                  {dirty && (
                    <span className="font-mono text-[11px] text-amber-400">
                      • Unsaved changes
                    </span>
                  )}
                </div>
                <h1 className="font-[family-name:var(--font-heading)] text-xl font-bold text-white">
                  Edit Blueprint
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => {
                    setIsPublished(e.target.checked);
                    markDirty();
                  }}
                  className="h-3.5 w-3.5 accent-sky-400"
                />
                <span>Public</span>
              </label>

              <Link
                href={`/guide/${initialGuide.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-white/30 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Live View</span>
              </Link>

              <button
                type="button"
                onClick={handleSaveAndPublish}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-4 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300 disabled:opacity-60 cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>Save &amp; Publish</span>
              </button>
            </div>
          </div>

          {/* 3-Tab Studio Navigation */}
          <nav className="mt-6 flex gap-6">
            {(
              [
                { id: "overview", label: "Overview & Summaries" },
                { id: "diagram", label: "Architecture Diagram" },
                { id: "modules", label: `Modules (${modules.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 pb-2.5 text-xs font-medium transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? "border-sky-400 text-white"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </header>

        {/* Tab 1: Overview & Summaries */}
        {activeTab === "overview" && (
          <section className="mt-8 space-y-6 rounded-xl border border-white/[0.08] bg-[#0B101B]/90 p-6">
            <div>
              <label className="mb-1.5 block font-mono text-xs text-slate-400">
                Blueprint Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  markDirty();
                }}
                className="w-full rounded-lg border border-white/10 bg-slate-950/90 px-3.5 py-2 text-sm text-white outline-none focus:border-sky-400"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-mono text-xs text-sky-400">
                  Engineer Summary (Technical TL;DR)
                </label>
                <textarea
                  rows={5}
                  value={tldrSummary}
                  onChange={(e) => {
                    setTldrSummary(e.target.value);
                    markDirty();
                  }}
                  className="w-full rounded-lg border border-white/10 bg-slate-950/90 px-3.5 py-2.5 text-sm leading-relaxed text-slate-200 outline-none focus:border-sky-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-xs text-emerald-400">
                  Product Manager Summary (Plain-English Flow)
                </label>
                <textarea
                  rows={5}
                  value={pmSummary}
                  onChange={(e) => {
                    setPmSummary(e.target.value);
                    markDirty();
                  }}
                  className="w-full rounded-lg border border-white/10 bg-slate-950/90 px-3.5 py-2.5 text-sm leading-relaxed text-slate-200 outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block font-mono text-xs text-slate-400">
                Tech Stack Tags
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {techStack.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.06] px-2.5 py-1 font-mono text-xs text-slate-200"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTechTag(tag)}
                      aria-label={`Remove ${tag}`}
                      className="text-slate-400 hover:text-white cursor-pointer"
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
                    placeholder="Add tag..."
                    className="w-36 rounded-lg border border-white/10 bg-slate-950/90 px-2.5 py-1 font-mono text-xs text-white placeholder:text-slate-500 outline-none focus:border-sky-400"
                  />
                  <button
                    type="button"
                    onClick={addTechTag}
                    className="rounded-lg border border-white/10 px-2.5 py-1 text-xs text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Tab 2: Architecture Diagram Studio */}
        {activeTab === "diagram" && (
          <section className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#060911] lg:col-span-5">
              <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5">
                <span className="font-mono text-xs text-slate-300">
                  diagram.mmd
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  Live preview →
                </span>
              </div>
              <textarea
                value={mermaidDiagram}
                onChange={(e) => {
                  setMermaidDiagram(e.target.value);
                  markDirty();
                }}
                spellCheck={false}
                rows={18}
                className="min-h-[420px] w-full flex-1 resize-y bg-transparent p-4 font-mono text-xs leading-6 text-sky-100 outline-none"
              />
            </div>

            <div className="lg:col-span-7">
              <BlueprintCanvas
                code={mermaidDiagram}
                title="Live Blueprint Preview"
              />
            </div>
          </section>
        )}

        {/* Tab 3: Collapsible Module Walkthrough Editor */}
        {activeTab === "modules" && (
          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs text-slate-400">
                Click any module row to edit its folder path, explanation, or key files.
              </p>
              <button
                type="button"
                onClick={addModule}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-sky-400" />
                <span>Add Module</span>
              </button>
            </div>

            <div className="space-y-3">
              {modules.map((mod, idx) => {
                const isOpen = expandedId === mod.id;
                return (
                  <div
                    key={mod.id}
                    className="rounded-xl border border-white/[0.08] bg-[#0B101B]/90"
                  >
                    {/* Accordion Header */}
                    <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isOpen ? null : mod.id)
                        }
                        className="flex flex-1 items-center gap-3 text-left cursor-pointer"
                      >
                        {isOpen ? (
                          <ChevronDown className="h-4 w-4 text-slate-400" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-slate-400" />
                        )}
                        <span className="font-mono text-xs text-sky-400">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="font-medium text-sm text-white">
                          {mod.name}
                        </span>
                        <span className="hidden font-mono text-xs text-slate-500 sm:inline">
                          {mod.folder_path}
                        </span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveModule(idx, -1)}
                          disabled={idx === 0}
                          title="Move up"
                          className="rounded p-1.5 text-slate-400 hover:bg-white/5 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveModule(idx, 1)}
                          disabled={idx === modules.length - 1}
                          title="Move down"
                          className="rounded p-1.5 text-slate-400 hover:bg-white/5 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteModule(idx)}
                          title="Delete"
                          className="rounded p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Expanded Form */}
                    {isOpen && (
                      <div className="space-y-4 border-t border-white/[0.06] p-5">
                        <div className="grid gap-4 sm:grid-cols-3">
                          <div>
                            <label className="mb-1 block font-mono text-[11px] text-slate-400">
                              Module Name
                            </label>
                            <input
                              type="text"
                              value={mod.name}
                              onChange={(e) =>
                                updateModule(idx, { name: e.target.value })
                              }
                              className="w-full rounded-lg border border-white/10 bg-slate-950/90 px-3 py-1.5 text-sm text-white outline-none focus:border-sky-400"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block font-mono text-[11px] text-slate-400">
                              Folder / Entry Path
                            </label>
                            <input
                              type="text"
                              value={mod.folder_path}
                              onChange={(e) =>
                                updateModule(idx, {
                                  folder_path: e.target.value,
                                })
                              }
                              className="w-full rounded-lg border border-white/10 bg-slate-950/90 px-3 py-1.5 font-mono text-xs text-sky-300 outline-none focus:border-sky-400"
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
                              className="w-full rounded-lg border border-white/10 bg-slate-950/90 px-3 py-1.5 font-mono text-xs text-white outline-none focus:border-sky-400"
                            >
                              <option value="core">core</option>
                              <option value="supporting">supporting</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 block font-mono text-[11px] text-slate-400">
                            Explanation
                          </label>
                          <textarea
                            rows={3}
                            value={mod.simple_explanation}
                            onChange={(e) =>
                              updateModule(idx, {
                                simple_explanation: e.target.value,
                              })
                            }
                            className="w-full rounded-lg border border-white/10 bg-slate-950/90 px-3 py-2 text-xs leading-relaxed text-slate-200 outline-none focus:border-sky-400"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block font-mono text-[11px] text-slate-400">
                            Key Entry Files
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {mod.key_files.map((kf) => (
                              <span
                                key={kf}
                                className="inline-flex items-center gap-1 rounded bg-white/[0.05] px-2 py-0.5 font-mono text-[11px] text-slate-300"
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
                          <KeyFileInput
                            onAdd={(file) => addKeyFile(idx, file)}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function KeyFileInput({ onAdd }: { onAdd: (file: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <div className="mt-2 flex max-w-md items-center gap-1.5">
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
        className="rounded-lg border border-white/10 px-2.5 py-1 font-mono text-[11px] text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
      >
        + Add
      </button>
    </div>
  );
}
