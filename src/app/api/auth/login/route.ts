import { NextResponse } from "next/server";
import { z } from "zod";
import {
  authenticateDemoUser,
  encodeSessionCookie,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid email and password." },
        { status: 400 }
      );
    }

    const session = await authenticateDemoUser(
      parsed.data.email,
      parsed.data.password
    );

    if (!session) {
      return NextResponse.json(
        { error: "Invalid credentials. Use demo@repomap.dev / demo1234." },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ session }, { status: 200 });
    res.cookies.set(SESSION_COOKIE_NAME, encodeSessionCookie(session), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: process.env.NODE_ENV === "production",
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to process login request." },
      { status: 400 }
    );
  }
}
