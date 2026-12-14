"use client";

import { useActionState, useState, useEffect, useTransition } from "react";
import { login } from "@/actions/auth";
import { GlassCard } from "@/components/ui/glass-card";
import { User, Lock, Activity, ArrowRight, ShieldCheck, Eye, EyeOff, Loader2, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const [state, formAction, isPending] = useActionState(login, null);
    const [showPassword, setShowPassword] = useState(false);
    const router = useRouter();
    const [isRedirecting, startRedirect] = useTransition();
    const [slow, setSlow] = useState(false);

    // Busy from the moment the form is sent until the dashboard has rendered
    const busy = isPending || isRedirecting || !!state?.success;

    // Handle redirect on successful login (kept inside a transition so the
    // loading screen stays up until the dashboard is ready)
    useEffect(() => {
        if (state?.success && state?.redirectTo) {
            const to = state.redirectTo;
            startRedirect(() => router.push(to));
        }
    }, [state, router]);

    // If it takes a while (cold server start), tell the user it's still working
    useEffect(() => {
        if (!busy) { setSlow(false); return; }
        const t = setTimeout(() => setSlow(true), 4000);
        return () => clearTimeout(t);
    }, [busy]);

    const statusText = state?.success
        ? "Signed in. Loading your dashboard..."
        : "Checking your credentials...";

    return (
        <div className="min-h-screen bg-surface flex flex-col justify-center items-center p-4 relative overflow-hidden">
            {busy && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-app/85 backdrop-blur-sm"
                >
                    {state?.success ? (
                        <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                    ) : (
                        <Loader2 className="w-10 h-10 text-blue-400 animate-spin" />
                    )}
                    <div className="text-center">
                        <p className="text-base font-medium text-white">{statusText}</p>
                        <p className="text-sm text-slate-400 mt-1 h-5">
                            {slow ? "This can take a few seconds the first time. Please wait..." : ""}
                        </p>
                    </div>
                    <div className="w-56 h-1 rounded-full bg-white/10 overflow-hidden">
                        <div className={`h-full bg-accent transition-all duration-[3000ms] ease-out ${state?.success ? "w-[90%]" : "w-[45%]"}`} />
                    </div>
                </div>
            )}

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md z-10"
            >
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <div className="p-3 bg-accent hover:bg-accent-hover rounded-xl">
                            <Activity className="text-white w-8 h-8" />
                        </div>
                        <h1 className="text-2xl font-semibold tracking-tight text-white">Nexus Health</h1>
                    </div>
                    <p className="text-lg text-slate-400/80">
                        Next-Generation Hospital Management System
                    </p>
                </div>

                {/* Login Form */}
                <GlassCard className="w-full">
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold text-white">Sign In</h2>
                        <p className="text-slate-400 text-sm mt-1">Access your secure portal</p>
                    </div>

                    <form action={formAction} className="space-y-6" aria-busy={busy}>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300 ml-1">Email Address</label>
                            <div className="relative">
                                <User className="absolute left-3 top-3.5 text-slate-500 w-5 h-5" />
                                <input
                                    name="email"
                                    type="email"
                                    required
                                    readOnly={busy}
                                    autoComplete="email"
                                    className="w-full bg-white/5 border border-line rounded-xl px-10 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-transparent transition-all"
                                    placeholder="name@hospital.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300 ml-1">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3.5 text-slate-500 w-5 h-5" />
                                <input
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    required
                                    readOnly={busy}
                                    autoComplete="current-password"
                                    className="w-full bg-white/5 border border-line rounded-xl px-10 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-transparent transition-all"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3.5 text-slate-500 hover:text-white transition-colors"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        {state?.error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-200 text-sm p-3 rounded-lg flex items-center gap-2">
                                <ShieldCheck size={16} /> {state.error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={busy}
                            className="w-full bg-accent hover:bg-accent-hover text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-wait"
                        >
                            {busy ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    {state?.success ? "Opening dashboard..." : "Signing in..."}
                                </>
                            ) : (
                                <>
                                    Access System
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>

                        <p className="text-center text-slate-400 text-sm">
                            New staff member? <Link href="/signup" className="text-teal-400 hover:text-teal-300 font-medium">Create account</Link>
                        </p>
                    </form>
                </GlassCard>
            </motion.div>
        </div>
    );
}
