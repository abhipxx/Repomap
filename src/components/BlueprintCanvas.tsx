"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  AlertTriangle,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Cpu,
} from "lucide-react";
import { CopyButton } from "./CopyButton";

interface BlueprintCanvasProps {
  code: string;
  title?: string;
  compact?: boolean;
}

export function BlueprintCanvas({
  code,
  title = "Architecture Blueprint",
  compact = false,
}: BlueprintCanvasProps) {
  const reactId = useId().replace(/:/g, "");
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgMarkup, setSvgMarkup] = useState<string>("");
  const [renderError, setRenderError] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;

    async function renderMermaid() {
      const trimmed = code.trim();
      if (!trimmed) {
        setSvgMarkup("");
        setRenderError("No Mermaid diagram source provided.");
        return;
      }

      try {
        const mermaidModule = await import("mermaid");
        const mermaid = mermaidModule.default;

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "loose",
          theme: "base",
          flowchart: {
            useMaxWidth: false,
            htmlLabels: true,
            curve: "basis",
            padding: 18,
          },
          themeVariables: {
            darkMode: true,
            background: "#090D16",
            primaryColor: "#0F172A",
            primaryTextColor: "#F1F5F9",
            primaryBorderColor: "#38BDF8",
            secondaryColor: "#111C33",
            secondaryTextColor: "#E2E8F0",
            secondaryBorderColor: "#10B981",
            tertiaryColor: "#1E293B",
            tertiaryTextColor: "#FDE68A",
            tertiaryBorderColor: "#F59E0B",
            lineColor: "#38BDF8",
            textColor: "#E2E8F0",
            fontFamily: "JetBrains Mono, monospace",
            fontSize: "13px",
            edgeLabelBackground: "#0B1120",
          },
        });

        const uniqueId = `repomap-mermaid-${reactId}-${Date.now()}`;
        const { svg } = await mermaid.render(uniqueId, trimmed);
        if (!cancelled) {
          setSvgMarkup(svg);
          setRenderError(null);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Invalid Mermaid.js syntax. Check node brackets and arrow tokens.";
          setRenderError(message);
        }
      }
    }

    const timer = setTimeout(renderMermaid, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [code, reactId]);

  useEffect(() => {
    function handleFsChange() {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    }
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  async function toggleFullscreen() {
    if (!containerRef.current) return;
    try {
      if (document.fullscreenElement === containerRef.current) {
        await document.exitFullscreen();
      } else {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  }

  return (
    <div
      ref={containerRef}
      className={`flex flex-col overflow-hidden rounded-2xl border border-sky-400/20 bg-[#080C15] shadow-[0_0_50px_-15px_rgba(56,189,248,0.2)] ${
        isFullscreen ? "fixed inset-0 z-50 rounded-none" : ""
      }`}
    >
      {/* Blueprint Canvas Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-slate-950/80 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-6 w-6 items-center justify-center rounded border border-sky-400/30 bg-sky-500/10">
            <Cpu className="h-3.5 w-3.5 text-sky-400" />
          </div>
          <span className="font-mono text-xs font-medium tracking-wide text-slate-200">
            {title}
          </span>
          <span className="hidden rounded border border-emerald-400/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300 sm:inline-block">
            SVG LIVE
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <CopyButton
            text={code}
            label="Mermaid"
            copiedLabel="Copied"
            variant="ghost"
            className="hidden sm:inline-flex"
          />
          <div className="flex items-center rounded-lg border border-white/10 bg-slate-900/90 p-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.15).toFixed(2))))}
              aria-label="Zoom out"
              className="rounded p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-sky-300 cursor-pointer"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[3.2rem] text-center font-mono text-[11px] text-slate-300">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.15).toFixed(2))))}
              aria-label="Zoom in"
              className="rounded p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-sky-300 cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Reset zoom"
              className="rounded p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-sky-300 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-slate-900/90 p-1.5 text-slate-300 transition-colors hover:border-sky-400/40 hover:text-sky-300 cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Canvas Viewport */}
      <div
        className={`blueprint-dots relative flex-1 overflow-auto p-6 ${
          isFullscreen
            ? "min-h-[calc(100vh-3.5rem)]"
            : compact
              ? "min-h-[320px] max-h-[440px]"
              : "min-h-[400px] max-h-[600px]"
        }`}
      >
        {renderError ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/5 p-6 text-center">
            <AlertTriangle className="mb-3 h-8 w-8 text-amber-400" />
            <p className="font-[family-name:var(--font-heading)] text-sm font-semibold text-amber-200">
              Blueprint Diagram Syntax Notice
            </p>
            <p className="mt-1.5 max-w-lg font-mono text-xs text-amber-300/80">
              {renderError}
            </p>
            <pre className="mt-4 max-h-40 w-full max-w-xl overflow-auto rounded-lg border border-white/10 bg-slate-950/90 p-3 text-left font-mono text-[11px] text-slate-400">
              {code}
            </pre>
          </div>
        ) : (
          <div className="flex min-h-[280px] w-full items-center justify-center">
            <div
              className="mermaid-blueprint origin-center transition-transform duration-150"
              style={{ transform: `scale(${zoom})` }}
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
