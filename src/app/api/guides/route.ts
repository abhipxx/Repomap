import { NextResponse } from "next/server";
import { z } from "zod";
import { getStorageMode, listGuides, upsertGuide } from "@/lib/store";

export const dynamic = "force-dynamic";

const createGuideSchema = z.object({
  repo_url: z.string().min(1),
  title: z.string().min(1),
  tldr_summary: z.string().default(""),
  pm_summary: z.string().default(""),
  tech_stack: z.array(z.string()).default([]),
  mermaid_diagram: z.string().default(""),
  modules: z
    .array(
      z.object({
        id: z.string().optional(),
        name: z.string().min(1),
        folder_path: z.string().min(1),
        simple_explanation: z.string().default(""),
        key_files: z.array(z.string()).default([]),
        role: z.enum(["core", "supporting"]).default("core"),
      })
    )
    .default([]),
  is_published: z.boolean().optional(),
});

export async function GET() {
  const guides = await listGuides(true);
  return NextResponse.json({
    guides,
    storage: getStorageMode(),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createGuideSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid guide payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const guide = await upsertGuide(parsed.data);
    return NextResponse.json({ guide }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save guide";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
