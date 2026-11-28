import { Navbar } from "@/components/Navbar";
import { LandingClient } from "@/components/LandingClient";
import { getServerSession } from "@/lib/auth";
import { getStorageMode } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getServerSession();
  const storageMode = getStorageMode();
  const initialAppUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";

  return (
    <div className="min-h-screen bg-[#090D16]">
      <Navbar session={session} storageMode={storageMode} />
      <LandingClient
        initialAppUrl={initialAppUrl}
        isAuthenticated={Boolean(session)}
      />
    </div>
  );
}
