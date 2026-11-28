import { parseGitHubRepoUrl } from "./seed-data";

const IGNORED_PATH_SEGMENTS = [
  "node_modules/",
  ".git/",
  "dist/",
  "build/",
  ".next/",
  "coverage/",
  "__pycache__/",
  ".venv/",
  "venv/",
  "vendor/",
];

const IGNORED_FILES = new Set([
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  "bun.lockb",
  "cargo.lock",
  "poetry.lock",
  "gemfile.lock",
  "composer.lock",
  "go.sum",
  ".ds_store",
  "thumbs.db",
]);

const BINARY_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".bmp",
  ".tiff",
  ".svg",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".eot",
  ".pdf",
  ".zip",
  ".tar",
  ".gz",
  ".7z",
  ".rar",
  ".mp4",
  ".webm",
  ".mov",
  ".mp3",
  ".wav",
  ".ogg",
  ".exe",
  ".dll",
  ".so",
  ".dylib",
  ".bin",
  ".wasm",
  ".map",
  ".pyc",
  ".class",
]);

function shouldIncludeFile(filePath: string): boolean {
  const lower = filePath.toLowerCase();

  if (IGNORED_PATH_SEGMENTS.some((seg) => lower.includes(seg) || lower.startsWith(seg))) {
    return false;
  }

  const filename = lower.split("/").pop() ?? lower;
  if (IGNORED_FILES.has(filename)) {
    return false;
  }

  const dotIndex = filename.lastIndexOf(".");
  if (dotIndex !== -1) {
    const ext = filename.slice(dotIndex);
    if (BINARY_EXTENSIONS.has(ext)) {
      return false;
    }
  }

  return true;
}

function getGitHubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "RepoMap-MCP/1.0",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  return headers;
}

async function fetchGitHubFileContent(
  owner: string,
  repo: string,
  path: string
): Promise<string | null> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${path}`,
      {
        headers: getGitHubHeaders(),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return null;
    }

    const data = (await res.json()) as {
      content?: string;
      encoding?: string;
      download_url?: string;
    };

    if (data.content && data.encoding === "base64") {
      return Buffer.from(data.content, "base64").toString("utf-8");
    }

    if (data.download_url) {
      const rawRes = await fetch(data.download_url, { cache: "no-store" });
      if (rawRes.ok) {
        return await rawRes.text();
      }
    }

    return null;
  } catch {
    return null;
  }
}

export interface GitHubRepoContextResult {
  owner: string;
  repo: string;
  normalizedUrl: string;
  defaultBranch: string;
  description: string;
  language: string | null;
  stars: number;
  totalTreeEntries: number;
  filteredFiles: string[];
  truncated: boolean;
  readme: string | null;
  manifests: Array<{ filename: string; content: string }>;
  formattedContext: string;
}

export async function fetchGitHubRepoContext(
  repoUrl: string
): Promise<GitHubRepoContextResult> {
  const { owner, repo, normalizedUrl } = parseGitHubRepoUrl(repoUrl);
  const headers = getGitHubHeaders();

  const [metaRes, treeRes] = await Promise.all([
    fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`, {
      headers,
      cache: "no-store",
    }),
    fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/HEAD?recursive=1`,
      {
        headers,
        cache: "no-store",
      }
    ),
  ]);

  if (!metaRes.ok) {
    const errText = await metaRes.text().catch(() => "");
    throw new Error(
      `GitHub API error (${metaRes.status}) while fetching repository metadata for ${owner}/${repo}: ${errText || metaRes.statusText}`
    );
  }

  if (!treeRes.ok) {
    const errText = await treeRes.text().catch(() => "");
    throw new Error(
      `GitHub API error (${treeRes.status}) while fetching file tree for ${owner}/${repo}: ${errText || treeRes.statusText}`
    );
  }

  const meta = (await metaRes.json()) as {
    default_branch?: string;
    description?: string | null;
    language?: string | null;
    stargazers_count?: number;
  };

  const treeData = (await treeRes.json()) as {
    tree?: Array<{ path: string; type: "blob" | "tree" | string }>;
    truncated?: boolean;
  };

  const allBlobs = (treeData.tree ?? [])
    .filter((entry) => entry.type === "blob")
    .map((entry) => entry.path);

  const filtered = allBlobs.filter(shouldIncludeFile);
  const maxFiles = 400;
  const displayedFiles = filtered.slice(0, maxFiles);

  // Locate README and dependency manifests case-insensitively at root
  const readmeCandidate =
    allBlobs.find((p) => /^readme(\.(md|mdx|txt))?$/i.test(p)) ?? null;

  const manifestCandidates = [
    "package.json",
    "requirements.txt",
    "pyproject.toml",
    "go.mod",
    "Cargo.toml",
  ].filter((candidate) =>
    allBlobs.some((p) => p.toLowerCase() === candidate.toLowerCase())
  );

  const [readmeContent, ...manifestContents] = await Promise.all([
    readmeCandidate ? fetchGitHubFileContent(owner, repo, readmeCandidate) : Promise.resolve(null),
    ...manifestCandidates.map((filename) =>
      fetchGitHubFileContent(owner, repo, filename).then((content) =>
        content ? { filename, content } : null
      )
    ),
  ]);

  const manifests = manifestContents.filter(
    (item): item is { filename: string; content: string } => item !== null
  );

  const readmeTrimmed = readmeContent
    ? readmeContent.slice(0, 12000) +
      (readmeContent.length > 12000 ? "\n\n... [README truncated]" : "")
    : null;

  const sections: string[] = [
    `# GitHub Repository Context: ${owner}/${repo}`,
    `- URL: ${normalizedUrl}`,
    `- Default Branch: ${meta.default_branch ?? "main"}`,
    `- Primary Language: ${meta.language ?? "Unknown"}`,
    `- Stars: ${meta.stargazers_count ?? 0}`,
    `- Description: ${meta.description ?? "No description provided."}`,
    `- Total Source Files (filtered): ${filtered.length}${filtered.length > maxFiles ? ` (showing first ${maxFiles})` : ""}`,
    "",
    "## Filtered File Tree",
    "```",
    displayedFiles.join("\n"),
    "```",
  ];

  for (const manifest of manifests) {
    const trimmed =
      manifest.content.slice(0, 6000) +
      (manifest.content.length > 6000 ? "\n... [truncated]" : "");
    sections.push("", `## ${manifest.filename}`, "```", trimmed, "```");
  }

  if (readmeTrimmed) {
    sections.push("", `## ${readmeCandidate ?? "README.md"}`, readmeTrimmed);
  }

  sections.push(
    "",
    "## Next Step for Claude",
    "Analyze the file tree, manifests, and README above, then call `create_or_update_repo_guide` with a developer TL;DR, non-technical PM summary, tech stack array, valid Mermaid.js flowchart (`flowchart LR` or `flowchart TD`), and structured architecture modules."
  );

  return {
    owner,
    repo,
    normalizedUrl,
    defaultBranch: meta.default_branch ?? "main",
    description: meta.description ?? "",
    language: meta.language ?? null,
    stars: meta.stargazers_count ?? 0,
    totalTreeEntries: allBlobs.length,
    filteredFiles: displayedFiles,
    truncated: Boolean(treeData.truncated) || filtered.length > maxFiles,
    readme: readmeTrimmed,
    manifests,
    formattedContext: sections.join("\n"),
  };
}
