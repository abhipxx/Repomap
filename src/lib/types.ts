export type ModuleRole = "core" | "supporting";

export interface GuideModule {
  id: string;
  name: string;
  folder_path: string;
  simple_explanation: string;
  key_files: string[];
  role: ModuleRole;
}

export interface RepoGuide {
  id: string;
  slug: string;
  repo_url: string;
  repo_owner: string;
  repo_name: string;
  title: string;
  tldr_summary: string;
  pm_summary: string;
  tech_stack: string[];
  mermaid_diagram: string;
  modules: GuideModule[];
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateOrUpdateGuideInput {
  repo_url: string;
  title: string;
  tldr_summary: string;
  pm_summary: string;
  tech_stack: string[];
  mermaid_diagram: string;
  modules: Array<{
    id?: string;
    name: string;
    folder_path: string;
    simple_explanation: string;
    key_files: string[];
    role: ModuleRole;
  }>;
  is_published?: boolean;
}

export interface GuideSummary {
  id: string;
  slug: string;
  repo_url: string;
  repo_owner: string;
  repo_name: string;
  title: string;
  tech_stack: string[];
  module_count: number;
  is_published: boolean;
  updated_at: string;
}
