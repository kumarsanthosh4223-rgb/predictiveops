import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Ticket as TicketIcon, Clock, CheckCircle, AlertCircle, RefreshCw, Sparkles, ExternalLink } from "lucide-react";
import { cn } from "../lib/utils";
import type { Ticket } from "../lib/types";
import { Button } from "../components/ui/Button";

export function TicketListPage() {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("All");
    const [jiraDomain, setJiraDomain] = useState<string>("");

    useEffect(() => {
        loadTickets();
        loadJiraConfig();
    }, []);

    const loadJiraConfig = async () => {
        const config = await api.getJiraConfig();
        if (config?.domain) {
            setJiraDomain(config.domain);
        }
    };

    const loadTickets = async () => {
        setLoading(true);
        const data = await api.getTickets();
        setTickets(data);
        setLoading(false);
    };

    const filteredTickets = tickets.filter(t => {
        if (filter === "All") return true;
        if (filter === "Open") return t.status === "Open";
        if (filter === "Closed") return t.status === "Closed";
        return true;
    });

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">Ticket Management</h2>
                    <p className="text-slate-500">View and manage support requests from the portal.</p>
                </div>
                <Button variant="outline" onClick={loadTickets} className="gap-2">
                    <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} /> Refresh
                </Button>
            </div>

            <Card className="glass-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                    <CardTitle className="flex items-center gap-2">
                        <TicketIcon className="h-5 w-5 text-sap-blue" />
                        Ticket Registry
                    </CardTitle>
                    <div className="flex gap-2">
                        {["All", "Open", "Closed"].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={cn(
                                    "px-3 py-1 text-xs font-medium rounded-full transition-colors border",
                                    filter === f
                                        ? "bg-sap-blue text-white border-sap-blue"
                                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
                                )}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-12 text-slate-400">Loading tickets...</div>
                    ) : tickets.length === 0 ? (
                        <div className="text-center py-12 text-slate-400 flex flex-col items-center">
                            <TicketIcon className="h-12 w-12 mb-4 opacity-20" />
                            <p>No tickets found yet.</p>
                            <p className="text-sm">Create one in the User Portal.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredTickets.map((ticket) => (
                                <div
                                    key={ticket.id}
                                    className="group flex flex-col md:flex-row gap-4 p-4 rounded-xl border border-slate-100 bg-white/50 hover:bg-white hover:border-sap-blue/30 hover:shadow-md transition-all dark:bg-slate-900/50 dark:border-slate-800"
                                >
                                    {/* Status Icon */}
                                    <div className="flex-shrink-0 pt-1">
                                        {ticket.status === 'Closed' ? (
                                            <div className="h-10 w-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                                                <CheckCircle className="h-5 w-5" />
                                            </div>
                                        ) : (
                                            <div className="h-10 w-10 rounded-full bg-blue-100 text-sap-blue flex items-center justify-center">
                                                <AlertCircle className="h-5 w-5" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between mb-1">
                                            <h4 className="font-semibold text-slate-900 dark:text-white truncate pr-4">
                                                {ticket.id}
                                            </h4>
                                            <Badge variant={ticket.status === 'Closed' ? 'default' : 'secondary'} className={cn("uppercase text-[10px]", ticket.status === 'Closed' ? "bg-green-100 text-green-700 hover:bg-green-200" : "")}>
                                                {ticket.status}
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 mb-2">
                                            {ticket.description}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                                            <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                                                <Clock className="h-3 w-3" />
                                                {new Date(ticket.createdAt).toLocaleString()}
                                            </span>
                                            {ticket.jiraTicketId && (
                                                <a
                                                    href={jiraDomain ? `${jiraDomain}/browse/${ticket.jiraTicketId}` : "#"}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className={cn(
                                                        "flex items-center gap-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded font-mono border border-blue-200 dark:border-blue-800 transition-colors",
                                                        jiraDomain && "hover:bg-blue-200 dark:hover:bg-blue-900/50 cursor-pointer"
                                                    )}
                                                    title={jiraDomain ? "View in Jira" : "Jira Configuration needed for link"}
                                                >
                                                    <ExternalLink className="h-3 w-3" />
                                                    {ticket.jiraTicketId}
                                                </a>
                                            )}
                                            <span className="font-medium text-sap-blue bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded">
                                                {ticket.category}
                                            </span>
                                            {ticket.detectedTCode && (
                                                <span className="font-mono text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded">
                                                    {ticket.detectedTCode}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* AI Insight (if available) */}
                                    {ticket.aiSolution && (
                                        <div className="md:w-1/3 bg-slate-50 dark:bg-slate-950/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                                            <div className="font-semibold mb-1 flex items-center gap-1 text-purple-600">
                                                <Sparkles className="h-3 w-3" /> AI Solution
                                            </div>
                                            <p className="line-clamp-3 italic">
                                                {ticket.aiSolution}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
