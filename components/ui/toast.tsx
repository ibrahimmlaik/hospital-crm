"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastKind = "success" | "error" | "info";
type ToastItem = { id: number; kind: ToastKind; message: string };
type ConfirmState = {
    message: string;
    title: string;
    confirmLabel: string;
    danger: boolean;
    resolve: (ok: boolean) => void;
} | null;

// Tiny global store so any client code (not just components) can raise a toast
let nextId = 1;
const toastListeners = new Set<(t: ToastItem) => void>();
const confirmListeners = new Set<(c: ConfirmState) => void>();

function push(kind: ToastKind, message?: string | null) {
    const item = { id: nextId++, kind, message: message || (kind === "error" ? "Something went wrong" : "Done") };
    toastListeners.forEach((l) => l(item));
}

export const toast = {
    success: (message?: string | null) => push("success", message),
    error: (message?: string | null) => push("error", message),
    info: (message?: string | null) => push("info", message),
};

/** Promise-based replacement for window.confirm(). */
export function confirmDialog(
    message: string,
    opts: { title?: string; confirmLabel?: string; danger?: boolean } = {}
): Promise<boolean> {
    return new Promise((resolve) => {
        const state: NonNullable<ConfirmState> = {
            message,
            title: opts.title ?? "Are you sure?",
            confirmLabel: opts.confirmLabel ?? "Confirm",
            danger: opts.danger ?? true,
            resolve,
        };
        if (confirmListeners.size === 0) resolve(window.confirm(message));
        confirmListeners.forEach((l) => l(state));
    });
}

const ICONS = { success: CheckCircle2, error: AlertCircle, info: Info };
const TONES = {
    success: "text-emerald-500",
    error: "text-red-500",
    info: "text-blue-500",
};

export function Toaster() {
    const [items, setItems] = useState<ToastItem[]>([]);
    const [confirm, setConfirm] = useState<ConfirmState>(null);

    useEffect(() => {
        const onToast = (t: ToastItem) => {
            setItems((prev) => [...prev, t]);
            setTimeout(() => setItems((prev) => prev.filter((x) => x.id !== t.id)), 4500);
        };
        toastListeners.add(onToast);
        confirmListeners.add(setConfirm);
        return () => {
            toastListeners.delete(onToast);
            confirmListeners.delete(setConfirm);
        };
    }, []);

    const close = (ok: boolean) => {
        confirm?.resolve(ok);
        setConfirm(null);
    };

    useEffect(() => {
        if (!confirm) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(false); };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [confirm]);

    return (
        <>
            <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm" aria-live="polite">
                {items.map((t) => {
                    const Icon = ICONS[t.kind];
                    return (
                        <div key={t.id} role="status" className="flex items-start gap-3 rounded-lg border border-line bg-surface p-3 shadow-lg">
                            <Icon size={18} className={cn("mt-0.5 flex-shrink-0", TONES[t.kind])} />
                            <p className="flex-1 text-sm text-slate-200">{t.message}</p>
                            <button
                                onClick={() => setItems((p) => p.filter((x) => x.id !== t.id))}
                                className="text-slate-500 hover:text-slate-200"
                                aria-label="Dismiss"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    );
                })}
            </div>

            {confirm && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4" onClick={() => close(false)}>
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="confirm-title"
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-sm rounded-xl border border-line bg-surface p-5 shadow-xl"
                    >
                        <h2 id="confirm-title" className="text-base font-semibold text-white">{confirm.title}</h2>
                        <p className="mt-2 text-sm text-slate-400">{confirm.message}</p>
                        <div className="mt-5 flex justify-end gap-2">
                            <button autoFocus onClick={() => close(false)} className="rounded-lg border border-line-strong px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-white/5">
                                Cancel
                            </button>
                            <button
                                onClick={() => close(true)}
                                className={cn("rounded-lg px-3.5 py-2 text-sm font-medium text-white", confirm.danger ? "bg-red-600 hover:bg-red-500" : "bg-accent hover:bg-accent-hover")}
                            >
                                {confirm.confirmLabel}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
