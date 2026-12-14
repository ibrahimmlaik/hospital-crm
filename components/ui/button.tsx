import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

const VARIANTS: Record<Variant, string> = {
    primary: "bg-accent hover:bg-accent-hover text-white",
    secondary: "border border-line-strong bg-surface text-slate-200 hover:bg-white/5",
    ghost: "text-slate-300 hover:bg-white/5",
    danger: "bg-red-600 hover:bg-red-500 text-white",
};
const SIZES: Record<Size, string> = {
    sm: "h-8 px-3 text-xs",
    md: "h-9 px-4 text-sm",
};

/** Class names for a button look, so links can share it. */
export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
    return cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed",
        VARIANTS[variant],
        SIZES[size],
        className
    );
}

export function Button({
    variant = "primary",
    size = "md",
    className,
    ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
    return <button className={buttonClass(variant, size, className)} {...props} />;
}
