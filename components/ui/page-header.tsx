/** Shared page title row: title, optional count/description, actions on the right. */
export function PageHeader({ title, description, count, actions }: {
    title: string;
    description?: React.ReactNode;
    count?: number;
    actions?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
                <h1 className="flex items-center gap-2 text-xl font-semibold text-white">
                    {title}
                    {count !== undefined && (
                        <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs font-medium text-slate-400 tabular-nums">{count}</span>
                    )}
                </h1>
                {description && <p className="mt-1 text-sm text-slate-400">{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}
