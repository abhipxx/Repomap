import { Navbar } from "@/components/Navbar";
import { DemoAuthGate } from "@/components/DemoAuthGate";
import { DashboardClient } from "@/components/DashboardClient";
import { getServerSession } from "@/lib/auth";
import { getStorageMode, listGuides } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession();
  const storageMode = getStorageMode();
  const initialAppUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";

  if (!session) {
    return (
      <div className="blueprint-grid min-h-screen">
        <Navbar session={null} storageMode={storageMode} />
        <DemoAuthGate redirectTo="/dashboard" />
      </div>
    );
  }

  const guides = await listGuides(true);

  return (
    <div className="min-h-screen bg-[#090D16]">
      <Navbar session={session} storageMode={storageMode} />
      <DashboardClient initialGuides={guides} initialAppUrl={initialAppUrl} />
    </div>
  );
}
