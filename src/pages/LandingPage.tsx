import { Link } from "react-router-dom";
import { ArrowRight, LayoutDashboard, MessageSquare } from "lucide-react";
import { Button } from "../components/ui/Button";

export function LandingPage() {
    return (
        <div className="min-h-screen w-full flex flex-col md:flex-row bg-slate-950 font-sans">
            {/* User Section (Left/Top) */}
            <div className="flex-1 relative overflow-hidden group">
                <div className="absolute inset-0 bg-slate-50 dark:bg-slate-900 transition-transform duration-700 group-hover:scale-105">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent dark:from-blue-900/20"></div>
                </div>
                <div className="relative z-10 h-full flex flex-col justify-center p-12 md:p-24 items-start">
                    <div className="mb-6 p-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur rounded-2xl shadow-xl">
                        <MessageSquare className="h-10 w-10 text-sap-blue" />
                    </div>
                    <h2 className="text-4xl md:text-6xl font-display font-bold text-slate-900 dark:text-white mb-4 tracking-tight">
                        I am a <span className="text-transparent bg-clip-text bg-gradient-to-r from-sap-blue to-cyan-500">User</span>
                    </h2>
                    <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 max-w-md">
                        Facing an issue? Get instant solutions, check ticket status, or find answers in our knowledge base.
                    </p>
                    <Link to="/portal">
                        <Button size="lg" className="rounded-full px-8 text-lg h-14 shadow-blue-500/20 shadow-lg hover:shadow-blue-500/40 transition-all hover:-translate-y-1">
                            Enter Portal <ArrowRight className="ml-2 h-5 w-5" />
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Admin Section (Right/Bottom) */}
            <div className="flex-1 relative overflow-hidden group border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800">
                <div className="absolute inset-0 bg-slate-100 dark:bg-slate-950 transition-transform duration-700 group-hover:scale-105">
                    <div className="absolute inset-0 bg-[radial-gradient(#0A6ED1_1px,transparent_1px)] [background-size:24px_24px] opacity-20"></div>
                </div>
                <div className="relative z-10 h-full flex flex-col justify-center p-12 md:p-24 items-start md:items-end md:text-right">
                    <div className="mb-6 p-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur rounded-2xl shadow-xl">
                        <LayoutDashboard className="h-10 w-10 text-sap-gold" />
                    </div>
                    <h2 className="text-4xl md:text-6xl font-display font-bold text-slate-900 dark:text-white mb-4 tracking-tight">
                        I am an <span className="text-transparent bg-clip-text bg-gradient-to-l from-sap-gold to-orange-500">Admin</span>
                    </h2>
                    <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 max-w-md">
                        Monitor operations, analyze predictive insights, and manage the intelligent service desk.
                    </p>
                    <Link to="/admin">
                        <Button variant="sap" size="lg" className="rounded-full px-8 text-lg h-14 shadow-orange-500/20 shadow-lg hover:shadow-orange-500/40 transition-all hover:-translate-y-1">
                            Enter Console <ArrowRight className="ml-2 h-5 w-5" />
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Branding Overlay */}
            <div className="absolute top-6 left-6 z-20 md:hidden">
                <div className="font-bold text-xl text-slate-900 dark:text-white">PredictiveOps</div>
            </div>
        </div>
    )
}
