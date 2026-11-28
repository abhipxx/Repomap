import { NextResponse } from "next/server";
import { z } from "zod";
import {
  deleteGuideBySlug,
  getGuideBySlug,
  updateGuideBySlug,
} from "@/lib/store";

export const dynamic = "force-dynamic";

const updateGuideSchema = z.object({
  title: z.string().min(1).optional(),
  tldr_summary: z.string().optional(),
  pm_summary: z.string().optional(),
  tech_stack: z.array(z.string()).optional(),
  mermaid_diagram: z.string().optional(),
  modules: z
    .array(
      z.object({
        id: z.string(),
        name: z.string().min(1),
        folder_path: z.string().min(1),
        simple_explanation: z.string(),
        key_files: z.array(z.string()),
        role: z.enum(["core", "supporting"]),
      })
    )
    .optional(),
  is_published: z.boolean().optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const guide = await getGuideBySlug(slug);
  if (!guide) {
    return NextResponse.json({ error: "Guide not found" }, { status: 404 });
  }
  return NextResponse.json({ guide });
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  try {
    const body = await req.json();
    const parsed = updateGuideSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid guide update payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await updateGuideBySlug(slug, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Guide not found" }, { status: 404 });
    }

    return NextResponse.json({ guide: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update guide";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  return PUT(req, context);
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const deleted = await deleteGuideBySlug(slug);
  if (!deleted) {
    return NextResponse.json({ error: "Guide not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
