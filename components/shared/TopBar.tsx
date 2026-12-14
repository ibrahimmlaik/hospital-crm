"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, LogOut, Menu, Plus, ChevronRight, Moon, Sun, ChevronDown, UserPlus, CalendarPlus, Receipt, Users } from "lucide-react";
import { GlobalSearch } from "./GlobalSearch";
import { useState, useEffect, useCallback, useRef } from "react";
import { getNotifications, markAsRead } from "@/actions/notifications";
import { logout } from "@/actions/auth";
import { useSidebar } from "@/lib/sidebar-context";
import { useTheme } from "@/components/ui/theme";
import { cn } from "@/lib/utils";

type Notification = { id: string; title: string; message: string; read: boolean; createdAt: Date | string };
type CurrentUser = { name: string; role: string; email?: string };

// Quick-create shortcuts per role (only routes that exist)
const QUICK_CREATE: Record<string, { label: string; href: string; icon: typeof Plus }[]> = {
    ADMIN: [
        { label: "New user", href: "/admin/users/new", icon: Users },
        { label: "New department", href: "/admin/departments/create", icon: Plus },
        { label: "New bed", href: "/admin/beds/create", icon: Plus },
    ],
    STAFF_RECEPTION: [
        { label: "Register patient", href: "/staff/registration", icon: UserPlus },
        { label: "Book appointment", href: "/staff/appointments", icon: CalendarPlus },
        { label: "Patient billing", href: "/staff/billing", icon: Receipt },
    ],
    DOCTOR: [
        { label: "New prescription", href: "/doctor/prescriptions/create", icon: Plus },
    ],
};

const LABELS: Record<string, string> = {
    admin: "Admin", doctor: "Doctor", staff: "Staff", patient: "Patient",
    users: "Users", patients: "Patients", departments: "Departments", beds: "Beds",
    labs: "Labs", pharmacy: "Pharmacy", attendance: "Attendance", "salary-structure": "Salary Structure",
    payroll: "Payroll", "doctor-payments": "Doctor Payments", revenue: "Revenue", settings: "Settings",
    create: "Create", new: "New", edit: "Edit", appointments: "Appointments", prescriptions: "Prescriptions",
    history: "History", vitals: "Vitals", wards: "Wards", registration: "Registration", billing: "Billing",
    inventory: "Inventory",
};

function Breadcrumbs() {
    const pathname = usePathname();
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length === 0) return null;
    return (
        <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-1 text-sm min-w-0">
            {parts.map((part, i) => {
                const href = "/" + parts.slice(0, i + 1).join("/");
                const isLast = i === parts.length - 1;
                // Record ids (cuid etc.) get a generic label
                const label = LABELS[part] ?? (part.length > 15 ? "Details" : part);
                return (
                    <span key={href} className="flex items-center gap-1 min-w-0">
                        {i > 0 && <ChevronRight size={14} className="text-slate-600 flex-shrink-0" />}
                        {isLast ? (
                            <span className="font-medium text-white truncate">{label}</span>
                        ) : (
                            <Link href={href} className="text-slate-400 hover:text-white truncate">{label}</Link>
                        )}
                    </span>
                );
            })}
        </nav>
    );
}

function useClickOutside(onOutside: () => void) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onOutside(); };
        document.addEventListener("mousedown", h);
        return () => document.removeEventListener("mousedown", h);
    }, [onOutside]);
    return ref;
}

export default function TopBar({ currentUser }: { currentUser?: CurrentUser }) {
    const { toggle } = useSidebar();
    const { theme, toggle: toggleTheme } = useTheme();
    const [open, setOpen] = useState<null | "notifications" | "new" | "user">(null);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const close = useCallback(() => setOpen(null), []);
    const menusRef = useClickOutside(close);
    const pathname = usePathname();

    useEffect(() => { setOpen(null); }, [pathname]);

    const loadNotifications = useCallback(async () => {
        try {
            setNotifications(await getNotifications());
        } catch {
            // Notifications are non-critical
        }
    }, []);

    // The server reads the user from the session cookie; poll every 60s while visible
    useEffect(() => {
        loadNotifications();
        const tick = () => { if (document.visibilityState === "visible") loadNotifications(); };
        const interval = setInterval(tick, 60000);
        document.addEventListener("visibilitychange", tick);
        return () => { clearInterval(interval); document.removeEventListener("visibilitychange", tick); };
    }, [loadNotifications]);

    const handleNotificationClick = async (notifId: string) => {
        await markAsRead(notifId);
        setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, read: true } : n));
    };

    const formatTime = (date: Date | string) => {
        const minutes = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
        const hours = Math.floor(minutes / 60);
        if (minutes < 1) return "Just now";
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${Math.floor(hours / 24)}d ago`;
    };

    const unreadCount = notifications.filter(n => !n.read).length;
    const quick = QUICK_CREATE[currentUser?.role ?? ""] ?? [];
    const menuBox = "absolute top-11 right-0 bg-surface border border-line rounded-lg shadow-xl overflow-hidden z-50";

    return (
        <header className="h-14 border-b border-line bg-surface sticky top-0 z-40 flex items-center gap-3 px-3 sm:px-5">
            <button
                onClick={toggle}
                className="lg:hidden p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors flex-shrink-0"
                aria-label="Open navigation menu"
            >
                <Menu size={20} />
            </button>

            <Breadcrumbs />

            <div className="flex-1 min-w-0 max-w-xl md:ml-auto">
                <GlobalSearch />
            </div>

            <div ref={menusRef} className="flex items-center gap-1 relative flex-shrink-0">
                {quick.length > 0 && (
                    <div className="relative">
                        <button
                            onClick={() => setOpen(open === "new" ? null : "new")}
                            aria-expanded={open === "new"}
                            className="inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium"
                        >
                            <Plus size={16} />
                            <span className="hidden sm:inline">New</span>
                        </button>
                        {open === "new" && (
                            <div className={cn(menuBox, "w-52 py-1")} role="menu">
                                {quick.map(q => (
                                    <Link key={q.href} href={q.href} role="menuitem" className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-200 hover:bg-white/5">
                                        <q.icon size={15} className="text-slate-500" />
                                        {q.label}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                <div className="relative">
                    <button
                        onClick={() => setOpen(open === "notifications" ? null : "notifications")}
                        className="relative p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                        aria-label={`Notifications${unreadCount ? ` (${unreadCount} unread)` : ""}`}
                        aria-expanded={open === "notifications"}
                    >
                        <Bell size={18} />
                        {unreadCount > 0 && (
                            <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-semibold flex items-center justify-center">
                                {unreadCount > 9 ? "9+" : unreadCount}
                            </span>
                        )}
                    </button>
                    {open === "notifications" && (
                        <div className={cn(menuBox, "w-[calc(100vw-2rem)] max-w-xs sm:w-80")}>
                            <div className="px-4 py-3 border-b border-line">
                                <h3 className="font-semibold text-white text-sm">Notifications</h3>
                            </div>
                            <div className="max-h-72 overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="p-6 text-center text-slate-500 text-sm">You&apos;re all caught up</div>
                                ) : (
                                    notifications.map((n) => (
                                        <button
                                            key={n.id}
                                            onClick={() => handleNotificationClick(n.id)}
                                            className={cn("block w-full text-left px-4 py-3 border-b border-line hover:bg-white/5", !n.read && "bg-blue-500/5")}
                                        >
                                            <p className="text-sm text-white font-medium flex items-center gap-2">
                                                {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />}
                                                {n.title}
                                            </p>
                                            <p className="text-xs text-slate-400 mt-1 line-clamp-2">{n.message}</p>
                                            <p className="text-xs text-slate-500 mt-1">{formatTime(n.createdAt)}</p>
                                        </button>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="relative">
                    <button
                        onClick={() => setOpen(open === "user" ? null : "user")}
                        aria-expanded={open === "user"}
                        aria-label="Account menu"
                        className="flex items-center gap-2 p-1 pr-1.5 rounded-lg hover:bg-white/5"
                    >
                        <span className="w-7 h-7 rounded-full bg-accent text-white text-xs font-semibold flex items-center justify-center">
                            {currentUser?.name?.charAt(0)?.toUpperCase() ?? "?"}
                        </span>
                        <ChevronDown size={14} className="hidden sm:block text-slate-500" />
                    </button>
                    {open === "user" && (
                        <div className={cn(menuBox, "w-60")} role="menu">
                            <div className="px-4 py-3 border-b border-line">
                                <p className="text-sm font-medium text-white truncate">{currentUser?.name}</p>
                                {currentUser?.email && <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>}
                                <p className="text-xs text-slate-500 capitalize mt-0.5">{currentUser?.role.replace(/_/g, " ").toLowerCase()}</p>
                            </div>
                            <button onClick={toggleTheme} role="menuitem" className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-slate-200 hover:bg-white/5">
                                {theme === "dark" ? <Sun size={15} className="text-slate-500" /> : <Moon size={15} className="text-slate-500" />}
                                {theme === "dark" ? "Light mode" : "Dark mode"}
                            </button>
                            <button onClick={() => logout()} role="menuitem" className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 border-t border-line">
                                <LogOut size={15} />
                                Sign out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
