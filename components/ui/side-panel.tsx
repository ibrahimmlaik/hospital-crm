"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

/** Right-hand record drawer, CRM style. Closes on Escape or backdrop click. */
export function SidePanel({ open, onClose, title, subtitle, children }: {
    open: boolean;
    onClose: () => void;
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    children: React.ReactNode;
}) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <>
                    <motion.div
                        key="panel-backdrop"
                        className="fixed inset-0 z-[60] bg-black/30"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        onClick={onClose}
                    />
                    <motion.aside
                        key="panel"
                        role="dialog"
                        aria-modal="true"
                        className="fixed right-0 top-0 z-[61] h-full w-full max-w-md bg-surface border-l border-line shadow-2xl flex flex-col"
                        initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
                        transition={{ type: "spring", stiffness: 320, damping: 34 }}
                    >
                        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
                            <div className="min-w-0">
                                <h2 className="text-base font-semibold text-white truncate">{title}</h2>
                                {subtitle && <div className="mt-0.5 text-sm text-slate-400">{subtitle}</div>}
                            </div>
                            <button onClick={onClose} aria-label="Close panel" className="p-1.5 rounded-md text-slate-400 hover:bg-white/5 hover:text-white">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto">{children}</div>
                    </motion.aside>
                </>
            )}
        </AnimatePresence>
    );
}
