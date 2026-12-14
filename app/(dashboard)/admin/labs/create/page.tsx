import { GlassCard } from "@/components/ui/glass-card";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import LabFormClient from "@/components/admin/LabFormClient";

export default function CreateLabPage() {
    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4">
                <Link href="/admin/labs" aria-label="Back" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-all">
                        <ArrowLeft size={20} />
                    </Link>
                <div>
                    <h1 className="text-2xl font-semibold text-white">Create Lab</h1>
                    <p className="text-slate-400">Add a new laboratory to the hospital</p>
                </div>
            </div>

            <GlassCard className="max-w-2xl">
                <LabFormClient />
            </GlassCard>
        </div>
    );
}
