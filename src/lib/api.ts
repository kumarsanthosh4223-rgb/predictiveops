import type { Ticket, Module, HeatmapData, Priority } from './types';
import { SAP_TCODES } from './constants';
import { sleep } from './utils';

export interface TrendData {
    date: string;
    tickets: number;
    deflected: number;
}

export interface DistributionData {
    name: string;
    value: number;
}

export interface HotspotData {
    name: string;
    risk: number;
}

export interface FrustrationData {
    period: string;
    value: number;
}

export interface StatusData {
    status: string;
    count: number;
    color: string;
}

export interface ClusterNode {
    id: string;
    label: string;
    value: number;
    color: string;
}


export interface FileAnalysis {
    rowCount: number;
    dateRange: string;
    topCategories: string[];
    qualityScore: number;
}

const BASE_STORAGE_KEY = 'predictiveOps_backend_v2';

class MockBackendService {
    private tickets: any[] = [];
    private kpiCache: any = {
        deflectionRate: 12.5,
        avgResolutionTime: 8.4,
        fcr: 45,
        activeTickets: 5,
    };

    // Core state
    private isModelTrained = false;
    private lastUploadedFileName = "";
    private currentUserId: string | null = null;

    // Derived key based on user
    private get storageKey() {
        return this.currentUserId ? `${BASE_STORAGE_KEY}_${this.currentUserId}` : BASE_STORAGE_KEY;
    }

    private get jiraConfigKey() {
        return this.currentUserId ? `predictiveOps_jira_config_${this.currentUserId}` : 'predictiveOps_jira_config';
    }

    constructor() {
        // Default load (will be overridden when AuthContext calls initializeForUser)
        this.loadFromStorage();
    }

    // Called by AuthProvider on login/init
    public initializeForUser(userId: string | null) {
        this.currentUserId = userId;
        this.loadFromStorage();
    }

    private loadFromStorage() {
        try {
            // Reset to defaults first
            this.tickets = [];
            this.kpiCache = { deflectionRate: 12.5, avgResolutionTime: 8.4, fcr: 45, activeTickets: 5 };
            this.isModelTrained = false;
            this.lastUploadedFileName = "";

            const data = localStorage.getItem(this.storageKey);
            if (data) {
                const parsed = JSON.parse(data);
                this.tickets = parsed.tickets || [];
                this.kpiCache = parsed.kpiCache || this.kpiCache;
                this.isModelTrained = parsed.isModelTrained || false;
                this.lastUploadedFileName = parsed.lastUploadedFileName || "";
            }
        } catch (e) {
            console.error("Failed to load persistence:", e);
        }
    }

    private saveToStorage() {
        try {
            const state = {
                tickets: this.tickets,
                kpiCache: this.kpiCache,
                isModelTrained: this.isModelTrained,
                lastUploadedFileName: this.lastUploadedFileName
            };
            localStorage.setItem(this.storageKey, JSON.stringify(state));
        } catch (e) {
            console.error("Failed to save persistence:", e);
        }
    }

    // --- Public Getters ---

    async getTrainingStatus() {
        await sleep(200);
        return { isTrained: this.isModelTrained, fileName: this.lastUploadedFileName };
    }

    async getJiraConfig() {
        await sleep(100);
        const data = localStorage.getItem(this.jiraConfigKey);
        return data ? JSON.parse(data) : null;
    }

    async saveJiraConfig(config: { domain: string, email: string, token: string, project?: string, issueType?: string, llmApiKey?: string }) {
        await sleep(500);
        localStorage.setItem(this.jiraConfigKey, JSON.stringify(config));
    }

    async testJiraConnection(): Promise<{ success: boolean, message: string }> {
        const config = await this.getJiraConfig();
        if (!config || !config.domain || !config.token) {
            return { success: false, message: "Configuration missing." };
        }

        try {
            const auth = btoa(`${config.email}:${config.token}`);
            // Use PROXY URL to avoid CORS
            // The vite.config.ts proxy will forward '/jira-proxy' -> 'https://vquiver.atlassian.net'
            const proxyUrl = '/jira-proxy/rest/api/2/myself';

            const response = await fetch(proxyUrl, {
                method: 'GET',
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Accept': 'application/json',
                    'X-Atlassian-Token': 'no-check'
                }
            });

            if (response.ok) {
                const data = await response.json();
                return { success: true, message: `Connected as ${data.displayName}` };
            } else {
                return { success: false, message: `Failed: ${response.status} ${response.statusText}` };
            }
        } catch (e) {
            console.error("Jira Test Error", e);
            return { success: false, message: "Network Error (likely CORS blocked by browser). See Console." };
        }
    }

    async getTickets(): Promise<any[]> {
        await sleep(300);
        return [...this.tickets];
    }

    // --- KB Actions ---

    async analyzeFile(file: File): Promise<FileAnalysis> {
        await sleep(1500);
        const count = file.size > 10000 ? Math.floor(file.size / 50) : 850;
        return {
            rowCount: count,
            dateRange: "Jan 01, 2024 - Dec 10, 2024",
            topCategories: ["Materials (MM)", "Sales (SD)", "Financials (FI)"],
            qualityScore: 94
        };
    }

    async findSimilarTicket(description: string): Promise<Ticket | null> {
        await sleep(600);
        // Simple mock similarity: find any closed ticket or return a mock one
        const similar = this.tickets.find(t =>
            t.status === 'Closed' &&
            t.description.split(' ').some((word: string) => description.includes(word) && word.length > 4)
        );

        if (similar) return similar;

        // Fallback mock if no real history exists yet (for demo purposes)
        if (this.isModelTrained) {
            return {
                id: 'T-HIST-8842',
                description: 'Similar issue with ' + description.substring(0, 20) + '...',
                category: 'General',
                priority: 'Medium',
                status: 'Closed',
                createdAt: new Date('2024-11-15'),
                aiSolution: 'Historical Fix: User needed to clear local SAP cache and restart the GUI.',
                isDeflected: true
            };
        }
        return null; // Return null if no match found and untrained
    }

    private generateHistoricalTickets(): any[] {
        // Simulates data parsed from the uploaded CSV
        const historical = [
            { desc: "Cannot login to SAP GUI", sol: "Reset password in SU01.", cat: "Security" },
            { desc: "PO creation error ME21N", sol: "Check vendor master data.", cat: "MM" },
            { desc: "VPN connection failed", sol: "Restart VPN client and check certificate.", cat: "Technical" },
            { desc: "Printer not found in SP01", sol: "Map local printer in Citrix.", cat: "Technical" },
            { desc: "Sales Order blocked", sol: "Release credit block in VKM3.", cat: "SD" },
            { desc: "Invoice posting error", sol: "Open posting period in OB52.", cat: "FI" },
            { desc: "MIGO movement type error", sol: "Use 101 for GR against PO.", cat: "MM" },
            { desc: "User locked due to attempts", sol: "Unlock user in SU01.", cat: "Security" }
        ];

        return historical.map((h, i) => ({
            id: `HIST-${1000 + i}`,
            description: h.desc,
            category: h.cat,
            priority: 'Medium',
            status: 'Closed',
            createdAt: new Date(Date.now() - 1000000 * (i + 1)), // Past dates
            aiSolution: h.sol,
            isDeflected: true
        }));
    }

    // @ts-ignore
    async processUpload(file: File): Promise<void> {
        await sleep(3000);
        this.isModelTrained = true;
        this.lastUploadedFileName = file.name;

        // Generate and merge historical tickets from the "file"
        const historicalTickets = this.generateHistoricalTickets();
        this.tickets = [...this.tickets, ...historicalTickets];

        // TRANSFORM DATA after training
        this.kpiCache = {
            deflectionRate: 88.2,
            avgResolutionTime: 0.8,
            fcr: 96,
            activeTickets: 2,
        };

        this.saveToStorage();
    }

    async getDashboardData() {
        await sleep(400);

        return {
            kpi: this.kpiCache,
            rootCauses: this.getRootCauseData(),
            heatmap: this.getHeatmapData(),
            keywords: this.getProblemKeywords(),
            trends: this.getTrendData(),
            distribution: this.getDistributionData(),

            // NEW METRICS
            hotspots: this.getHotspotData(),
            frustration: this.getFrustrationData(),
            statusDist: this.getStatusDistribution(),
            resolutionByDept: this.getResolutionByDept(),
            clusters: this.getClusterData(),

            isCustomData: this.isModelTrained
        };
    }

    // --- Chart Data Generators ---

    private getRootCauseData() {
        if (!this.isModelTrained) return [{ name: 'Unknown', value: 100, color: '#94a3b8' }];
        return [
            { name: 'User Error', value: 55, color: '#ef4444' }, // Red
            { name: 'Master Data', value: 25, color: '#f59e0b' }, // Amber
            { name: 'Config', value: 15, color: '#3b82f6' }, // Blue
            { name: 'System', value: 5, color: '#10b981' }, // Green
        ];
    }

    private getHotspotData(): HotspotData[] {
        if (!this.isModelTrained) return [];
        return [
            { name: 'Success Factors', risk: 76 },
            { name: 'Finance', risk: 73 },
            { name: 'MM Material Management', risk: 56 },
            { name: 'Sales & Dist', risk: 42 },
        ];
    }

    private getFrustrationData(): FrustrationData[] {
        if (!this.isModelTrained) return [];
        return Array.from({ length: 8 }, (_, i) => ({
            period: `Period ${i + 1}`,
            value: 0.1 + Math.random() * 0.15 // Low mostly, spikes slightly
        }));
    }

    private getStatusDistribution(): StatusData[] {
        if (!this.isModelTrained) return [];
        return [
            { status: 'Resolved', count: 450, color: '#10b981' },
            { status: 'Assigned', count: 320, color: '#3b82f6' },
            { status: 'Closed', count: 120, color: '#6366f1' },
            { status: 'In Progress', count: 80, color: '#ef4444' },
            { status: 'On Hold', count: 40, color: '#f59e0b' }
        ];
    }

    private getResolutionByDept(): DistributionData[] {
        if (!this.isModelTrained) return [];
        return [
            { name: 'Finance', value: 6.0 },
            { name: 'Analytics', value: 5.9 },
            { name: 'SuccessFactors', value: 5.3 },
            { name: 'CRM', value: 5.3 },
            { name: 'MM', value: 4.8 },
            { name: 'Tech', value: 4.7 },
            { name: 'Mobile', value: 4.5 },
            { name: 'Security', value: 3.5 },
        ];
    }

    private getClusterData(): ClusterNode[] {
        if (!this.isModelTrained) return [];
        return [
            { id: 'root', label: 'All Issues', value: 100, color: '#3b82f6' }, // Center
            { id: '1', label: 'Finance', value: 30, color: '#f97316' },
            { id: '2', label: 'MM', value: 25, color: '#f59e0b' },
            { id: '3', label: 'Technical', value: 20, color: '#f59e0b' },
            { id: '4', label: 'SuccessFactors', value: 45, color: '#f97316' }, // Large
            { id: '5', label: 'Analytics', value: 15, color: '#f59e0b' },
            { id: '6', label: 'REFx', value: 10, color: '#f97316' },
            { id: '7', label: 'Payroll', value: 18, color: '#f59e0b' },
        ];
    }

    private getTrendData(): TrendData[] {
        const data: TrendData[] = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);

            if (!this.isModelTrained) {
                data.push({
                    date: d.toLocaleDateString('en-US', { weekday: 'short' }),
                    tickets: 5 + Math.floor(Math.random() * 2),
                    deflected: 0
                });
            } else {
                data.push({
                    date: d.toLocaleDateString('en-US', { weekday: 'short' }),
                    tickets: Math.floor(Math.random() * 30) + 40,
                    deflected: Math.floor(Math.random() * 25) + 30
                });
            }
        }
        return data;
    }

    private getDistributionData(): DistributionData[] {
        if (!this.isModelTrained) return [{ name: 'General', value: 100 }];
        // Volume by Dept (Blue Chart)
        return [
            { name: 'SuccessFactors', value: 481 },
            { name: 'Finance', value: 458 },
            { name: 'MM', value: 355 },
            { name: 'Analytics', value: 99 },
            { name: 'Technical', value: 75 },
            { name: 'Payroll', value: 49 },
            { name: 'REFx', value: 34 },
        ];
    }

    private getHeatmapData(): HeatmapData[] {
        if (!this.isModelTrained) return [];
        return [
            { category: 'Sales & Distribution', priority: 'Critical', volume: 5 },
            { category: 'Materials Management', priority: 'High', volume: 12 },
            { category: 'Financial Accounting', priority: 'Medium', volume: 8 },
        ];
    }

    private getProblemKeywords() {
        if (!this.isModelTrained) return [{ text: "No Data", value: 100 }];
        return [
            { text: "Locked", value: 95 },
            { text: "Password", value: 80 },
            { text: "Timeout", value: 70 },
            { text: "MIGO", value: 65 },
            { text: "ME21N", value: 60 },
            { text: "Authorization", value: 55 },
            { text: "Printer", value: 40 },
            { text: "VPN", value: 35 },
            { text: "Login", value: 30 },
            { text: "Crash", value: 25 },
        ];
    }

    // ... (Existing ticket methods)
    async createTicket(description: string, userCategory?: Module): Promise<Ticket> {
        await sleep(800);

        let detectedTCode: string | undefined;
        let category: Module = 'General';
        let priority: Priority = 'Medium';
        let aiSolution = "";

        // Check for T-Codes first (RegEx is faster/cheaper)
        const analysis = this.analyzeDescription(description, userCategory);
        detectedTCode = analysis.detectedTCode;
        if (detectedTCode) {
            category = analysis.category;
            priority = analysis.priority;
        }

        // TRY REAL LLM IF CONFIGURED
        const config = await this.getJiraConfig();
        if (config && config.llmApiKey) {
            try {
                const llmResponse = await this.callGemini(description, config.llmApiKey, detectedTCode);
                aiSolution = llmResponse.solution;
                if (llmResponse.category) category = llmResponse.category as Module;
                if (llmResponse.priority) priority = llmResponse.priority as Priority;
            } catch (e) {
                console.error("LLM Call Failed, falling back to mock", e);
                aiSolution = "AI Service Unavailable. fallback analysis: Check system logs.";
            }
        } else {
            // FALLBACK TO MOCK
            aiSolution = detectedTCode
                ? `Detected transaction ${detectedTCode}.\n\nModel Confidence: ${this.isModelTrained ? '99.8%' : 'Low (Untrained)'}\n\nSolution:\n1. Check SU53 for missing authorizations.\n2. Verify master data in the source system.`
                : `Analyze: "${description}".\nSuggestion: Please provide a transaction code for better accuracy.`;
        }

        const newTicket: Ticket = {
            id: `T-${Date.now()}`,
            description,
            category,
            priority,
            status: 'Open',
            createdAt: new Date(),
            detectedTCode,
            aiSolution,
            isDeflected: false,
        };

        this.tickets.unshift(newTicket);
        this.saveToStorage();
        return newTicket;
    }

    async createJiraTicket(ticketId: string): Promise<string> {
        // 1. Check for Jira Config
        const config = await this.getJiraConfig();

        if (config && config.domain && config.token) {
            try {
                // REAL API CALL
                const ticket = this.tickets.find(t => t.id === ticketId);
                const description = ticket ? ticket.description : "Issue description unavailable";
                const summary = description.length > 50 ? description.substring(0, 50) + "..." : description;

                // Prepare content with AI/Prediction metadata
                let extendedDescription = description;
                if (ticket) {
                    extendedDescription = `*AI Prediction Summary*\n` +
                        `---------------------\n` +
                        `*Module:* ${ticket.category}\n` +
                        `*Priority:* ${ticket.priority}\n` +
                        `*T-Code:* ${ticket.detectedTCode || 'N/A'}\n\n` +
                        `*User Description:*\n${description}\n\n` +
                        `(Created via PredictiveOps Portal)`;
                }

                // NOTE: This will likely fail with CORS in a browser if not proxying, 
                // but this is the correct implementation for a backend or proxy.
                // We'll proceed optimistically.
                const auth = btoa(`${config.email}:${config.token}`);

                // Use PROXY URL
                const proxyUrl = '/jira-proxy/rest/api/2/issue';

                const response = await fetch(proxyUrl, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Basic ${auth}`,
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'X-Atlassian-Token': 'no-check'
                    },
                    body: JSON.stringify({
                        fields: {
                            project: {
                                key: config.project || "SUP" // Use configured key or default
                            },
                            summary: summary,
                            description: extendedDescription,
                            issuetype: {
                                name: config.issueType || "Task"
                            }
                        }
                    })
                });

                if (response.ok) {
                    const data = await response.json();
                    const jiraId = data.key;

                    // Success! Update internal
                    if (ticket) {
                        ticket.jiraTicketId = jiraId;
                        ticket.status = 'In Progress';
                        this.saveToStorage();
                    }
                    return jiraId;
                } else {
                    const errorText = await response.text();
                    console.warn("Jira API Call Failed", response.status, errorText);
                    throw new Error(`Jira API Error: ${response.status} - ${errorText}`);
                }
            } catch (e) {
                console.error("Jira Integration Error:", e);
                throw e; // Propagate error so UI shows it
            }
        }

        // SIMULATION FALLBACK (Only if NO config is present)
        await sleep(1200);
        // Simulate external API call to Jira (e.g. POST /rest/api/2/issue)
        const jiraId = `JIRA-${Math.floor(Math.random() * 10000)}`;

        // Update the internal ticket reference
        const ticket = this.tickets.find(t => t.id === ticketId);
        if (ticket) {
            ticket.jiraTicketId = jiraId;
            ticket.status = 'In Progress'; // Escalated
            this.saveToStorage();
        }

        return jiraId;
    }

    async markDeflected(ticketId: string): Promise<void> {
        await sleep(300);
        const ticket = this.tickets.find(t => t.id === ticketId);
        if (ticket) {
            ticket.isDeflected = true;
            ticket.status = 'Closed';
            this.saveToStorage();
        }
    }

    async resetAllData(): Promise<void> {
        localStorage.removeItem(this.storageKey);
        this.tickets = [];
        this.isModelTrained = false;
        this.lastUploadedFileName = "";
        this.kpiCache = {
            deflectionRate: 12.5,
            avgResolutionTime: 8.4,
            fcr: 45,
            activeTickets: 5,
        };
    }

    private analyzeDescription(description: string, userCategory?: Module): { detectedTCode?: string, category: Module, priority: Priority } {
        let detectedTCode: string | undefined;
        let category: Module = userCategory || 'General';
        let priority: Priority = 'Medium';

        const keys = Object.keys(SAP_TCODES);
        for (const k of keys) {
            if (new RegExp(`\\b${k}\\b`, 'i').test(description)) {
                detectedTCode = k;
                category = SAP_TCODES[k].module;
                break;
            }
        }
        return { detectedTCode, category, priority };
    }

    private async callGemini(description: string, apiKey: string, tcode?: string): Promise<{ solution: string, category?: string, priority?: string }> {
        // Simple Gemini 1.5 Flash Call via REST
        try {
            const prompt = `You are an expert SAP Consultant Level 3 support agent. 
            User Issue: "${description}"
            ${tcode ? `Detected Transaction Code: ${tcode}` : ''}
            
            Provide a technical solution in clear steps. 
            Also predict the SAP Module (e.g., MM, SD, FI, CO, HR) and Priority (Low, Medium, High, Critical).
            Format: json
            {
              "solution": "step by step fix...",
              "module": "MM",
              "priority": "High"
            }`;

            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }]
                })
            });

            if (!response.ok) throw new Error("Gemini API Error: " + response.statusText);

            const data = await response.json();
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";

            // Extract JSON from markdown code block if present
            const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/{[\s\S]*}/);
            const jsonStr = jsonMatch ? jsonMatch[1] || jsonMatch[0] : text;

            const result = JSON.parse(jsonStr);
            return {
                solution: result.solution || text,
                category: result.module,
                priority: result.priority
            };

        } catch (e) {
            console.error("Gemini Parse Error", e);
            // Return text only fallback
            return { solution: "Could not generate structured solution. Please check system logs." };
        }
    }
}

export const api = new MockBackendService();
