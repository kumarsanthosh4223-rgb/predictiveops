import { Moon, Sun, Bell } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { Button } from "./ui/Button";

import { useEffect, useState } from "react";
import { mockSocket } from "../lib/MockSocket";

export function Header() {
    const { setTheme, theme } = useTheme();
    const [notifications, setNotifications] = useState(0);

    useEffect(() => {
        // Listen for new tickets to increment notification badge
        const cleanup = mockSocket.on('NEW_TICKET', () => {
            setNotifications(prev => prev + 1);
        });
        return cleanup;
    }, []);

    return (
        <header className="flex h-14 items-center gap-4 border-b bg-white dark:bg-slate-900 px-6 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-slate-900/60 sticky top-0 z-50">
            <div className="flex-1">
                <h1 className="text-sm font-semibold text-slate-500">SAP Intelligent Service Desk</h1>
            </div>
            <div className="flex items-center gap-2">
                <Button
                    variant="ghost"
                    size="icon"
                    className="relative"
                    onClick={() => setNotifications(0)}
                >
                    <Bell className="h-4 w-4" />
                    {notifications > 0 && (
                        <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500" />
                    )}
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                >
                    <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    <span className="sr-only">Toggle theme</span>
                </Button>
            </div>
        </header>
    )
}
