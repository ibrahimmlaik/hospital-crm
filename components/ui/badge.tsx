import { cn } from "@/lib/utils";

type Tone = "green" | "amber" | "red" | "blue" | "gray" | "violet";

const TONES: Record<Tone, string> = {
    green: "bg-emerald-500/15 text-emerald-400 ring-emerald-500/25",
    amber: "bg-amber-500/15 text-amber-400 ring-amber-500/25",
    red: "bg-red-500/15 text-red-400 ring-red-500/25",
    blue: "bg-blue-500/15 text-blue-400 ring-blue-500/25",
    gray: "bg-slate-500/15 text-slate-400 ring-slate-500/25",
    violet: "bg-violet-500/15 text-violet-400 ring-violet-500/25",
};

/** Maps common record statuses to a colour, so status pills match everywhere. */
export function statusTone(status?: string | null): Tone {
    const s = (status ?? "").toUpperCase();
    if (["ACTIVE", "PAID", "COMPLETED", "APPROVED", "AVAILABLE", "PRESENT", "STABLE"].includes(s)) return "green";
    if (["PENDING", "SCHEDULED", "UNPAID", "LATE", "IN_PROGRESS", "ADMITTED"].includes(s)) return "amber";
    if (["CANCELLED", "SUSPENDED", "OVERDUE", "CRITICAL", "ABSENT", "REJECTED", "OCCUPIED"].includes(s)) return "red";
    if (["INACTIVE", "DISCHARGED"].includes(s)) return "gray";
    return "blue";
}

export function Badge({ tone, status, children, className }: {
    tone?: Tone;
    status?: string | null;
    children?: React.ReactNode;
    className?: string;
}) {
    const t = tone ?? statusTone(status);
    const label = children ?? (status ?? "").replace(/_/g, " ").toLowerCase();
    return (
        <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset", TONES[t], className)}>
            {label}
        </span>
    );
}
