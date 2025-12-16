import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { ThemeProvider } from "./ThemeProvider";
import { Toaster } from "sonner";

// Reusing Sidebar/Header but wrapping them in a layout optimized for dense data
export function AdminLayout() {
    return (
        <ThemeProvider defaultTheme="dark" storageKey="sap-theme">
            <div className="flex min-h-screen w-full bg-slate-100 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100">
                <Sidebar />
                <div className="flex flex-col flex-1 min-w-0 transition-all duration-300">
                    <Header />
                    <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8 relative">
                        {/* Background mesh for Admin */}
                        <div className="absolute inset-0 pointer-events-none opacity-20 dark:opacity-10 bg-[radial-gradient(#0A6ED1_1px,transparent_1px)] [background-size:20px_20px]"></div>
                        <div className="relative z-10">
                            <Outlet />
                        </div>
                    </main>
                </div>
                <Toaster richColors position="top-right" />
            </div>
        </ThemeProvider>
    );
}
