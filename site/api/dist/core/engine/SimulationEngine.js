import { StateManager } from './StateManager.js';
import { ActionProcessor } from './ActionProcessor.js';
import { RevenueCalculator } from './RevenueCalculator.js';
import { MarketSimulator } from './MarketSimulator.js';
import { ResearchProcessor } from './ResearchProcessor.js';
import { EventSystem } from './EventSystem.js';
import { v4 as uuidv4 } from 'uuid';
export class SimulationEngine {
    initialization;
    stateManager;
    actionProcessor;
    revenueCalculator;
    marketSimulator;
    researchProcessor;
    eventSystem;
    status;
    tickInterval;
    tickCallbacks = [];
    constructor(initialization) {
        this.initialization = initialization;
        // Create subsystems first (before creating initial state)
        // Temporary state manager with empty state
        this.stateManager = new StateManager({});
        this.actionProcessor = new ActionProcessor(this.stateManager);
        this.revenueCalculator = new RevenueCalculator();
        this.marketSimulator = new MarketSimulator(this.stateManager);
        this.researchProcessor = new ResearchProcessor(this.stateManager);
        this.eventSystem = new EventSystem(this.stateManager);
        // Now create initial state with initialized subsystems
        const initialState = this.createInitialState(initialization);
        // Set the actual initial state
        this.stateManager.setState(initialState);
        // Initialize status
        this.status = {
            isRunning: false,
            isPaused: false,
            currentTick: 0,
            gameTime: { months: 0, years: 0 },
            lastTickTime: Date.now(),
            tickDuration: initialization.options.tickSpeed
        };
    }
    // === INITIALIZATION ===
    createInitialState(init) {
        const player = {
            id: uuidv4(),
            name: 'Player Company',
            cash: init.startingBudget,
            budgetAllocation: {
                capex: 40, // Default allocation
                opex: 40,
                rnd: 20
            },
            monthlyRevenue: 0,
            monthlyOpex: 0,
            annualRevenue: 0,
            profitMargin: 0,
            globalMarketShare: 0,
            reputation: 95,
            carbonFootprint: 0
        };
        // Initialize markets
        const enabledRegions = init.enabledRegions
            .filter(r => r.enabled)
            .map(r => r.region);
        const regionalMarkets = this.marketSimulator.initializeMarkets(enabledRegions);
        // Initialize research tree
        const researchNodes = this.researchProcessor.initializeResearchTree();
        // Create initial state
        const state = {
            currentTick: 0,
            gameTime: { months: 0, years: 0 },
            player,
            datacenters: [],
            research: {
                nodes: researchNodes,
                activeProjects: [],
                budget: 0
            },
            globalMarket: {
                totalDemand: { vcpu: 0, gpu: 0, storage: 0 },
                totalSupply: { vcpu: 0, gpu: 0, storage: 0 },
                demandGrowthRate: 0.03,
                volatility: 0.5,
                activeEvents: [],
                trendIndicators: {
                    aiDemandBoom: false,
                    supplyConstraints: false,
                    carbonRegulationIncrease: false
                }
            },
            regionalMarkets,
            competitors: [], // No competitors in MVP
            pendingActions: [],
            constructionQueue: [],
            isPaused: false,
            winConditions: this.getWinConditions(init.timelineType)
        };
        return state;
    }
    getWinConditions(timelineType) {
        switch (timelineType) {
            case 'tycoon':
                return {
                    targetRevenue: 100000000, // $100M annual revenue
                    targetMarketShare: 30
                };
            case 'efficiency_challenge':
                return {
                    targetEfficiency: 1.2 // PUE < 1.2
                };
            case 'ai_boom':
                return {
                    targetRevenue: 50000000,
                    targetMarketShare: 20
                };
            default: // sandbox
                return undefined;
        }
    }
    // === MAIN GAME LOOP ===
    // Single tick for testing
    singleTick() {
        if (!this.status.isRunning) {
            this.status.isRunning = true;
            this.status.isPaused = false;
        }
        this.tick();
    }
    start() {
        if (this.status.isRunning)
            return;
        this.status.isRunning = true;
        this.status.isPaused = false;
        // Start tick loop
        this.tickInterval = setInterval(() => {
            if (!this.status.isPaused) {
                this.tick();
            }
        }, this.status.tickDuration);
        console.log('🎮 Simulation started');
    }
    pause() {
        this.status.isPaused = true;
        console.log('⏸️ Simulation paused');
    }
    resume() {
        this.status.isPaused = false;
        console.log('▶️ Simulation resumed');
    }
    stop() {
        if (this.tickInterval) {
            clearInterval(this.tickInterval);
            this.tickInterval = undefined;
        }
        this.status.isRunning = false;
        console.log('⏹️ Simulation stopped');
    }
    tick() {
        // Update tick count first
        this.status.currentTick++;
        this.stateManager.advanceTime();
        const state = this.stateManager.getState();
        try {
            // 1. Process pending actions
            this.actionProcessor.processActions(state.currentTick);
            // 2. Simulate market changes
            this.marketSimulator.simulateMarket(state.currentTick, this.initialization.options);
            // 3. Process research progress
            this.researchProcessor.processResearch(state.currentTick, this.initialization.options);
            // 4. Calculate revenue and costs (get fresh state after updates)
            const financials = this.revenueCalculator.calculateFinancials(this.stateManager.getState());
            // 5. Update company financials
            this.updateCompanyFinancials(financials);
            // 6. Check for events
            const events = this.eventSystem.checkEvents(state.currentTick);
            // Create the tick result with all data
            const tickResult = {
                tick: state.currentTick,
                gameTime: state.gameTime,
                financials: financials,
                events: events,
                warnings: [],
                gameOver: false
            };
            // 7. Check win/lose conditions
            tickResult.gameOver = this.checkGameOver(tickResult);
            // 8. Generate warnings
            tickResult.warnings = this.generateWarnings(this.stateManager.getState());
            // Update status with current game time (already advanced at beginning of tick)
            this.status.gameTime = this.stateManager.getState().gameTime;
            // 10. Call tick callbacks
            this.tickCallbacks.forEach(callback => callback(tickResult));
            // Log tick summary
            if (state.currentTick % 30 === 0) { // Every month
                this.logMonthlySummary(tickResult);
            }
        }
        catch (error) {
            console.error('Error in simulation tick:', error);
            // Create a minimal tick result on error
            const errorResult = {
                tick: state.currentTick,
                gameTime: state.gameTime,
                financials: this.revenueCalculator.calculateFinancials(state),
                events: [],
                warnings: [`Simulation error: ${error}`],
                gameOver: false
            };
            this.tickCallbacks.forEach(callback => callback(errorResult));
        }
    }
    updateCompanyFinancials(financials) {
        const state = this.stateManager.getState();
        // Update cash only once per month (every 30 ticks)
        if (state.currentTick % 30 === 0 && state.currentTick > 0) {
            this.stateManager.updateCompanyCash(financials.cashFlow);
        }
        // Update company metrics
        this.stateManager.updateCompanyMetrics({
            monthlyRevenue: financials.totalRevenue,
            monthlyOpex: financials.totalOpex,
            annualRevenue: financials.totalRevenue * 12, // Simplified
            profitMargin: financials.totalRevenue > 0
                ? (financials.netProfit / financials.totalRevenue) * 100
                : 0,
            globalMarketShare: this.calculateGlobalMarketShare()
        });
    }
    calculateGlobalMarketShare() {
        const state = this.stateManager.getState();
        let totalMarketRevenue = 0;
        let playerRevenue = 0;
        for (const market of state.regionalMarkets) {
            // Estimate total market size
            const marketSize = market.demand.vcpu * 10 + // Assuming $10/vCPU average
                market.demand.gpu * 100 + // $100/GPU average
                market.demand.storage * 1; // $1/TB average
            totalMarketRevenue += marketSize;
            playerRevenue += market.playerRevenue || 0;
        }
        return totalMarketRevenue > 0 ? (playerRevenue / totalMarketRevenue) * 100 : 0;
    }
    checkGameOver(result) {
        const state = this.stateManager.getState();
        // Check bankruptcy - more sensitive check
        if (state.player.cash < 0) {
            // Check if player has been negative for too long or is too deep in debt
            const debtThreshold = this.initialization.startingBudget ? this.initialization.startingBudget * 0.5 : 1000000;
            const runway = this.revenueCalculator.calculateRunway(state);
            if (Math.abs(state.player.cash) > debtThreshold || runway === 0) {
                result.gameOverReason = 'Bankruptcy';
                console.log('GAME OVER: Bankruptcy');
                return true;
            }
        }
        // Check win conditions
        if (state.winConditions) {
            if (state.winConditions.targetRevenue &&
                state.player.annualRevenue >= state.winConditions.targetRevenue) {
                result.gameOverReason = 'Victory: Revenue Target Achieved!';
                return true;
            }
            if (state.winConditions.targetMarketShare &&
                state.player.globalMarketShare >= state.winConditions.targetMarketShare) {
                result.gameOverReason = 'Victory: Market Dominance!';
                return true;
            }
        }
        return false;
    }
    generateWarnings(state) {
        const warnings = [];
        // Financial warnings
        if (state.player.cash < 2000000) {
            warnings.push('Low cash reserves');
        }
        const runway = this.revenueCalculator.calculateRunway(state);
        if (runway < 6 && runway !== Infinity) {
            warnings.push(`Only ${runway} months of runway remaining`);
        }
        // Capacity warnings
        for (const dc of state.datacenters) {
            if (dc.utilizationPercent > 80) {
                warnings.push(`${dc.name} approaching capacity`);
            }
        }
        // Market warnings
        const demandSatisfaction = this.revenueCalculator.calculateDemandSatisfaction(state);
        if (demandSatisfaction < 50) {
            warnings.push('Missing significant market demand');
        }
        return warnings;
    }
    logMonthlySummary(result) {
        console.log('=== Monthly Summary ===');
        console.log(`Month ${result.gameTime.years * 12 + result.gameTime.months}`);
        console.log(`Revenue: $${result.financials.totalRevenue.toLocaleString()}`);
        console.log(`OpEx: $${result.financials.totalOpex.toLocaleString()}`);
        console.log(`Profit: $${result.financials.netProfit.toLocaleString()}`);
        console.log(`Cash: $${this.stateManager.getState().player.cash.toLocaleString()}`);
        console.log(`Events: ${result.events.length}`);
        console.log('=====================');
    }
    // === PUBLIC API ===
    queueAction(action) {
        try {
            action.id = action.id || uuidv4();
            action.queuedAt = this.status.currentTick;
            action.status = action.status || 'queued';
            action.progress = 0;
            // Use ActionProcessor to validate and queue
            return this.actionProcessor.queueAction(action);
        }
        catch (error) {
            console.error('Failed to queue action:', error);
            return { success: false, error: String(error) };
        }
    }
    getState() {
        return this.stateManager.getState();
    }
    getStatus() {
        return { ...this.status };
    }
    getFinancials() {
        return this.revenueCalculator.calculateFinancials(this.stateManager.getState());
    }
    getRecentEvents(count = 10) {
        return this.eventSystem.getRecentEvents(count);
    }
    onTick(callback) {
        this.tickCallbacks.push(callback);
    }
    setTickSpeed(milliseconds) {
        this.status.tickDuration = milliseconds;
        // Restart interval if running
        if (this.status.isRunning && this.tickInterval) {
            this.stop();
            this.start();
        }
    }
    // === SAVE/LOAD FUNCTIONALITY ===
    saveGame() {
        return {
            gameState: this.stateManager.getState(),
            metadata: {
                version: '1.0.0',
                timestamp: Date.now(),
                tick: this.status.currentTick,
                gameTime: this.status.gameTime
            }
        };
    }
    loadGame(saveData) {
        try {
            if (!saveData || !saveData.gameState) {
                return false;
            }
            this.stateManager.setState(saveData.gameState);
            if (saveData.metadata) {
                this.status.currentTick = saveData.metadata.tick || 0;
                this.status.gameTime = saveData.metadata.gameTime || { months: 0, years: 0 };
            }
            return true;
        }
        catch (error) {
            console.error('Failed to load game:', error);
            return false;
        }
    }
}
//# sourceMappingURL=SimulationEngine.js.map