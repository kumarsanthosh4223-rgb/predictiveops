export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';
export type TicketStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';
export type Module = 'Sales & Distribution' | 'Materials Management' | 'Financial Accounting' | 'Human Capital' | 'General' | 'Production Planning';

export interface TCodeDefinition {
    code: string;
    module: Module;
    priority: Priority; // Default priority if this T-Code is detected
    description: string;
}

export interface Ticket {
    id: string;
    description: string;
    category: Module; // Aligned with Module
    priority: Priority;
    status: TicketStatus;
    createdAt: Date;
    detectedTCode?: string;
    aiSolution?: string;
    isDeflected: boolean;
    rootCause?: string; // For analytics
    jiraTicketId?: string; // External Reference
}

export interface KPI {
    deflectionRate: number;
    avgResolutionTime: number; // in hours
    fcr: number; // First Contact Resolution %
    activeTickets: number;
}

export interface RootCauseMetric {
    name: string;
    value: number; // Count/Weight
    color: string;
}

export interface HeatmapData {
    priority: Priority;
    category: Module;
    volume: number;
}
