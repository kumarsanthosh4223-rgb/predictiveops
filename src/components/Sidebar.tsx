import { LayoutDashboard, MessageSquare, BookOpen, Settings, LogOut, Home, Ticket } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "../lib/utils";
import { useAuth } from "../lib/AuthContext";

const items = [
    { title: "Dashboard", icon: LayoutDashboard, href: "/admin" },
    { title: "Ticket Registry", icon: Ticket, href: "/admin/tickets" },
    { title: "Knowledge Base", icon: BookOpen, href: "/admin/kb" },
    { title: "Settings", icon: Settings, href: "/admin/settings" },
];

export function Sidebar() {
    const location = useLocation();
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="hidden border-r bg-white/50 dark:bg-slate-900/50 backdrop-blur-md md:block w-72 flex-shrink-0 h-screen sticky top-0 font-sans z-20">
            <div className="flex h-16 items-center px-6 border-b border-slate-200/50 dark:border-slate-800/50">
                <Link to="/" className="flex items-center gap-3 font-display font-bold text-xl text-slate-900 dark:text-white hover:opacity-80 transition-opacity">
                    <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-sap-gold to-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
                        <LayoutDashboard className="h-4 w-4" />
                    </div>
                    <span>PredictiveOps</span>
                </Link>
            </div>

            <div className="flex-1 overflow-auto py-6 px-4">
                <div className="mb-2 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Console</div>
                <nav className="space-y-1">
                    {items.map((item, index) => {
                        const Icon = item.icon;
                        // Exact match for admin root, startsWith for others
                        const isActive = item.href === "/admin"
                            ? location.pathname === "/admin"
                            : location.pathname.startsWith(item.href);

                        return (
                            <Link
                                key={index}
                                to={item.href}
                                className={cn(
                                    "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
                                    isActive
                                        ? "bg-sap-blue text-white shadow-md shadow-blue-500/25 translate-x-1"
                                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                                )}
                            >
                                <Icon className={cn("h-5 w-5", isActive ? "text-white" : "text-slate-400")} />
                                {item.title}
                            </Link>
                        )
                    })}
                </nav>

                <div className="mt-8 mb-2 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">External</div>
                <nav className="space-y-1">
                    <Link to="/portal" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
                        <MessageSquare className="h-5 w-5 text-slate-400" />
                        User Portal
                    </Link>
                    <Link to="/" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
                        <Home className="h-5 w-5 text-slate-400" />
                        Landing Page
                    </Link>
                </nav>
            </div>

            <div className="mt-auto p-4 border-t border-slate-200/50 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/50">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-600 border-2 border-white dark:border-slate-800 shadow-sm flex items-center justify-center font-bold text-slate-600 dark:text-slate-300 text-xs">
                        {user ? user.substring(0, 2).toUpperCase() : 'AD'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user || 'Administrator'}</p>
                        <p className="text-xs text-slate-500 truncate">System Access</p>
                    </div>
                    <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-500 transition-colors" title="Sign Out">
                        <LogOut className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </div>
    )
}
