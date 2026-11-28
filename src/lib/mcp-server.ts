import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { fetchGitHubRepoContext } from "./github";
import { listGuides, upsertGuide } from "./store";

const moduleSchema = z.object({
  id: z.string().optional().describe("Optional stable identifier for the module"),
  name: z.string().min(1).describe("Human-readable module name"),
  folder_path: z
    .string()
    .min(1)
    .describe("Primary folder or entry file path in the repo, e.g. lib/router/"),
  simple_explanation: z
    .string()
    .min(1)
    .describe("Plain-English explanation of what this module does"),
  key_files: z
    .array(z.string())
    .default([])
    .describe("List of important file paths inside this module"),
  role: z
    .enum(["core", "supporting"])
    .default("core")
    .describe("Whether this module is core architecture or supporting infrastructure"),
});

export function createRepoMapMcpServer(appBaseUrl: string): McpServer {
  const server = new McpServer(
    {
      name: "repomap-mcp",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
      instructions:
        "RepoMap MCP Server: Use fetch_github_repo_context to inspect a public GitHub repository, analyze its architecture, and push a structured visual onboarding blueprint with create_or_update_repo_guide.",
    }
  );

  // Tool 1: fetch_github_repo_context
  server.registerTool(
    "fetch_github_repo_context",
    {
      title: "Fetch GitHub Repository Context",
      description:
        "Fetches a public GitHub repository's filtered file tree (excluding node_modules, .git, lockfiles, and binary assets), README, and dependency manifests (package.json, requirements.txt, pyproject.toml, go.mod, Cargo.toml) so Claude can analyze the codebase.",
      inputSchema: {
        repo_url: z
          .string()
          .min(1)
          .describe("Public GitHub repository URL, e.g. https://github.com/expressjs/express"),
      },
    },
    async ({ repo_url }) => {
      try {
        const context = await fetchGitHubRepoContext(repo_url);
        return {
          content: [
            {
              type: "text",
              text: context.formattedContext,
            },
          ],
        };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to fetch GitHub repository context";
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Error fetching repository context: ${message}`,
            },
          ],
        };
      }
    }
  );

  // Tool 2: create_or_update_repo_guide
  server.registerTool(
    "create_or_update_repo_guide",
    {
      title: "Create or Update RepoMap Visual Guide",
      description:
        "Stores or updates an interactive onboarding blueprint and Mermaid.js architecture diagram for a GitHub repository in RepoMap, returning both the Editor URL and Live Public URL.",
      inputSchema: {
        repo_url: z
          .string()
          .min(1)
          .describe("Public GitHub repository URL, e.g. https://github.com/expressjs/express"),
        title: z.string().min(1).describe("Concise title for the architecture guide"),
        tldr_summary: z
          .string()
          .min(1)
          .describe("Plain-English technical TL;DR overview for developers"),
        pm_summary: z
          .string()
          .min(1)
          .describe("Non-technical product and business flow explanation for PMs and stakeholders"),
        tech_stack: z
          .array(z.string().min(1))
          .min(1)
          .describe("List of key technologies, languages, and frameworks"),
        mermaid_diagram: z
          .string()
          .min(1)
          .describe("Valid Mermaid.js flowchart syntax showing system architecture and data flow"),
        modules: z
          .array(moduleSchema)
          .min(1)
          .describe("Structured module breakdown cards for the repository"),
      },
    },
    async (args) => {
      try {
        const saved = await upsertGuide({
          repo_url: args.repo_url,
          title: args.title,
          tldr_summary: args.tldr_summary,
          pm_summary: args.pm_summary,
          tech_stack: args.tech_stack,
          mermaid_diagram: args.mermaid_diagram,
          modules: args.modules,
          is_published: true,
        });

        const base = appBaseUrl.replace(/\/+$/, "");
        const editorUrl = `${base}/edit/${saved.slug}`;
        const liveUrl = `${base}/guide/${saved.slug}`;
        const badgeMarkdown = `[![Visual Guide](https://img.shields.io/badge/Codebase-Visual_Blueprint-38bdf8?style=for-the-badge)](${liveUrl})`;

        return {
          content: [
            {
              type: "text",
              text: [
                `Saved RepoMap guide for ${saved.repo_owner}/${saved.repo_name} (slug: ${saved.slug}).`,
                "",
                `Editor URL: ${editorUrl}`,
                `Live Public URL: ${liveUrl}`,
                `Modules Saved: ${saved.modules.length}`,
                "",
                "README Badge Markdown:",
                badgeMarkdown,
              ].join("\n"),
            },
          ],
        };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to save repository guide";
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Error saving RepoMap guide: ${message}`,
            },
          ],
        };
      }
    }
  );

  // Tool 3: list_repo_guides
  server.registerTool(
    "list_repo_guides",
    {
      title: "List RepoMap Guides",
      description:
        "Returns all saved repository onboarding guides in RepoMap with their title, slug, repo_url, and updated_at timestamp.",
      inputSchema: {},
    },
    async () => {
      const guides = await listGuides(true);
      const summary = guides.map((g) => ({
        title: g.title,
        slug: g.slug,
        repo_url: g.repo_url,
        updated_at: g.updated_at,
      }));

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(summary, null, 2),
          },
        ],
      };
    }
  );

  return server;
}
