import { cn } from "@/lib/utils";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    className?: string;
    children: React.ReactNode;
    gradient?: boolean;
}

/** Flat CRM surface card. Name kept for compatibility with existing pages. */
export function GlassCard({ className, children, gradient: _gradient, ...props }: GlassCardProps) {
    return (
        <div
            className={cn("bg-surface border border-line rounded-xl p-5", className)}
            {...props}
        >
            {children}
        </div>
    );
}
