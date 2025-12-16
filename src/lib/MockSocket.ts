type EventType = 'NEW_TICKET' | 'KPI_UPDATE' | 'SYSTEM_ALERT';
type Listener = (data: any) => void;

class MockSocketService {
    private listeners: Record<EventType, Listener[]> = {
        'NEW_TICKET': [],
        'KPI_UPDATE': [],
        'SYSTEM_ALERT': [],
    };
    private intervalId: any;

    constructor() {
        this.startSimulation();
    }

    // Subscribe to events
    on(event: EventType, callback: Listener) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
        return () => this.off(event, callback); // Return unsubscribe function
    }

    off(event: EventType, callback: Listener) {
        if (!this.listeners[event]) return;
        this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }

    // Simulation Logic
    private startSimulation() {
        // Simulate incoming critical tickets every 30-60 seconds (scaled down for demo)
        // Actually for demo purposes, let's make it a bit more frequent but controllable.

        this.intervalId = setInterval(() => {
            const random = Math.random();

            if (random > 0.7) {
                this.emit('KPI_UPDATE', {
                    deflectionRate: 30 + Math.random() * 10,
                    activeTickets: Math.floor(Math.random() * 20) + 10
                });
            }

            if (random > 0.9) {
                this.emit('NEW_TICKET', {
                    id: `T-${Date.now()}`,
                    description: 'System Alert: High latency detected in ML server.',
                    priority: 'Critical',
                    category: 'General',
                    status: 'Open',
                    timestamp: new Date()
                });
            }
        }, 15000); // Check every 15 seconds
    }

    private emit(event: EventType, data: any) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(cb => cb(data));
        }
    }

    stop() {
        clearInterval(this.intervalId);
    }
}

export const mockSocket = new MockSocketService();
