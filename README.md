# RepoMap — Interactive GitHub Codebase Blueprints via Claude MCP

**RepoMap** is a GitHub Codebase Onboarding & Visual Blueprint platform powered by your own Claude client over a remote **Model Context Protocol (MCP)** server — with **zero AI APIs, zero LLM SDKs, and zero AI keys inside the app**.

## Architecture

1. **Claude Reads the Codebase:** Your Claude Desktop / Claude Code client connects to RepoMap's stateless Streamable HTTP MCP server at `/api/mcp` and invokes `fetch_github_repo_context`.
2. **RepoMap Stores & Renders:** Claude analyzes the repository structure, manifests, and README, then calls `create_or_update_repo_guide` to store a Mermaid.js architecture diagram, dual-audience summaries (Engineer + Product Manager), and structured module cards.
3. **Human-in-the-Loop Editing & Public Sharing:** Teams inspect, refine, and publish blueprints via `/edit/[slug]` and share permanent onboarding URLs at `/guide/[slug]` with embeddable README badges.

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Run Locally (Zero-Config In-Memory Mode)

RepoMap includes a pre-seeded `expressjs/express` blueprint and an automatic in-memory fallback store, so it runs immediately without any `.env.local`:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **Launch Demo Workspace** (`demo@repomap.dev` / `demo1234`).

### 3. Optional: Configure Supabase Persistence

1. Copy `.env.example` to `.env.local` and fill in your Supabase URL, anon key, and service role key.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor to create the `guides` table, RLS policies, and pre-seed `expressjs/express`.

## Connecting Claude Desktop via Remote MCP

Add this to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "repomap": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "http://localhost:3000/api/mcp"
      ]
    }
  }
}
```

Replace `http://localhost:3000` with your deployed app URL in production.

### Exposed MCP Tools

- `fetch_github_repo_context` (`{ repo_url }`): Fetches a filtered file tree (excluding `node_modules`, `.git`, lockfiles, and binaries), dependency manifests (`package.json`, `requirements.txt`, `pyproject.toml`, `go.mod`, `Cargo.toml`), and `README.md` via GitHub's REST API.
- `create_or_update_repo_guide` (`{ repo_url, title, tldr_summary, pm_summary, tech_stack, mermaid_diagram, modules }`): Upserts the guide and returns both the Editor URL (`/edit/{slug}`) and Live Public URL (`/guide/{slug}`).
- `list_repo_guides` (`{}`): Lists all saved guides (`title`, `slug`, `repo_url`, `updated_at`).

## Verification

```bash
npm run build
```
