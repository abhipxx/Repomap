-- RepoMap Database Schema & Seed Data
-- Run this in your Supabase SQL Editor to initialize the guides table and pre-seed expressjs/express.

create extension if not exists pgcrypto;

create table if not exists public.guides (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  repo_url text not null,
  repo_owner text not null,
  repo_name text not null,
  title text not null,
  tldr_summary text not null default '',
  pm_summary text not null default '',
  tech_stack jsonb not null default '[]'::jsonb,
  mermaid_diagram text not null default '',
  modules jsonb not null default '[]'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists guides_slug_idx on public.guides (slug);
create index if not exists guides_updated_at_idx on public.guides (updated_at desc);

-- Keep updated_at current on row updates
create or replace function public.set_guides_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists guides_updated_at_trigger on public.guides;
create trigger guides_updated_at_trigger
  before update on public.guides
  for each row
  execute function public.set_guides_updated_at();

-- Enable Row Level Security
alter table public.guides enable row level security;

-- Public read access for published onboarding blueprints
drop policy if exists "Public can view published guides" on public.guides;
create policy "Public can view published guides"
  on public.guides
  for select
  using (is_published = true);

-- Authenticated users (including demo@repomap.dev) can manage guides
drop policy if exists "Authenticated users can insert guides" on public.guides;
create policy "Authenticated users can insert guides"
  on public.guides
  for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated users can update guides" on public.guides;
create policy "Authenticated users can update guides"
  on public.guides
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated users can delete guides" on public.guides;
create policy "Authenticated users can delete guides"
  on public.guides
  for delete
  to authenticated
  using (true);

-- Pre-seed rich example guide: expressjs/express
insert into public.guides (
  slug,
  repo_url,
  repo_owner,
  repo_name,
  title,
  tldr_summary,
  pm_summary,
  tech_stack,
  mermaid_diagram,
  modules,
  is_published
)
values (
  'expressjs-express',
  'https://github.com/expressjs/express',
  'expressjs',
  'express',
  'Express.js Web Framework Architecture',
  'Express is a minimalist Node.js HTTP framework built around an Application factory, a sequential Router/Layer middleware pipeline, and thin Prototype wrappers around Node''s native IncomingMessage (req) and ServerResponse (res). Incoming requests enter app.handle(), traverse stacked middleware and route matchers in lib/router/, and terminate via res.send() or error middleware.',
  'Think of Express as an intelligent traffic controller for web requests. When a user visits a webpage or submits a form, Express receives that request and passes it through a customizable assembly line of checkpoints—checking authentication, parsing data, and loading the right response—before sending the final answer back to the user''s browser.',
  '["Node.js", "JavaScript", "HTTP", "Middleware Pipeline", "Router"]'::jsonb,
  $mermaid$flowchart LR
    Client["HTTP Client / Browser"] -->|"Incoming Request"| Entry["lib/express.js\ncreateApplication()"]
    Entry -->|"Delegates to"| App["lib/application.js\napp.handle(req, res)"]
    App -->|"Wraps req / res prototypes"| ReqRes["lib/request.js & lib/response.js\nreq.query, res.json(), res.send()"]
    App -->|"Dispatches into"| Router["lib/router/index.js\nRouter.handle()"]
    Router -->|"Matches path & method"| Layer["lib/router/layer.js\nLayer Stack & Params"]
    Layer -->|"Runs handlers"| Route["lib/router/route.js\nRoute.dispatch()"]
    Route -->|"Final response / next(err)"| Client
    App -.->|"Template rendering"| View["lib/view.js\nView Engine"]$mermaid$,
  '[
    {
      "id": "mod-app-core",
      "name": "Application Factory & Lifecycle",
      "folder_path": "lib/application.js",
      "simple_explanation": "Bootstraps the Express app instance, registers settings (app.set/get), mounts middleware with app.use(), lazily initializes the internal router, and coordinates template rendering.",
      "key_files": ["lib/express.js", "lib/application.js", "index.js"],
      "role": "core"
    },
    {
      "id": "mod-router-pipeline",
      "name": "Router & Middleware Layer Engine",
      "folder_path": "lib/router/",
      "simple_explanation": "Matches incoming URLs and HTTP verbs against an ordered stack of Layer objects, executing middleware sequentially via next() and branching to 4-argument error handlers when errors occur.",
      "key_files": ["lib/router/index.js", "lib/router/route.js", "lib/router/layer.js"],
      "role": "core"
    },
    {
      "id": "mod-req-res",
      "name": "Request & Response Enhancements",
      "folder_path": "lib/request.js",
      "simple_explanation": "Extends Node.js native HTTP req and res objects with ergonomic helpers such as req.get(), req.accepts(), res.status(), res.json(), res.send(), and cookie serialization.",
      "key_files": ["lib/request.js", "lib/response.js", "lib/utils.js"],
      "role": "core"
    },
    {
      "id": "mod-view-engines",
      "name": "View Rendering & Template Adapter",
      "folder_path": "lib/view.js",
      "simple_explanation": "Resolves view file paths and delegates rendering to pluggable template engines like EJS, Pug, or Handlebars during res.render() calls.",
      "key_files": ["lib/view.js", "lib/middleware/init.js", "lib/middleware/query.js"],
      "role": "supporting"
    }
  ]'::jsonb,
  true
)
on conflict (slug) do nothing;
