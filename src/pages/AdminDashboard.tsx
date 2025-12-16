import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { Card, CardTitle, CardHeader, CardContent } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import {
    ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis, CartesianGrid,
    BarChart, Bar, Cell, LineChart, Line, PieChart, Pie, Legend
} from "recharts";
import { Activity, ShieldCheck, Clock, Users, TrendingUp, Sparkles, AlertTriangle, Upload, Frown, Hash, Network } from "lucide-react";
import { cn } from "../lib/utils";

export function AdminDashboard() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Initial Load
    useEffect(() => {
        loadData();
    }, []);

    // Poll for training status change
    useEffect(() => {
        const interval = setInterval(async () => {
            const status = await api.getTrainingStatus();
            if (data && status.isTrained !== data.isCustomData) {
                loadData();
            }
        }, 5000);
        return () => clearInterval(interval);
    }, [data]);

    const loadData = async () => {
        const dashboardData = await api.getDashboardData();
        setData(dashboardData);
        setLoading(false);
    };

    if (loading || !data) {
        return <div className="p-8 text-center text-slate-500 animate-pulse">Initializing Command Center...</div>;
    }

    if (!data.isCustomData) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center animate-in fade-in zoom-in duration-500">
                <div className="h-24 w-24 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4 border-4 border-slate-200 dark:border-slate-700">
                    <TrendingUp className="h-10 w-10 text-slate-400" />
                </div>
                <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white">Dashboard Waiting for Data</h2>
                <p className="text-lg text-slate-500 max-w-md mx-auto">
                    The predictive engine has not been trained yet. Please upload historical ticket data to generate insights.
                </p>
                <Link to="/admin/kb">
                    <Button size="lg" className="px-8 rounded-full shadow-lg shadow-blue-500/20">
                        <Upload className="mr-2 h-5 w-5" /> Upload Data Source
                    </Button>
                </Link>
            </div>
        )
    }

    // POPULATED DASHBOARD
    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-10">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200/10 mb-6 font-sans">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.6)]"></div>
                        <h2 className="text-3xl font-display font-bold tracking-tight text-slate-800 dark:text-white">Command Center</h2>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400">Live analytics based on <strong>Last Uploaded Dataset</strong>.</p>
                </div>
                <div className="px-3 py-1 bg-sap-gold/20 text-sap-gold border border-sap-gold/30 rounded-full text-xs font-bold flex items-center gap-2 animate-in fade-in">
                    <Sparkles className="h-3 w-3" />
                    Model Active
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <KPICard title="Deflection Rate" value={`${data.kpi.deflectionRate.toFixed(1)}%`} icon={ShieldCheck} trend="+15%" trendUp={true} color="text-sap-blue" />
                <KPICard title="Avg Resolution" value={`${data.kpi.avgResolutionTime}h`} icon={Clock} trend="-2.1h" trendUp={true} />
                <KPICard title="First Contact Res." value={`${data.kpi.fcr}%`} icon={Activity} trend="+1.2%" trendUp={true} color="text-purple-500" />
                <KPICard title="Active Tickets" value={data.kpi.activeTickets} icon={Users} trend="Live" color="text-red-500" />
            </div>

            {/* Row 2: Cluster Analysis (New Graph) */}
            <div className="grid gap-6 md:grid-cols-2">
                <Card className="glass-card border-none bg-slate-900/40 md:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Network className="h-5 w-5 text-sap-blue" />
                            AI-Powered Problem Cluster Analysis
                        </CardTitle>
                        <p className="text-xs text-slate-500">Dynamic network graph of problem clusters. Drag nodes to explore.</p>
                    </CardHeader>
                    <CardContent className="h-[400px] flex items-center justify-center overflow-hidden">
                        <ClusterGraph data={data.clusters} />
                    </CardContent>
                </Card>
            </div>

            {/* Row 3: Status & Keywords */}
            <div className="grid gap-6 md:grid-cols-3">
                {/* 1. Status Distribution (Donut) */}
                <Card className="glass-card border-none bg-slate-900/40">
                    <CardHeader>
                        <CardTitle>Ticket Status</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px] flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data.statusDist}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={85}
                                    paddingAngle={2}
                                    dataKey="count"
                                >
                                    {data.statusDist?.map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <RechartsTooltip
                                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderRadius: '8px', border: 'none' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* 2. Trending Topics (List View) */}
                <Card className="glass-card border-none bg-slate-900/40 col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Hash className="h-5 w-5 text-purple-400" /> Trending Topics
                        </CardTitle>
                        <p className="text-xs text-slate-500">Fastest rising keywords in ticket descriptions.</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            {data.keywords.slice(0, 6).map((kw: any, i: number) => (
                                <div key={i} className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-white/5 hover:bg-white/10 transition-colors">
                                    <div className="font-bold text-lg text-slate-300 w-6 text-center">{i + 1}</div>
                                    <div className="flex-1">
                                        <div className="flex justify-between mb-1">
                                            <span className="font-semibold text-slate-200">{kw.text}</span>
                                            <span className="text-xs text-slate-500">{kw.value} mentions</span>
                                        </div>
                                        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                            <div className="h-full bg-purple-500" style={{ width: `${(kw.value / 100) * 100}%` }} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Row 4: Hotspots */}
            <Card className="glass-card border-none bg-slate-900/40">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-orange-500" />
                        Predictive Hotspots
                    </CardTitle>
                    <p className="text-xs text-slate-500">Risk assessed by module.</p>
                </CardHeader>
                <CardContent className="space-y-6 pt-2">
                    {data.hotspots?.map((item: any, i: number) => (
                        <div key={i} className="space-y-1">
                            <div className="flex justify-between text-sm font-medium">
                                <span>{item.name}</span>
                                <span className="text-orange-500 flex items-center gap-1">
                                    Risk <span className="font-bold">{item.risk}%</span>
                                </span>
                            </div>
                            <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-orange-400 to-red-500 transition-all duration-1000 ease-out"
                                    style={{ width: `${item.risk}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>

            {/* Row 5: Resolution & Frustration */}
            <div className="grid gap-6 md:grid-cols-2">
                <Card className="glass-card border-none bg-slate-900/40">
                    <CardHeader>
                        <CardTitle>Resolution Time (Hours)</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.resolutionByDept} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
                                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                                <RechartsTooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderRadius: '8px', border: 'none' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Bar dataKey="value" fill="#EF4444" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card className="glass-card border-none bg-slate-900/40">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Frown className="h-5 w-5 text-red-400" />
                            Frustration Index
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data.frustration}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
                                <XAxis dataKey="period" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} domain={[0, 1]} />
                                <RechartsTooltip
                                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderRadius: '8px', border: 'none' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Line type="monotone" dataKey="value" stroke="#F97316" strokeWidth={2} dot={{ fill: '#F97316', r: 4 }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

// Helper: Cluster Graph Component
function ClusterGraph({ data }: { data: any[] }) {
    // Basic radial layout
    const root = data.find(n => n.id === 'root');
    const nodes = data.filter(n => n.id !== 'root');

    // Calculate positions
    const radius = 120;
    const centerX = 200;
    const centerY = 200;

    const positionedNodes = nodes.map((node, i) => {
        const angle = (i / nodes.length) * 2 * Math.PI;
        return {
            ...node,
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle)
        };
    });

    return (
        <svg width="100%" height="100%" viewBox="0 0 400 400" className="pointer-events-none">
            <defs>
                <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                    <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>

            {/* Links */}
            {positionedNodes.map((node, i) => (
                <line
                    key={`link-${i}`}
                    x1={centerX}
                    y1={centerY}
                    x2={node.x}
                    y2={node.y}
                    stroke="#94a3b8"
                    strokeWidth="1"
                    strokeOpacity="0.3"
                />
            ))}

            {/* Central Node */}
            {root && (
                <g transform={`translate(${centerX}, ${centerY})`}>
                    <circle r={50} fill={root.color} className="animate-pulse" filter="url(#glow)" />
                    <text textAnchor="middle" dy=".3em" fill="white" fontSize="12" fontWeight="bold">
                        {root.label}
                    </text>
                    <text textAnchor="middle" dy="1.5em" fill="rgba(255,255,255,0.8)" fontSize="10">
                        {root.value}% Impact
                    </text>
                </g>
            )}

            {/* Satellite Nodes */}
            {positionedNodes.map((node) => (
                <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                    <circle
                        r={Math.min(node.value, 35)} // size based on value
                        fill={node.color}
                        className="hover:scale-110 transition-transform duration-300 pointer-events-auto cursor-pointer"
                        filter="url(#glow)"
                        opacity="0.9"
                    />
                    <text textAnchor="middle" dy=".3em" fill="white" fontSize="10" fontWeight="500" className="pointer-events-none">
                        {node.label}
                    </text>
                </g>
            ))}
        </svg>
    )
}

function KPICard({ title, value, icon: Icon, trend, trendUp, color }: any) {
    return (
        <Card className="glass-card border-none bg-slate-900/40">
            <CardContent className="p-6">
                <div className="flex items-center justify-between space-y-0 pb-2">
                    <p className="text-sm font-medium text-slate-400">{title}</p>
                    <Icon className="h-4 w-4 text-slate-500" />
                </div>
                <div className="flex items-baseline justify-between">
                    <div className={cn("text-3xl font-bold tracking-tight font-display", color || "text-slate-900 dark:text-white")}>{value}</div>
                    <span className={cn("text-xs font-medium", trendUp ? "text-green-500" : "text-slate-500")}>
                        {trend}
                    </span>
                </div>
            </CardContent>
        </Card>
    )
}
