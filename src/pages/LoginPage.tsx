import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { Button } from "../components/ui/Button";
import { Lock, Mail, ArrowRight, LayoutDashboard, AlertCircle } from "lucide-react";

export function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Redirect to where they came from, or default to admin
    const from = (location.state as any)?.from?.pathname || "/admin";

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        // Simulate network delay for realism
        await new Promise(r => setTimeout(r, 800));

        if (login(email, password)) {
            navigate(from, { replace: true });
        } else {
            setError("Invalid credentials. Please try again.");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-sap-blue/20 rounded-full blur-[120px] animate-blob"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-[120px] animate-blob animation-delay-2000"></div>
            </div>

            <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in duration-500">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-br from-sap-gold to-orange-500 shadow-xl shadow-orange-500/20 mb-4">
                        <LayoutDashboard className="h-8 w-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white tracking-tight">PredictiveOps</h1>
                    <p className="text-slate-500 mt-2">Sign in to access the Command Center</p>
                </div>

                <div className="glass-card rounded-2xl p-8 shadow-2xl border-t border-white/50">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm flex items-center gap-2 animate-in slide-in-from-top-2">
                                <AlertCircle className="h-4 w-4" /> {error}
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 ml-1">Email Address</label>
                            <div className="relative group">
                                <Mail className="absolute left-3 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-sap-blue transition-colors" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-sap-blue/50 focus:border-sap-blue transition-all"
                                    placeholder="name@company.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between ml-1">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                                <a href="#" className="text-xs text-sap-blue hover:text-sap-blue/80 font-medium">Forgot password?</a>
                            </div>
                            <div className="relative group">
                                <Lock className="absolute left-3 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-sap-blue transition-colors" />
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-sap-blue/50 focus:border-sap-blue transition-all"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <Button type="submit" className="w-full h-12 text-lg rounded-xl shadow-lg shadow-blue-500/20 group" disabled={loading}>
                            {loading ? (
                                <span className="animate-pulse">Signing in...</span>
                            ) : (
                                <>Sign In <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" /></>
                            )}
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-xs text-slate-400">
                            Demo Credentials: <span className="font-mono text-slate-500 bg-slate-100 dark:bg-slate-800 px-1 rounded">admin@predictiveops.com</span> / <span className="font-mono text-slate-500 bg-slate-100 dark:bg-slate-800 px-1 rounded">admin123</span>
                        </p>
                    </div>
                </div>

                <div className="mt-8 text-center">
                    <p className="text-sm text-slate-500">
                        Not an administrator? <a href="/portal" className="text-sap-blue font-semibold hover:underline">Go to User Portal</a>
                    </p>
                </div>
            </div>
        </div>
    );
}
