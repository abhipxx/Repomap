import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";
import { EXPRESS_SEED_GUIDE, parseGitHubRepoUrl } from "./seed-data";
import type { CreateOrUpdateGuideInput, GuideModule, RepoGuide } from "./types";

declare global {
  var __repomapMemoryStore: Map<string, RepoGuide> | undefined;
}

function getMemoryStore(): Map<string, RepoGuide> {
  if (!globalThis.__repomapMemoryStore) {
    const store = new Map<string, RepoGuide>();
    store.set(EXPRESS_SEED_GUIDE.slug, structuredClone(EXPRESS_SEED_GUIDE));
    globalThis.__repomapMemoryStore = store;
  }
  return globalThis.__repomapMemoryStore;
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();

  if (!url || !key) return false;
  if (url.includes("your-project-id") || key.includes("your-supabase")) return false;
  return url.startsWith("http://") || url.startsWith("https://");
}

export function getStorageMode(): "supabase" | "memory" {
  return isSupabaseConfigured() ? "supabase" : "memory";
}

function getSupabaseServerClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )!.trim();

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function normalizeModules(
  modules: CreateOrUpdateGuideInput["modules"]
): GuideModule[] {
  return modules.map((mod, idx) => ({
    id: mod.id?.trim() || `mod-${idx + 1}-${randomUUID().slice(0, 6)}`,
    name: mod.name.trim(),
    folder_path: mod.folder_path.trim(),
    simple_explanation: mod.simple_explanation.trim(),
    key_files: mod.key_files.map((f) => f.trim()).filter(Boolean),
    role: mod.role === "supporting" ? "supporting" : "core",
  }));
}

function normalizeGuideRow(row: Record<string, unknown>): RepoGuide {
  return {
    id: String(row.id),
    slug: String(row.slug),
    repo_url: String(row.repo_url),
    repo_owner: String(row.repo_owner),
    repo_name: String(row.repo_name),
    title: String(row.title),
    tldr_summary: String(row.tldr_summary ?? ""),
    pm_summary: String(row.pm_summary ?? ""),
    tech_stack: Array.isArray(row.tech_stack)
      ? row.tech_stack.map((item) => String(item))
      : [],
    mermaid_diagram: String(row.mermaid_diagram ?? ""),
    modules: Array.isArray(row.modules)
      ? (row.modules as GuideModule[])
      : [],
    is_published: row.is_published !== false,
    created_at: String(row.created_at ?? new Date().toISOString()),
    updated_at: String(row.updated_at ?? new Date().toISOString()),
  };
}

export async function listGuides(includeUnpublished = true): Promise<RepoGuide[]> {
  const supabase = getSupabaseServerClient();

  if (supabase) {
    try {
      let query = supabase
        .from("guides")
        .select("*")
        .order("updated_at", { ascending: false });

      if (!includeUnpublished) {
        query = query.eq("is_published", true);
      }

      const { data, error } = await query;
      if (!error && data) {
        return data.map((row) => normalizeGuideRow(row as Record<string, unknown>));
      }
      console.warn("[RepoMap] Supabase listGuides fallback to memory:", error?.message);
    } catch (err) {
      console.warn("[RepoMap] Supabase listGuides error, using memory store:", err);
    }
  }

  const all = Array.from(getMemoryStore().values());
  const filtered = includeUnpublished ? all : all.filter((g) => g.is_published);
  return filtered
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .map((g) => structuredClone(g));
}

export async function getGuideBySlug(slug: string): Promise<RepoGuide | null> {
  const cleanSlug = slug.trim().toLowerCase();
  const supabase = getSupabaseServerClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("guides")
        .select("*")
        .eq("slug", cleanSlug)
        .maybeSingle();

      if (!error && data) {
        return normalizeGuideRow(data as Record<string, unknown>);
      }
      if (error) {
        console.warn("[RepoMap] Supabase getGuideBySlug fallback to memory:", error.message);
      }
    } catch (err) {
      console.warn("[RepoMap] Supabase getGuideBySlug error, using memory store:", err);
    }
  }

  const found = getMemoryStore().get(cleanSlug);
  return found ? structuredClone(found) : null;
}

export async function upsertGuide(
  input: CreateOrUpdateGuideInput
): Promise<RepoGuide> {
  const { owner, repo, normalizedUrl, slug } = parseGitHubRepoUrl(input.repo_url);
  const now = new Date().toISOString();
  const normalizedModules = normalizeModules(input.modules);
  const normalizedTechStack = input.tech_stack.map((t) => t.trim()).filter(Boolean);

  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const payload = {
        slug,
        repo_url: normalizedUrl,
        repo_owner: owner,
        repo_name: repo,
        title: input.title.trim(),
        tldr_summary: input.tldr_summary.trim(),
        pm_summary: input.pm_summary.trim(),
        tech_stack: normalizedTechStack,
        mermaid_diagram: input.mermaid_diagram.trim(),
        modules: normalizedModules,
        is_published: input.is_published ?? true,
        updated_at: now,
      };

      const { data, error } = await supabase
        .from("guides")
        .upsert(payload, { onConflict: "slug" })
        .select("*")
        .single();

      if (!error && data) {
        return normalizeGuideRow(data as Record<string, unknown>);
      }
      console.warn("[RepoMap] Supabase upsertGuide fallback to memory:", error?.message);
    } catch (err) {
      console.warn("[RepoMap] Supabase upsertGuide error, using memory store:", err);
    }
  }

  const store = getMemoryStore();
  const existing = store.get(slug);
  const guide: RepoGuide = {
    id: existing?.id ?? randomUUID(),
    slug,
    repo_url: normalizedUrl,
    repo_owner: owner,
    repo_name: repo,
    title: input.title.trim(),
    tldr_summary: input.tldr_summary.trim(),
    pm_summary: input.pm_summary.trim(),
    tech_stack: normalizedTechStack,
    mermaid_diagram: input.mermaid_diagram.trim(),
    modules: normalizedModules,
    is_published: input.is_published ?? existing?.is_published ?? true,
    created_at: existing?.created_at ?? now,
    updated_at: now,
  };

  store.set(slug, guide);
  return structuredClone(guide);
}

export async function updateGuideBySlug(
  slug: string,
  patch: Partial<
    Pick<
      RepoGuide,
      | "title"
      | "tldr_summary"
      | "pm_summary"
      | "tech_stack"
      | "mermaid_diagram"
      | "modules"
      | "is_published"
    >
  >
): Promise<RepoGuide | null> {
  const cleanSlug = slug.trim().toLowerCase();
  const existing = await getGuideBySlug(cleanSlug);
  if (!existing) return null;

  const now = new Date().toISOString();
  const updated: RepoGuide = {
    ...existing,
    title: patch.title !== undefined ? patch.title.trim() : existing.title,
    tldr_summary:
      patch.tldr_summary !== undefined
        ? patch.tldr_summary.trim()
        : existing.tldr_summary,
    pm_summary:
      patch.pm_summary !== undefined ? patch.pm_summary.trim() : existing.pm_summary,
    tech_stack:
      patch.tech_stack !== undefined
        ? patch.tech_stack.map((t) => t.trim()).filter(Boolean)
        : existing.tech_stack,
    mermaid_diagram:
      patch.mermaid_diagram !== undefined
        ? patch.mermaid_diagram.trim()
        : existing.mermaid_diagram,
    modules:
      patch.modules !== undefined
        ? normalizeModules(patch.modules)
        : existing.modules,
    is_published:
      patch.is_published !== undefined ? patch.is_published : existing.is_published,
    updated_at: now,
  };

  const supabase = getSupabaseServerClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("guides")
        .update({
          title: updated.title,
          tldr_summary: updated.tldr_summary,
          pm_summary: updated.pm_summary,
          tech_stack: updated.tech_stack,
          mermaid_diagram: updated.mermaid_diagram,
          modules: updated.modules,
          is_published: updated.is_published,
          updated_at: now,
        })
        .eq("slug", cleanSlug)
        .select("*")
        .single();

      if (!error && data) {
        return normalizeGuideRow(data as Record<string, unknown>);
      }
      console.warn("[RepoMap] Supabase updateGuideBySlug fallback to memory:", error?.message);
    } catch (err) {
      console.warn("[RepoMap] Supabase updateGuideBySlug error, using memory store:", err);
    }
  }

  getMemoryStore().set(cleanSlug, updated);
  return structuredClone(updated);
}

export async function deleteGuideBySlug(slug: string): Promise<boolean> {
  const cleanSlug = slug.trim().toLowerCase();
  const supabase = getSupabaseServerClient();

  if (supabase) {
    try {
      const { error } = await supabase.from("guides").delete().eq("slug", cleanSlug);
      if (!error) {
        return true;
      }
      console.warn("[RepoMap] Supabase deleteGuideBySlug fallback to memory:", error.message);
    } catch (err) {
      console.warn("[RepoMap] Supabase deleteGuideBySlug error, using memory store:", err);
    }
  }

  return getMemoryStore().delete(cleanSlug);
}
