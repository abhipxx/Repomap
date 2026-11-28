import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { PublicGuideView } from "@/components/PublicGuideView";
import { getServerSession } from "@/lib/auth";
import { getGuideBySlug, getStorageMode } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function PublicGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [session, guide] = await Promise.all([
    getServerSession(),
    getGuideBySlug(slug),
  ]);
  const storageMode = getStorageMode();
  const initialAppUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";

  if (!guide || (!guide.is_published && !session)) {
    return (
      <div className="blueprint-grid min-h-screen">
        <Navbar session={session} storageMode={storageMode} />
        <div className="mx-auto max-w-lg px-4 py-20 text-center">
          <div className="glass-panel rounded-2xl p-8">
            <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-white">
              Onboarding Blueprint Not Found
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              This repository blueprint hasn&apos;t been published yet. Connect Claude
              via <code className="text-sky-300">/api/mcp</code> to generate it!
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex rounded-xl bg-sky-400 px-5 py-2.5 text-xs font-bold text-slate-950"
            >
              Back to RepoMap
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090D16]">
      <Navbar session={session} storageMode={storageMode} />
      <PublicGuideView guide={guide} initialAppUrl={initialAppUrl} />
    </div>
  );
}
