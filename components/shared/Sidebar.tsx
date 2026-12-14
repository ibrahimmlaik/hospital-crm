"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard, Users, Activity, FileText,
    Archive, CreditCard, Settings,
    BedDouble, TestTube2, Pill, Clock, Wallet, Building2, TrendingUp, HeartPulse, X, PanelLeftClose, PanelLeftOpen
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useSidebar } from "@/lib/sidebar-context";
import { useEffect } from "react";

type NavLink = { label: string; href: string; icon: typeof LayoutDashboard; section?: string };
type SidebarUser = { name: string; role: string };

const ROLE_LINKS: Record<string, NavLink[]> = {
    ADMIN: [
        { section: "Overview", label: "Dashboard", href: "/admin", icon: LayoutDashboard },
        { section: "Clinical", label: "Patients", href: "/admin/patients", icon: HeartPulse },
        { section: "Clinical", label: "Departments", href: "/admin/departments", icon: Building2 },
        { section: "Clinical", label: "Beds", href: "/admin/beds", icon: BedDouble },
        { section: "Clinical", label: "Labs", href: "/admin/labs", icon: TestTube2 },
        { section: "Clinical", label: "Pharmacy", href: "/admin/pharmacy", icon: Pill },
        { section: "People", label: "User Management", href: "/admin/users", icon: Users },
        { section: "People", label: "Attendance", href: "/admin/attendance", icon: Clock },
        { section: "People", label: "Salary Structure", href: "/admin/salary-structure", icon: Wallet },
        { section: "People", label: "Payroll", href: "/admin/payroll", icon: CreditCard },
        { section: "Finance", label: "Doctor Payments", href: "/admin/doctor-payments", icon: Wallet },
        { section: "Finance", label: "Revenue", href: "/admin/revenue", icon: TrendingUp },
        { section: "System", label: "Settings", href: "/admin/settings", icon: Settings },
    ],
    DOCTOR: [
        { label: "Dashboard", href: "/doctor", icon: LayoutDashboard },
        { label: "My Patients", href: "/doctor/patients", icon: Users },
        { label: "Appointments", href: "/doctor/appointments", icon: Activity },
        { label: "Prescriptions", href: "/doctor/prescriptions/create", icon: Pill },
    ],
    PATIENT: [
        { label: "Dashboard", href: "/patient", icon: LayoutDashboard },
        { label: "My History", href: "/patient/history", icon: FileText },
        { label: "Prescriptions", href: "/patient/prescriptions", icon: Pill },
    ],
    STAFF_NURSE: [
        { label: "Dashboard", href: "/staff", icon: LayoutDashboard },
        { label: "Ward Management", href: "/staff/wards", icon: BedDouble },
        { label: "Vitals", href: "/staff/vitals", icon: Activity },
    ],
    STAFF_RECEPTION: [
        { label: "Dashboard", href: "/staff", icon: LayoutDashboard },
        { label: "Appointments", href: "/staff/appointments", icon: Activity },
        { label: "Registration", href: "/staff/registration", icon: Users },
        { label: "Patient Billing", href: "/staff/billing", icon: FileText },
    ],
    STAFF_LAB: [
        { label: "Dashboard", href: "/staff", icon: LayoutDashboard },
        { label: "Lab Tests", href: "/staff/labs", icon: TestTube2 },
    ],
    STAFF_PHARMACY: [
        { label: "Dashboard", href: "/staff", icon: LayoutDashboard },
        { label: "Inventory", href: "/staff/inventory", icon: Archive },
    ]
};

function SidebarContent({ currentUser, hospitalName, onClose, collapsed = false, onToggleCollapsed }: {
    currentUser: SidebarUser;
    hospitalName: string;
    onClose?: () => void;
    collapsed?: boolean;
    onToggleCollapsed?: () => void;
}) {
    const nameParts = hospitalName.trim().split(/\s+/);
    const titlePart = nameParts[0] || "Nexus";
    const subtitlePart = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "Health CRM";
    const pathname = usePathname();
    const links = ROLE_LINKS[currentUser.role] || [];

    return (
        <div className="flex flex-col h-full">
            {/* Logo Area */}
            <div className={cn("h-14 flex items-center gap-3 border-b border-line", collapsed ? "justify-center px-2" : "px-4")}>
                <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
                    <Activity className="text-white w-5 h-5" />
                </div>
                <div className={cn("min-w-0 flex-1", collapsed && "hidden")}>
                    <h1 className="text-sm font-semibold text-white truncate">{titlePart}</h1>
                    <p className="text-[11px] text-muted truncate">{subtitlePart}</p>
                </div>
                {/* Close button — mobile only */}
                {onClose && (
                    <button
                        onClick={onClose}
                        className="lg:hidden ml-auto p-1.5 rounded-lg hover:bg-white/10 text-muted hover:text-white transition-colors flex-shrink-0"
                        aria-label="Close menu"
                    >
                        <X size={20} />
                    </button>
                )}
            </div>

            {/* Navigation - Scrollable */}
            <nav className="flex-1 px-2 py-3 overflow-y-auto">
                {links.map((link, i) => {
                    const isActive = link.href === links[0].href
                        ? pathname === link.href
                        : pathname === link.href || pathname.startsWith(link.href + "/");
                    const Icon = link.icon;
                    const showSection = link.section && link.section !== links[i - 1]?.section;

                    return (
                        <div key={link.href}>
                            {showSection && !collapsed && (
                                <p className="px-3 pt-4 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                    {link.section}
                                </p>
                            )}
                            {showSection && collapsed && i > 0 && <div className="my-2 mx-2 border-t border-line" />}
                            <Link
                                href={link.href}
                                onClick={onClose}
                                title={collapsed ? link.label : undefined}
                                aria-current={isActive ? "page" : undefined}
                                className={cn(
                                    "relative flex items-center gap-3 py-2 rounded-md text-[13px] transition-colors",
                                    collapsed ? "justify-center px-0" : "px-3",
                                    isActive
                                        ? "bg-accent/15 text-white font-medium"
                                        : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                                )}
                            >
                                {isActive && <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r bg-accent" />}
                                <Icon size={16} className={cn("flex-shrink-0", isActive ? "text-blue-400" : "text-slate-500")} />
                                <span className={cn("truncate", collapsed && "sr-only")}>{link.label}</span>
                            </Link>
                        </div>
                    );
                })}
            </nav>

            {/* User Profile */}
            <div className="p-3 border-t border-line space-y-2">
                {onToggleCollapsed && (
                    <button
                        onClick={onToggleCollapsed}
                        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        className={cn("flex w-full items-center gap-3 rounded-md py-2 text-[13px] text-slate-400 hover:bg-white/5 hover:text-slate-100", collapsed ? "justify-center" : "px-3")}
                    >
                        {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
                        {!collapsed && <span>Collapse</span>}
                    </button>
                )}
                <div className={cn("flex items-center gap-3 px-1", collapsed && "justify-center px-0")}>
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-sm font-bold">
                            {currentUser.name?.charAt(0)?.toUpperCase() ?? "?"}
                        </span>
                    </div>
                    <div className={cn("flex-1 min-w-0", collapsed && "hidden")}>
                        <p className="text-[13px] font-medium text-white truncate">{currentUser.name}</p>
                        <p className="text-[11px] text-muted capitalize truncate">{currentUser.role.replace(/_/g, ' ').toLowerCase()}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Sidebar({ currentUser, hospitalName = "Nexus Health CRM" }: {
    currentUser: SidebarUser | null;
    hospitalName?: string;
}) {
    const { isOpen, close, collapsed, toggleCollapsed } = useSidebar();

    // Close drawer on route change
    const pathname = usePathname();
    useEffect(() => {
        close();
    }, [pathname, close]);

    // Prevent body scroll when drawer is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => { document.body.style.overflow = ""; };
    }, [isOpen]);

    if (!currentUser) return null;

    return (
        <>
            {/* ── DESKTOP: fixed sidebar (lg+) ── */}
            <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-[var(--sidebar-w,15rem)] transition-[width] duration-200 bg-surface border-r border-line flex-col z-50">
                <SidebarContent currentUser={currentUser} hospitalName={hospitalName} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
            </aside>

            {/* ── MOBILE: slide-in drawer (< lg) ── */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            key="backdrop"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="lg:hidden fixed inset-0 bg-black/60 z-40"
                            onClick={close}
                        />
                        {/* Drawer panel */}
                        <motion.aside
                            key="drawer"
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="lg:hidden fixed left-0 top-0 h-screen w-72 max-w-[85vw] bg-surface border-r border-line flex flex-col z-50 shadow-2xl"
                        >
                            <SidebarContent
                                currentUser={currentUser}
                                hospitalName={hospitalName}
                                onClose={close}
                            />
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
