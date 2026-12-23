"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
    const { theme, setTheme, systemTheme } = useTheme();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return <div className="h-11 w-11" />;
    }

    const currentTheme = theme === "system" ? systemTheme : theme;

    const toggleTheme = () => {
        setTheme(currentTheme === "dark" ? "light" : "dark");
    };

    return (
        <button
            onClick={toggleTheme}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#d6d6d1] text-black/75 transition-colors hover:border-[#0e0e0e] hover:text-black dark:border-white/15 dark:text-white/75 dark:hover:border-white dark:hover:text-white"
            type="button"
            aria-label="Toggle theme"
        >
            <Sun className="h-4 w-4 scale-100 transition-all dark:scale-0 dark:opacity-0" />
            <Moon className="absolute h-4 w-4 scale-0 opacity-0 transition-all dark:scale-100 dark:opacity-100" />
            <span className="sr-only">Toggle theme</span>
        </button>
    );
}
