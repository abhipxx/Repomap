# RepoMap

[![Live App](https://img.shields.io/badge/Live_Demo-repomap--khaki.vercel.app-0ea5e9?style=for-the-badge)](https://repomap-khaki.vercel.app)
[![MCP Endpoint](https://img.shields.io/badge/MCP-Streamable_HTTP-10b981?style=for-the-badge)](https://repomap-khaki.vercel.app/api/mcp)

**RepoMap** is a zero-LLM-key **Model Context Protocol (MCP) server** and interactive web studio that turns any public GitHub repository into a living, visual onboarding blueprint—complete with Mermaid architecture diagrams, dual **Engineer / Product Manager** perspectives, module-by-module walkthroughs, and embeddable `README.md` badges.

---

## Why RepoMap?

Reading a new codebase from scratch is slow, and static architecture docs go stale within weeks. RepoMap bridges your AI client directly to a live visual publishing studio without requiring any embedded LLM API keys on the server:

- **Zero Embedded LLM Keys:** RepoMap acts purely as a structured context-fetching and publishing tool. Your MCP client (Claude Desktop, Cursor, VS Code, or Claude Web) supplies the intelligence while RepoMap handles repository parsing, schema validation, persistence, and interactive rendering.
- **Dual-Audience Onboarding:** Every blueprint generates both a technical **Engineer TL;DR** (entry points, data flow, module boundaries) and a business-focused **Product Manager Summary** (capabilities, user value, architectural trade-offs) with a one-click toggle.
- **Interactive Mermaid Flow Diagrams:** Automatically renders clean, zoomable system architecture diagrams alongside structured execution walkthrough cards.
- **Live Studio Editor (`/edit/[slug]`):** Fine-tune summaries, edit Mermaid nodes, refine module cards, and save updates directly to the database.
- **Viral README Badges:** Copy a single-line Markdown badge from any guide and embed it at the top of a GitHub repository's `README.md` so visitors can jump straight into the live architecture map.

---

## Live Architecture & Flow

```text
┌─────────────────────┐      Streamable HTTP (MCP)      ┌──────────────────────────────┐
│   Claude Desktop /  │ ──────────────────────────────► │   Next.js App Router (/api/mcp) │
│   MCP Client        │ ◄────────────────────────────── │   • fetch_github_repo_context │
└─────────────────────┘                                 │   • create_or_update_repo_guide│
                                                        │   • list_repo_guides          │
                                                        └──────────────┬───────────────┘
                                                                       │
                                           ┌───────────────────────────┴───────────────────────────┐
                                           ▼                                                       ▼
                            ┌──────────────────────────────┐                        ┌──────────────────────────────┐
                            │        GitHub REST API       │                        │      Supabase Postgres       │
                            │  Repo tree, manifests & docs │                        │  guides table + RLS policies │
                            └──────────────────────────────┘                        └──────────────┬───────────────┘
                                                                                                   │
                                                                                                   ▼
                                                                                    ┌──────────────────────────────┐
                                                                                    │      RepoMap Web Studio      │
                                                                                    │  • Public Guide (/guide/...) │
                                                                                    │  • Studio Editor (/edit/...) │
                                                                                    │  • Dashboard (/dashboard)    │
                                                                                    └──────────────────────────────┘
