
import { getCurrentUser } from "@/lib/session";
import Sidebar from "@/components/shared/Sidebar";
import TopBar from "@/components/shared/TopBar";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";
import { SidebarProvider } from "@/lib/sidebar-context";

// Cache hospital name for 5 minutes — avoids a DB query on every page navigation
const getCachedHospitalName = unstable_cache(
    async () => {
        try {
            const settings = await prisma.systemSettings.findFirst();
            return settings?.hospitalName ?? "Nexus Health CRM";
        } catch {
            return "Nexus Health CRM";
        }
    },
    ["hospital-name"],
    { revalidate: 300, tags: ["hospital-settings"] }
);

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await getCurrentUser();

    if (!user) {
        redirect("/login");
    }

    const hospitalName = await getCachedHospitalName();

    return (
        <SidebarProvider>
            <div className="flex min-h-screen bg-app">
                <Sidebar currentUser={user} hospitalName={hospitalName} />

                {/*
                  Desktop: ml-64 to clear the fixed sidebar
                  Mobile:  ml-0, full width — sidebar slides in as overlay
                */}
                <main className="flex-1 lg:ml-[var(--sidebar-w,15rem)] transition-[margin] duration-200 flex flex-col min-h-screen relative w-full min-w-0">
                    <TopBar currentUser={user} />
                    <div className="flex-1 p-4 sm:p-6 overflow-y-auto max-w-[1600px] w-full mx-auto">
                        {children}
                    </div>

                    </main>
            </div>
        </SidebarProvider>
    );
}
