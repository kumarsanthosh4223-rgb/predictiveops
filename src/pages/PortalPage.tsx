import { useState, useMemo } from "react";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { SAP_TCODES } from "../lib/constants";
import { api } from "../lib/api";
import type { Module, Ticket } from "../lib/types";
import { AlertCircle, CheckCircle, Sparkles, Send, Zap, History, ThumbsUp } from "lucide-react";
import { toast } from "sonner";


export function PortalPage() {
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState<Module>("General");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [ticket, setTicket] = useState<Ticket | null>(null);
    const [similarTicket, setSimilarTicket] = useState<Ticket | null>(null);

    // Real-time T-Code Analysis
    const detectedTCode = useMemo(() => {
        const words = description.split(/\s+/);
        for (const word of words) {
            const cleanWord = word.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
            if (SAP_TCODES[cleanWord]) {
                return SAP_TCODES[cleanWord];
            }
        }
        return null;
    }, [description]);

    useMemo(() => {
        if (detectedTCode) {
            setCategory(detectedTCode.module);
        }
    }, [detectedTCode]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setTicket(null);
        setSimilarTicket(null);
        try {
            // Parallel fetch for speed
            const [newTicket, historyMatch] = await Promise.all([
                api.createTicket(description, category),
                api.findSimilarTicket(description)
            ]);

            setTicket(newTicket);
            setSimilarTicket(historyMatch);
            toast.success("Analysis Complete. Solutions found.");
        } catch (err) {
            console.error(err);
            toast.error("Failed to analyze ticket.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeflect = async () => {
        if (ticket) {
            await api.markDeflected(ticket.id);
            setTicket(null);
            setDescription("");
            setCategory("General");
            toast.success("Ticket deflected! Thank you for the feedback.");
        }
    }

    const handleCreateAnyway = async () => {
        if (!ticket) return;

        toast.promise(api.createJiraTicket(ticket.id), {
            loading: 'Creating ticket in JIRA Service Desk...',
            success: (jiraId) => {
                setTicket(null);
                setDescription("");
                setCategory("General");
                return `Ticket created in JIRA: ${jiraId}`;
            },
            error: (err: any) => {
                // Determine if it's a simple error or an object
                const msg = err?.message || 'Failed to create JIRA ticket';
                return `Failed: ${msg}`;
            }
        });
    }

    return (
        <div className="max-w-3xl mx-auto space-y-12 py-12">

            {/* Hero Section */}
            <div className="text-center space-y-4 animate-float">
                <h1 className="text-5xl md:text-6xl font-display font-bold text-slate-900 dark:text-white tracking-tight leading-tight">
                    How can we <span className="text-transparent bg-clip-text bg-gradient-to-r from-sap-blue to-purple-500">help</span> you?
                </h1>
                <p className="text-xl text-slate-500 max-w-lg mx-auto">
                    Describe your issue or enter a transaction code. Our intelligent engine will do the rest.
                </p>
            </div>

            {/* Main Search Interface */}
            <div className="relative group">
                {/* Glow Effect */}
                <div className="absolute -inset-1 bg-gradient-to-r from-sap-blue to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>

                <div className="relative glass-card rounded-2xl p-6 md:p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="relative">
                            <textarea
                                className="w-full bg-slate-50/50 dark:bg-slate-950/50 border-0 rounded-xl p-4 text-lg min-h-[120px] focus:ring-2 focus:ring-sap-blue resize-none placeholder:text-slate-400 transition-all shadow-inner"
                                placeholder="e.g. I cannot save my PO in ME21N due to an authorization error..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                            />
                            <div className="absolute bottom-4 right-4 flex items-center gap-2">
                                {detectedTCode && (
                                    <div className="flex items-center gap-2 animate-in slide-in-from-bottom-2 fade-in">
                                        <Badge variant="sap" className="shadow-lg shadow-amber-500/20 px-3 py-1 text-sm">
                                            <Sparkles className="w-3 h-3 mr-1" />
                                            {detectedTCode.code} DETECTED
                                        </Badge>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                            <div className="flex items-center gap-2 text-sm text-slate-500 bg-slate-100 dark:bg-slate-900/50 px-3 py-1.5 rounded-full">
                                <Zap className="h-4 w-4 text-amber-500" />
                                <span>AI Prediction:</span>
                                <span className="font-medium text-slate-900 dark:text-slate-200">{detectedTCode ? detectedTCode.module : category}</span>
                            </div>

                            <Button size="lg" className="w-full md:w-auto rounded-xl px-8 shadow-blue-500/20 shadow-lg text-lg h-12" disabled={isSubmitting}>
                                {isSubmitting ? "Analyzing..." : <>Analyze Issue <Send className="ml-2 h-4 w-4" /></>}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Solution Display Area */}
            {ticket && (
                <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 grid gap-6 md:grid-cols-2">

                    {/* 1. AI Generated Solution */}
                    <div className="glass-card rounded-2xl overflow-hidden border-t-4 border-t-green-500 flex flex-col h-full">
                        <div className="p-8 space-y-6 flex-1">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400">
                                    <Sparkles className="h-6 w-6" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold">AI Recommendation</h3>
                                    <p className="text-sm text-slate-500">Generative AI Solution</p>
                                </div>
                            </div>

                            <div className="p-6 bg-slate-50/80 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800">
                                <div className="prose dark:prose-invert max-w-none">
                                    <pre className="whitespace-pre-wrap font-sans text-base leading-relaxed text-slate-700 dark:text-slate-300">
                                        {ticket.aiSolution}
                                    </pre>
                                </div>
                            </div>
                        </div>
                        <div className="p-4 bg-slate-50/50 dark:bg-slate-900/30 border-t border-slate-100 dark:border-slate-800">
                            <Button className="w-full h-12 rounded-xl bg-green-600 hover:bg-green-700 text-white shadow-green-500/20 shadow-lg" onClick={handleDeflect}>
                                <CheckCircle className="mr-2 h-5 w-5" /> This worked!
                            </Button>
                        </div>
                    </div>

                    {/* 2. Historical Solution (if found, else Placeholder) */}
                    <div className="glass-card rounded-2xl overflow-hidden border-t-4 border-t-blue-500 flex flex-col h-full">
                        <div className="p-8 space-y-6 flex-1">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                                    <History className="h-6 w-6" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold">Similar Resolved Case</h3>
                                    <p className="text-sm text-slate-500">Based on historical data</p>
                                </div>
                            </div>

                            {similarTicket ? (
                                <div className="p-6 bg-blue-50/50 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-800/30">
                                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                                        <ThumbsUp className="h-3 w-3" /> CONFIRMED FIX
                                    </div>
                                    <p className="text-slate-700 dark:text-slate-300 text-base leading-relaxed italic">
                                        "{similarTicket.aiSolution}"
                                    </p>
                                    <div className="mt-4 pt-4 border-t border-blue-200/50 flex justify-between text-xs text-slate-500">
                                        <span>Ticket #{similarTicket.id}</span>
                                        <span>{new Date(similarTicket.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                                    <History className="h-8 w-8 mb-2 opacity-50" />
                                    <p>No exact historical match found.</p>
                                </div>
                            )}
                        </div>
                        <div className="p-4 bg-slate-50/50 dark:bg-slate-900/30 border-t border-slate-100 dark:border-slate-800">
                            <Button variant="secondary" className="w-full h-12 rounded-xl" onClick={handleDeflect}>
                                <CheckCircle className="mr-2 h-5 w-5" /> Use this solution
                            </Button>
                        </div>
                    </div>

                    {/* Fallback Option */}
                    <div className="md:col-span-2 text-center pt-4">
                        <p className="text-slate-500 mb-4">Neither solution worked?</p>
                        <Button variant="outline" size="lg" className="rounded-xl border-slate-300 dark:border-slate-700 hover:bg-slate-100" onClick={handleCreateAnyway}>
                            <AlertCircle className="mr-2 h-5 w-5 text-red-500" /> Submit to Human Agent
                        </Button>
                    </div>

                </div>
            )}
        </div>
    )
}
