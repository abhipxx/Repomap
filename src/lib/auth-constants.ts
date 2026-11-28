export const DEMO_EMAIL = "demo@repomap.dev";
export const DEMO_PASSWORD = "demo1234";
export const SESSION_COOKIE_NAME = "repomap_demo_session";

export interface DemoSession {
  email: string;
  mode: "supabase" | "demo";
  authenticatedAt: string;
}
