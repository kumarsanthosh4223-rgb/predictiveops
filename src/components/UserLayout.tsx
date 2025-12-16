import { Outlet, Link } from "react-router-dom";
import { ThemeProvider } from "./ThemeProvider";
import { Toaster } from "sonner";
import { Button } from "./ui/Button";
import { Moon, Sun, ArrowLeft } from "lucide-react";
import { useTheme } from "./ThemeProvider";

function UserHeader() {
    const { setTheme, theme } = useTheme();
    return (
        <header className="fixed top-0 w-full z-50 glass border-b-0 h-16 flex items-center px-6 justify-between">
            <div className="flex items-center gap-4">
                <Link to="/" className="text-slate-500 hover:text-sap-blue transition-colors">
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                <div className="flex items-center gap-2 font-display font-bold text-xl tracking-tight">
                    <div className="bg-gradient-to-br from-sap-blue to-cyan-500 text-white p-1.5 rounded-lg shadow-lg shadow-blue-500/20">PO</div>
                    <span className="text-gradient">PredictiveOps</span>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                >
                    <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                </Button>
                <div className="h-8 w-8 rounded-full bg-linear-to-tr from-purple-500 to-pink-500 p-[2px]">
                    <div className="h-full w-full rounded-full bg-white dark:bg-slate-950 flex items-center justify-center text-xs font-bold">JD</div>
                </div>
            </div>
        </header>
    );
}

export function UserLayout() {
    return (
        <ThemeProvider defaultTheme="light" storageKey="sap-theme">
            <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 pt-16">
                <UserHeader />
                <main className="container mx-auto p-4 md:p-8 max-w-5xl animate-fade-in">
                    <Outlet />
                </main>
                <Toaster richColors position="bottom-center" toastOptions={{ className: 'glass-card border-l-4' }} />
            </div>
        </ThemeProvider>
    );
}
