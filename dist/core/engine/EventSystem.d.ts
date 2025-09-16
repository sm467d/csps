import { StateManager } from './StateManager.js';
export interface GameEvent {
    id: string;
    type: 'info' | 'warning' | 'critical' | 'opportunity';
    title: string;
    description: string;
    timestamp: number;
    effects?: () => void;
    choices?: EventChoice[];
}
export interface EventChoice {
    label: string;
    cost?: number;
    execute: () => void;
}
export declare class EventSystem {
    private stateManager;
    private eventHistory;
    private eventTemplates;
    constructor(stateManager: StateManager);
    checkEvents(currentTick: number): GameEvent[];
    private createEvent;
    private initializeEventTemplates;
    getRecentEvents(count?: number): GameEvent[];
    pruneEventHistory(keepCount?: number): void;
    handleEventChoice(eventId: string, choiceIndex: number): void;
}
//# sourceMappingURL=EventSystem.d.ts.map