"use client";

import { useState, useMemo } from "react";
import { Search, X, Phone, Mail, MapPin, Users, CalendarDays, Pill, Receipt, FlaskConical, Download } from "lucide-react";
import { DataTable, type Column } from "@/components/ui/data-table";
import { SidePanel } from "@/components/ui/side-panel";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Patient {
    id: string;
    name: string;
    phone: string;
    dob: string;
    gender: string;
    address: string | null;
    medicalHistory: string | null;
    relatedDoctorId: string | null;
    familyMemberName: string | null;
    user: { email: string; status: string; createdAt: string } | null;
    _count: {
        appointments: number;
        prescriptions: number;
        bills: number;
        labTests: number;
    };
}

const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-PK", { year: "numeric", month: "short", day: "numeric" });

const calculateAge = (dobStr: string) => {
    const dob = new Date(dobStr);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
    return age;
};

const statusOf = (p: Patient) => p.user?.status ?? "WALK_IN";

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
    return (
        <button
            onClick={onClick}
            aria-pressed={active}
            className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                active ? "border-accent bg-accent/15 text-blue-400" : "border-line text-slate-400 hover:bg-white/5"
            )}
        >
            {children}
        </button>
    );
}

function exportCsv(rows: Patient[]) {
    const header = ["Name", "Phone", "Email", "Gender", "Age", "Status", "Appointments", "Prescriptions", "Bills", "Registered"];
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = rows.map(p => [
        p.name, p.phone, p.user?.email, p.gender, calculateAge(p.dob), statusOf(p),
        p._count.appointments, p._count.prescriptions, p._count.bills,
        p.user?.createdAt ? formatDate(p.user.createdAt) : "",
    ].map(esc).join(","));
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "patients.csv";
    a.click();
    URL.revokeObjectURL(a.href);
}

export default function PatientTableClient({ patients }: { patients: Patient[] }) {
    const [searchQuery, setSearchQuery] = useState("");
    const [genderFilter, setGenderFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [openId, setOpenId] = useState<string | null>(null);
    const [tab, setTab] = useState<"overview" | "history" | "activity">("overview");

    const filteredPatients = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return patients.filter(p =>
            (!q || p.name.toLowerCase().includes(q) || p.phone.toLowerCase().includes(q) ||
                p.user?.email?.toLowerCase().includes(q) || p.address?.toLowerCase().includes(q)) &&
            (!genderFilter || p.gender === genderFilter) &&
            (!statusFilter || statusOf(p) === statusFilter)
        );
    }, [patients, searchQuery, genderFilter, statusFilter]);

    const hasFilters = !!(searchQuery || genderFilter || statusFilter);
    const open = patients.find(p => p.id === openId) ?? null;

    const columns: Column<Patient>[] = [
        {
            key: "name", header: "Patient", sortValue: p => p.name,
            cell: p => (
                <div className="flex items-center gap-3 min-w-[180px]">
                    <div className="w-8 h-8 rounded-full bg-blue-500/15 text-blue-400 flex items-center justify-center text-xs font-semibold flex-shrink-0">
                        {p.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                        <p className="font-medium text-white truncate">{p.name}</p>
                        {p.user?.email && <p className="text-xs text-slate-500 truncate">{p.user.email}</p>}
                    </div>
                </div>
            ),
        },
        { key: "phone", header: "Phone", sortValue: p => p.phone, cell: p => <span className="whitespace-nowrap">{p.phone || "—"}</span> },
        { key: "age", header: "Age", sortValue: p => calculateAge(p.dob), cell: p => <span className="tabular-nums">{calculateAge(p.dob)}</span> },
        { key: "gender", header: "Gender", sortValue: p => p.gender, cell: p => p.gender },
        {
            key: "status", header: "Status", sortValue: p => statusOf(p),
            cell: p => p.user ? <Badge status={p.user.status} /> : <Badge tone="gray">Walk-in</Badge>,
        },
        { key: "appts", header: "Appts", align: "right", sortValue: p => p._count.appointments, cell: p => <span className="tabular-nums">{p._count.appointments}</span> },
        { key: "bills", header: "Bills", align: "right", sortValue: p => p._count.bills, cell: p => <span className="tabular-nums">{p._count.bills}</span> },
        {
            key: "registered", header: "Registered", sortValue: p => p.user?.createdAt ?? "",
            cell: p => <span className="whitespace-nowrap text-slate-400">{p.user?.createdAt ? formatDate(p.user.createdAt) : "—"}</span>,
        },
    ];

    return (
        <div className="space-y-3">
            {/* Toolbar */}
            <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                    <input
                        type="text"
                        aria-label="Search patients"
                        placeholder="Search name, phone, email, address..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-surface border border-line rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-accent"
                    />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                    {["Male", "Female", "Other"].map(g => (
                        <Chip key={g} active={genderFilter === g} onClick={() => setGenderFilter(genderFilter === g ? "" : g)}>{g}</Chip>
                    ))}
                    <span className="mx-1 h-4 w-px bg-line" />
                    {[["ACTIVE", "Active"], ["PENDING", "Pending"], ["INACTIVE", "Inactive"], ["WALK_IN", "Walk-in"]].map(([v, l]) => (
                        <Chip key={v} active={statusFilter === v} onClick={() => setStatusFilter(statusFilter === v ? "" : v)}>{l}</Chip>
                    ))}
                    {hasFilters && (
                        <button
                            onClick={() => { setSearchQuery(""); setGenderFilter(""); setStatusFilter(""); }}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs text-slate-400 hover:text-white"
                        >
                            <X size={12} /> Clear
                        </button>
                    )}
                </div>
                <div className="lg:ml-auto flex items-center gap-2">
                    {selected.size > 0 && <span className="text-xs text-slate-400">{selected.size} selected</span>}
                    <button
                        onClick={() => exportCsv(selected.size ? patients.filter(p => selected.has(p.id)) : filteredPatients)}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-line-strong text-xs font-medium text-slate-200 hover:bg-white/5"
                    >
                        <Download size={14} /> Export {selected.size ? "selected" : "CSV"}
                    </button>
                </div>
            </div>

            <DataTable
                rows={filteredPatients}
                columns={columns}
                rowKey={p => p.id}
                selectable
                selected={selected}
                onSelectedChange={setSelected}
                onRowClick={p => { setOpenId(p.id); setTab("overview"); }}
                activeRowKey={openId}
                emptyTitle={patients.length === 0 ? "No patients yet" : "No patients match"}
                emptyDescription={patients.length === 0 ? "Registered patients will appear here." : "Try adjusting your search or filters."}
            />

            <SidePanel
                open={!!open}
                onClose={() => setOpenId(null)}
                title={open?.name}
                subtitle={open && <span className="flex items-center gap-2">{open.user ? <Badge status={open.user.status} /> : <Badge tone="gray">Walk-in</Badge>}<span>{calculateAge(open.dob)} yrs • {open.gender}</span></span>}
            >
                {open && (
                    <div>
                        <div className="flex gap-1 border-b border-line px-5" role="tablist">
                            {([["overview", "Overview"], ["history", "Medical history"], ["activity", "Activity"]] as const).map(([k, l]) => (
                                <button
                                    key={k}
                                    role="tab"
                                    aria-selected={tab === k}
                                    onClick={() => setTab(k)}
                                    className={cn("px-3 py-2.5 text-sm border-b-2 -mb-px", tab === k ? "border-accent text-white font-medium" : "border-transparent text-slate-400 hover:text-white")}
                                >
                                    {l}
                                </button>
                            ))}
                        </div>

                        <div className="p-5 space-y-5">
                            {tab === "overview" && (
                                <dl className="space-y-3 text-sm">
                                    {[
                                        [Phone, "Phone", open.phone],
                                        [Mail, "Email", open.user?.email],
                                        [MapPin, "Address", open.address],
                                        [CalendarDays, "Date of birth", formatDate(open.dob)],
                                        [Users, "Family contact", open.familyMemberName],
                                        [CalendarDays, "Registered", open.user?.createdAt ? formatDate(open.user.createdAt) : null],
                                    ].map(([Icon, label, value]) => {
                                        const I = Icon as typeof Phone;
                                        return (
                                            <div key={label as string} className="flex items-start gap-3">
                                                <I size={15} className="mt-0.5 text-slate-500 flex-shrink-0" />
                                                <dt className="w-28 flex-shrink-0 text-slate-500">{label as string}</dt>
                                                <dd className="text-slate-200 break-words min-w-0">{(value as string) || "—"}</dd>
                                            </div>
                                        );
                                    })}
                                </dl>
                            )}

                            {tab === "history" && (
                                <p className="text-sm text-slate-300 whitespace-pre-wrap">
                                    {open.medicalHistory || <span className="text-slate-500">No medical history recorded.</span>}
                                </p>
                            )}

                            {tab === "activity" && (
                                <div className="grid grid-cols-2 gap-3">
                                    {[
                                        [CalendarDays, "Appointments", open._count.appointments],
                                        [Pill, "Prescriptions", open._count.prescriptions],
                                        [Receipt, "Bills", open._count.bills],
                                        [FlaskConical, "Lab tests", open._count.labTests],
                                    ].map(([Icon, label, value]) => {
                                        const I = Icon as typeof Phone;
                                        return (
                                            <div key={label as string} className="rounded-lg border border-line p-3">
                                                <I size={16} className="text-slate-500" />
                                                <p className="mt-2 text-xl font-semibold text-white tabular-nums">{value as number}</p>
                                                <p className="text-xs text-slate-500">{label as string}</p>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </SidePanel>
        </div>
    );
}
