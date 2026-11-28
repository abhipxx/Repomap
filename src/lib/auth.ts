import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  DEMO_EMAIL,
  DEMO_PASSWORD,
  SESSION_COOKIE_NAME,
  type DemoSession,
} from "./auth-constants";
import { isSupabaseConfigured } from "./store";

export { DEMO_EMAIL, DEMO_PASSWORD, SESSION_COOKIE_NAME, type DemoSession };

export async function authenticateDemoUser(
  email: string,
  password: string
): Promise<DemoSession | null> {
  const normalizedEmail = email.trim().toLowerCase();

  // Attempt real Supabase Auth first when configured
  if (isSupabaseConfigured()) {
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim();
      const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
      if (anonKey) {
        const supabase = createClient(url, anonKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (!error && data.user?.email) {
          return {
            email: data.user.email,
            mode: "supabase",
            authenticatedAt: new Date().toISOString(),
          };
        }
      }
    } catch {
      // Fall through to pre-seeded demo account check
    }
  }

  // Pre-seeded demo workspace credentials
  if (normalizedEmail === DEMO_EMAIL && password === DEMO_PASSWORD) {
    return {
      email: DEMO_EMAIL,
      mode: "demo",
      authenticatedAt: new Date().toISOString(),
    };
  }

  return null;
}

export async function getServerSession(): Promise<DemoSession | null> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!raw) return null;

    const decoded = JSON.parse(
      Buffer.from(raw, "base64url").toString("utf-8")
    ) as DemoSession;

    if (!decoded?.email) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function encodeSessionCookie(session: DemoSession): string {
  return Buffer.from(JSON.stringify(session), "utf-8").toString("base64url");
}
