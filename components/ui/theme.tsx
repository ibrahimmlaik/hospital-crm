"use client";

import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

export function useTheme() {
    const [theme, setThemeState] = useState<Theme>("light");
    useEffect(() => {
        setThemeState(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    }, []);
    const setTheme = (t: Theme) => {
        document.documentElement.dataset.theme = t;
        try { localStorage.setItem("theme", t); } catch { /* private mode */ }
        setThemeState(t);
    };
    return { theme, setTheme, toggle: () => setTheme(theme === "dark" ? "light" : "dark") };
}
