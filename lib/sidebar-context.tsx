"use client";

import { createContext, useContext, useState, useCallback, useEffect } from "react";

interface SidebarContextType {
    isOpen: boolean;
    open: () => void;
    close: () => void;
    toggle: () => void;
    collapsed: boolean;
    toggleCollapsed: () => void;
}

const SidebarContext = createContext<SidebarContextType>({
    isOpen: false,
    open: () => {},
    close: () => {},
    toggle: () => {},
    collapsed: false,
    toggleCollapsed: () => {},
});

export function SidebarProvider({ children }: { children: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const open = useCallback(() => setIsOpen(true), []);
    const close = useCallback(() => setIsOpen(false), []);
    const toggle = useCallback(() => setIsOpen(v => !v), []);

    // Desktop: sidebar can collapse to icons; remembered between visits
    const [collapsed, setCollapsed] = useState(false);
    useEffect(() => {
        try { setCollapsed(localStorage.getItem("sidebar-collapsed") === "1"); } catch { /* ignore */ }
    }, []);
    useEffect(() => {
        document.documentElement.style.setProperty("--sidebar-w", collapsed ? "4rem" : "15rem");
    }, [collapsed]);
    const toggleCollapsed = useCallback(() => {
        setCollapsed(v => {
            try { localStorage.setItem("sidebar-collapsed", v ? "0" : "1"); } catch { /* ignore */ }
            return !v;
        });
    }, []);

    return (
        <SidebarContext.Provider value={{ isOpen, open, close, toggle, collapsed, toggleCollapsed }}>
            {children}
        </SidebarContext.Provider>
    );
}

export function useSidebar() {
    return useContext(SidebarContext);
}
