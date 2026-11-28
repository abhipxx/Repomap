import type { RepoGuide } from "./types";

export const EXPRESS_SEED_GUIDE: RepoGuide = {
  id: "00000000-0000-4000-8000-000000000001",
  slug: "expressjs-express",
  repo_url: "https://github.com/expressjs/express",
  repo_owner: "expressjs",
  repo_name: "express",
  title: "Express.js Web Framework Architecture",
  tldr_summary:
    "Express is a minimalist Node.js HTTP framework built around an Application factory, a sequential Router/Layer middleware pipeline, and thin prototype wrappers around Node's native IncomingMessage (req) and ServerResponse (res). Incoming requests enter app.handle(), traverse stacked middleware and route matchers in lib/router/, and terminate via res.send() or error middleware.",
  pm_summary:
    "Think of Express as an intelligent traffic controller for web requests. When a user visits a webpage or submits a form, Express receives that request and passes it through a customizable assembly line of checkpoints—checking authentication, parsing data, and loading the right response—before sending the final answer back to the user's browser.",
  tech_stack: ["Node.js", "JavaScript", "HTTP", "Middleware Pipeline", "Router"],
  mermaid_diagram: `flowchart LR
    Client["HTTP Client / Browser"] -->|"Incoming Request"| Entry["lib/express.js\\ncreateApplication()"]
    Entry -->|"Delegates to"| App["lib/application.js\\napp.handle(req, res)"]
    App -->|"Wraps req / res prototypes"| ReqRes["lib/request.js & lib/response.js\\nreq.query, res.json(), res.send()"]
    App -->|"Dispatches into"| Router["lib/router/index.js\\nRouter.handle()"]
    Router -->|"Matches path & method"| Layer["lib/router/layer.js\\nLayer Stack & Params"]
    Layer -->|"Runs handlers"| Route["lib/router/route.js\\nRoute.dispatch()"]
    Route -->|"Final response / next(err)"| Client
    App -.->|"Template rendering"| View["lib/view.js\\nView Engine"]`,
  modules: [
    {
      id: "mod-app-core",
      name: "Application Factory & Lifecycle",
      folder_path: "lib/application.js",
      simple_explanation:
        "Bootstraps the Express app instance, registers settings (app.set/get), mounts middleware with app.use(), lazily initializes the internal router, and coordinates template rendering.",
      key_files: ["lib/express.js", "lib/application.js", "index.js"],
      role: "core",
    },
    {
      id: "mod-router-pipeline",
      name: "Router & Middleware Layer Engine",
      folder_path: "lib/router/",
      simple_explanation:
        "Matches incoming URLs and HTTP verbs against an ordered stack of Layer objects, executing middleware sequentially via next() and branching to 4-argument error handlers when errors occur.",
      key_files: ["lib/router/index.js", "lib/router/route.js", "lib/router/layer.js"],
      role: "core",
    },
    {
      id: "mod-req-res",
      name: "Request & Response Enhancements",
      folder_path: "lib/request.js",
      simple_explanation:
        "Extends Node.js native HTTP req and res objects with ergonomic helpers such as req.get(), req.accepts(), res.status(), res.json(), res.send(), and cookie serialization.",
      key_files: ["lib/request.js", "lib/response.js", "lib/utils.js"],
      role: "core",
    },
    {
      id: "mod-view-engines",
      name: "View Rendering & Template Adapter",
      folder_path: "lib/view.js",
      simple_explanation:
        "Resolves view file paths and delegates rendering to pluggable template engines like EJS, Pug, or Handlebars during res.render() calls.",
      key_files: ["lib/view.js", "lib/middleware/init.js", "lib/middleware/query.js"],
      role: "supporting",
    },
  ],
  is_published: true,
  created_at: "2026-11-20T10:00:00.000Z",
  updated_at: "2026-11-27T09:30:00.000Z",
};

export function parseGitHubRepoUrl(repoUrl: string): {
  owner: string;
  repo: string;
  normalizedUrl: string;
  slug: string;
} {
  const trimmed = repoUrl.trim();
  const match = trimmed.match(
    /^(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?(?:\/.*)?$/i
  );

  if (!match) {
    throw new Error(
      `Invalid GitHub repository URL: "${repoUrl}". Expected format: https://github.com/{owner}/{repo}`
    );
  }

  const owner = match[1];
  const repo = match[2];
  const slug = `${owner}-${repo}`
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return {
    owner,
    repo,
    normalizedUrl: `https://github.com/${owner}/${repo}`,
    slug,
  };
}
