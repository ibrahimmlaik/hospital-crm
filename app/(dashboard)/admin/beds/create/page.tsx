"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { useRouter } from "next/navigation";
import { createBed } from "@/actions/staff-wards";

export default function CreateBedPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const formData = new FormData(e.currentTarget);
        const result = await createBed(formData);

        if (result.success) {
            router.push("/admin/beds");
        } else {
            setError(result.error || "Failed to create bed");
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div>
                <h1 className="text-2xl font-semibold text-white">Add New Bed</h1>
                <p className="text-slate-400">Create a new bed in the hospital</p>
            </div>

            <GlassCard>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="text-sm font-medium text-slate-400 mb-2 block">
                            Bed Number *
                        </label>
                        <input
                            type="text"
                            name="bedNumber"
                            required
                            placeholder="e.g., ICU-101, GEN-201, PVT-301"
                            className="w-full bg-white/5 border border-line rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-accent"
                        />
                        <p className="text-xs text-slate-500 mt-1">
                            Use format: WARD-NUMBER (e.g., ICU-101)
                        </p>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-slate-400 mb-2 block">
                            Ward Type *
                        </label>
                        <select
                            name="wardType"
                            required
                            className="w-full bg-white/5 border border-line rounded-lg px-4 py-3 text-white focus:outline-none focus:border-accent"
                        >
                            <option value="" className="bg-surface">Select ward type...</option>
                            <option value="ICU" className="bg-surface">ICU (Intensive Care Unit)</option>
                            <option value="GENERAL" className="bg-surface">General Ward</option>
                            <option value="PRIVATE" className="bg-surface">Private Room</option>
                        </select>
                    </div>

                    {error && (
                        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-200 rounded-lg">
                            {error}
                        </div>
                    )}

                    <div className="flex gap-4">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="flex-1 px-4 py-3 bg-white/5 hover:bg-white/10 text-white rounded-lg font-bold transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-3 bg-accent hover:bg-accent-hover text-white rounded-lg font-bold transition-colors disabled:opacity-50"
                        >
                            {loading ? "Creating..." : "Create Bed"}
                        </button>
                    </div>
                </form>
            </GlassCard>
        </div>
    );
}
