import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { DemoAuthGate } from "@/components/DemoAuthGate";
import { BlueprintEditor } from "@/components/BlueprintEditor";
import { getServerSession } from "@/lib/auth";
import { getGuideBySlug, getStorageMode } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function EditGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await getServerSession();
  const storageMode = getStorageMode();

  if (!session) {
    return (
      <div className="blueprint-grid min-h-screen">
        <Navbar session={null} storageMode={storageMode} />
        <DemoAuthGate redirectTo={`/edit/${slug}`} />
      </div>
    );
  }

  const guide = await getGuideBySlug(slug);

  if (!guide) {
    return (
      <div className="blueprint-grid min-h-screen">
        <Navbar session={session} storageMode={storageMode} />
        <div className="mx-auto max-w-lg px-4 py-20 text-center">
          <div className="glass-panel rounded-2xl p-8">
            <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-white">
              Blueprint Not Found
            </h1>
            <p className="mt-2 font-mono text-xs text-slate-400">
              No guide exists for slug &quot;{slug}&quot;.
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-flex rounded-xl bg-sky-400 px-5 py-2.5 text-xs font-bold text-slate-950"
            >
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090D16]">
      <Navbar session={session} storageMode={storageMode} />
      <BlueprintEditor initialGuide={guide} />
    </div>
  );
}
