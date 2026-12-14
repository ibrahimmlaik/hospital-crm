"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { EmptyState } from "./empty-state";

export type Column<T> = {
    key: string;
    header: string;
    cell: (row: T) => React.ReactNode;
    /** Value used for sorting; omit to make the column unsortable */
    sortValue?: (row: T) => string | number | null | undefined;
    align?: "left" | "center" | "right";
    className?: string;
};

/**
 * CRM-style table: sticky header, sortable columns, row selection,
 * pagination and clickable rows. Data is sorted/paged on the client.
 */
export function DataTable<T>({
    rows,
    columns,
    rowKey,
    onRowClick,
    selectable = false,
    selected,
    onSelectedChange,
    pageSize = 15,
    emptyTitle = "No records found",
    emptyDescription = "Try adjusting your search or filters",
    activeRowKey,
}: {
    rows: T[];
    columns: Column<T>[];
    rowKey: (row: T) => string;
    onRowClick?: (row: T) => void;
    selectable?: boolean;
    selected?: Set<string>;
    onSelectedChange?: (next: Set<string>) => void;
    pageSize?: number;
    emptyTitle?: string;
    emptyDescription?: string;
    activeRowKey?: string | null;
}) {
    const [sort, setSort] = useState<{ key: string; dir: "asc" | "desc" } | null>(null);
    const [page, setPage] = useState(0);

    const sorted = useMemo(() => {
        if (!sort) return rows;
        const col = columns.find(c => c.key === sort.key);
        if (!col?.sortValue) return rows;
        const get = col.sortValue;
        return [...rows].sort((a, b) => {
            const va = get(a) ?? "";
            const vb = get(b) ?? "";
            const cmp = typeof va === "number" && typeof vb === "number"
                ? va - vb
                : String(va).localeCompare(String(vb), undefined, { numeric: true, sensitivity: "base" });
            return sort.dir === "asc" ? cmp : -cmp;
        });
    }, [rows, columns, sort]);

    const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
    const safePage = Math.min(page, pageCount - 1);
    const pageRows = sorted.slice(safePage * pageSize, safePage * pageSize + pageSize);

    const toggleSort = (key: string) => {
        setSort(prev => !prev || prev.key !== key ? { key, dir: "asc" } : prev.dir === "asc" ? { key, dir: "desc" } : null);
    };

    const allOnPageSelected = selectable && pageRows.length > 0 && pageRows.every(r => selected?.has(rowKey(r)));
    const togglePage = () => {
        const next = new Set(selected);
        pageRows.forEach(r => allOnPageSelected ? next.delete(rowKey(r)) : next.add(rowKey(r)));
        onSelectedChange?.(next);
    };
    const toggleRow = (id: string) => {
        const next = new Set(selected);
        if (next.has(id)) next.delete(id); else next.add(id);
        onSelectedChange?.(next);
    };

    const alignClass = (a?: "left" | "center" | "right") => a === "center" ? "text-center" : a === "right" ? "text-right" : "text-left";

    return (
        <div className="rounded-xl border border-line bg-surface overflow-hidden">
            <div className="overflow-x-auto max-h-[70vh]">
                <table className="w-full text-sm">
                    <thead className="sticky top-0 z-10">
                        <tr>
                            {selectable && (
                                <th className="w-10 px-3 py-2.5">
                                    <input type="checkbox" aria-label="Select all on this page" checked={allOnPageSelected} onChange={togglePage} className="accent-blue-600" />
                                </th>
                            )}
                            {columns.map(col => {
                                const active = sort?.key === col.key;
                                const SortIcon = !active ? ArrowUpDown : sort!.dir === "asc" ? ArrowUp : ArrowDown;
                                return (
                                    <th
                                        key={col.key}
                                        scope="col"
                                        aria-sort={active ? (sort!.dir === "asc" ? "ascending" : "descending") : undefined}
                                        className={cn("px-4 py-2.5 whitespace-nowrap", alignClass(col.align))}
                                    >
                                        {col.sortValue ? (
                                            <button onClick={() => toggleSort(col.key)} className={cn("inline-flex items-center gap-1 uppercase hover:text-slate-200", active && "text-slate-200")}>
                                                {col.header}
                                                <SortIcon size={12} className={active ? "" : "opacity-40"} />
                                            </button>
                                        ) : col.header}
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {pageRows.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length + (selectable ? 1 : 0)}>
                                    <EmptyState title={emptyTitle} description={emptyDescription} />
                                </td>
                            </tr>
                        ) : pageRows.map(row => {
                            const id = rowKey(row);
                            return (
                                <tr
                                    key={id}
                                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                                    className={cn(onRowClick && "cursor-pointer", activeRowKey === id && "!bg-blue-500/10")}
                                >
                                    {selectable && (
                                        <td className="px-3 py-2.5" onClick={e => e.stopPropagation()}>
                                            <input type="checkbox" aria-label="Select row" checked={!!selected?.has(id)} onChange={() => toggleRow(id)} className="accent-blue-600" />
                                        </td>
                                    )}
                                    {columns.map(col => (
                                        <td key={col.key} className={cn("px-4 py-2.5 text-slate-300", alignClass(col.align), col.className)}>
                                            {col.cell(row)}
                                        </td>
                                    ))}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2.5 text-xs text-slate-500">
                <span className="tabular-nums">
                    {sorted.length === 0 ? "0 results" : `${safePage * pageSize + 1}–${Math.min(sorted.length, (safePage + 1) * pageSize)} of ${sorted.length}`}
                    {selectable && selected && selected.size > 0 && ` • ${selected.size} selected`}
                </span>
                <div className="flex items-center gap-1">
                    <button onClick={() => setPage(safePage - 1)} disabled={safePage === 0} aria-label="Previous page" className="p-1.5 rounded-md hover:bg-white/5 disabled:opacity-40 disabled:hover:bg-transparent">
                        <ChevronLeft size={16} />
                    </button>
                    <span className="tabular-nums px-1">Page {safePage + 1} of {pageCount}</span>
                    <button onClick={() => setPage(safePage + 1)} disabled={safePage >= pageCount - 1} aria-label="Next page" className="p-1.5 rounded-md hover:bg-white/5 disabled:opacity-40 disabled:hover:bg-transparent">
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}
