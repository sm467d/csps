import { GameEvent } from './EventSystem.js';
import { GameState } from '../models/gamestate/index.js';
import { CoreInitialization } from '../models/initialization.js';
import { Action } from '../models/actions/index.js';
export interface SimulationStatus {
    isRunning: boolean;
    isPaused: boolean;
    currentTick: number;
    gameTime: {
        months: number;
        years: number;
    };
    lastTickTime: number;
    tickDuration: number;
}
export interface TickResult {
    tick: number;
    gameTime: {
        months: number;
        years: number;
    };
    financials: any;
    events: GameEvent[];
    warnings: string[];
    gameOver: boolean;
    gameOverReason?: string;
}
export declare class SimulationEngine {
    private initialization;
    private stateManager;
    private actionProcessor;
    private revenueCalculator;
    private marketSimulator;
    private researchProcessor;
    private eventSystem;
    private status;
    private tickInterval?;
    private tickCallbacks;
    constructor(initialization: CoreInitialization);
    private createInitialState;
    private getWinConditions;
    singleTick(): void;
    start(): void;
    pause(): void;
    resume(): void;
    stop(): void;
    private tick;
    private updateCompanyFinancials;
    private calculateGlobalMarketShare;
    private checkGameOver;
    private generateWarnings;
    private logMonthlySummary;
    queueAction(action: Action): {
        success: boolean;
        error?: string;
    };
    getState(): GameState;
    getStatus(): SimulationStatus;
    getFinancials(): any;
    getRecentEvents(count?: number): GameEvent[];
    onTick(callback: (result: TickResult) => void): void;
    setTickSpeed(milliseconds: number): void;
    saveGame(): any;
    loadGame(saveData: any): boolean;
}
//# sourceMappingURL=SimulationEngine.d.ts.map