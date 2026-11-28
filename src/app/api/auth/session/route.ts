import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getStorageMode } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession();
  return NextResponse.json({
    session,
    storage: getStorageMode(),
  });
}
