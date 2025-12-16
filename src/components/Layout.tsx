import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { ThemeProvider } from "./ThemeProvider";
import { Toaster } from "sonner";

export function Layout() {
    return (
        <ThemeProvider defaultTheme="light" storageKey="sap-theme">
            <div className="flex min-h-screen w-full bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100">
                <Sidebar />
                <div className="flex flex-col flex-1 min-w-0">
                    <Header />
                    <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
                        <Outlet />
                    </main>
                </div>
                <Toaster richColors position="top-right" />
            </div>
        </ThemeProvider>
    );
}
