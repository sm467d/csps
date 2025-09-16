import { ResearchStatus, ResearchCategory } from '../models/gamestate/index.js';
export class ResearchProcessor {
    stateManager;
    constructor(stateManager) {
        this.stateManager = stateManager;
    }
    // Process research progress for one tick
    processResearch(currentTick, options) {
        const state = this.stateManager.getState();
        const { nodes, activeProjects, budget } = state.research;
        // Calculate research speed based on budget and options
        const speedMultiplier = options.weights.researchSpeed;
        const budgetEfficiency = this.calculateBudgetEfficiency(budget);
        // Update each active research project
        for (const projectId of activeProjects) {
            const node = nodes.find(n => n.id === projectId);
            if (!node || node.status !== ResearchStatus.IN_PROGRESS)
                continue;
            // Calculate progress rate (% per tick)
            const baseProgressRate = 100 / (node.duration * 30); // Assuming 30 ticks per month
            const actualProgressRate = baseProgressRate * speedMultiplier * budgetEfficiency;
            // Update progress
            const newProgress = Math.min(100, node.progress + actualProgressRate);
            this.stateManager.updateResearchProgress(projectId, newProgress);
            // If completed, apply effects
            if (newProgress >= 100) {
                this.applyResearchEffects(node);
                this.unlockDependentResearch(node);
            }
        }
        // Deduct research costs from cash
        const monthlyCost = budget;
        if (currentTick % 30 === 0) { // Once per month
            this.stateManager.updateCompanyCash(-monthlyCost);
        }
    }
    calculateBudgetEfficiency(budget) {
        // Diminishing returns on research spending
        // Optimal around $100k-500k per month
        if (budget < 50000)
            return 0.5;
        if (budget < 100000)
            return 0.75;
        if (budget < 500000)
            return 1.0;
        if (budget < 1000000)
            return 1.1;
        return 1.15; // Max 15% bonus for huge budgets
    }
    applyResearchEffects(node) {
        const state = this.stateManager.getState();
        // Apply to existing datacenters if retroactive
        if (node.retroactive) {
            for (const dc of state.datacenters) {
                if (node.effects.pueImprovement) {
                    dc.pue *= (1 - node.effects.pueImprovement / 100);
                }
                if (node.effects.slaImprovement) {
                    dc.slaScore = Math.min(99.99, dc.slaScore + node.effects.slaImprovement);
                }
                if (node.effects.opexReduction) {
                    dc.monthlyCost *= (1 - node.effects.opexReduction / 100);
                }
            }
        }
        // Store research completion for future builds
        // This would be checked when building new datacenters
        console.log(`Research completed: ${node.name}`);
        console.log(`Effects applied:`, node.effects);
    }
    unlockDependentResearch(completedNode) {
        const state = this.stateManager.getState();
        // Find and unlock nodes that depend on this one
        for (const node of state.research.nodes) {
            if (node.status === ResearchStatus.LOCKED &&
                node.prerequisites.includes(completedNode.id)) {
                // Check if all prerequisites are met
                const allPrereqsMet = node.prerequisites.every(prereqId => {
                    const prereq = state.research.nodes.find(n => n.id === prereqId);
                    return prereq?.status === ResearchStatus.COMPLETED;
                });
                if (allPrereqsMet) {
                    node.status = ResearchStatus.AVAILABLE;
                    console.log(`Research unlocked: ${node.name}`);
                }
            }
        }
    }
    // Initialize research tree with starting nodes
    initializeResearchTree() {
        const nodes = [
            // === HARDWARE UPGRADES ===
            {
                id: 'hw-cooling-1',
                name: 'Improved Air Cooling',
                category: ResearchCategory.HARDWARE_UPGRADES,
                status: ResearchStatus.AVAILABLE,
                cost: 100000,
                duration: 3, // 3 months
                progress: 0,
                prerequisites: [],
                effects: {
                    pueImprovement: 5, // 5% PUE improvement
                    opexReduction: 3
                },
                retroactive: true,
                futureOnly: false
            },
            {
                id: 'hw-cooling-2',
                name: 'Liquid Cooling Systems',
                category: ResearchCategory.HARDWARE_UPGRADES,
                status: ResearchStatus.LOCKED,
                cost: 250000,
                duration: 6,
                progress: 0,
                prerequisites: ['hw-cooling-1'],
                effects: {
                    pueImprovement: 10,
                    densityImprovement: 20,
                    opexReduction: 5
                },
                retroactive: false,
                futureOnly: true
            },
            {
                id: 'hw-efficiency-1',
                name: 'Power Management Optimization',
                category: ResearchCategory.HARDWARE_UPGRADES,
                status: ResearchStatus.AVAILABLE,
                cost: 75000,
                duration: 2,
                progress: 0,
                prerequisites: [],
                effects: {
                    pueImprovement: 3,
                    opexReduction: 5
                },
                retroactive: true,
                futureOnly: false
            },
            // === DC DESIGN ===
            {
                id: 'dc-automation-1',
                name: 'Basic Automation',
                category: ResearchCategory.DC_DESIGN,
                status: ResearchStatus.AVAILABLE,
                cost: 150000,
                duration: 4,
                progress: 0,
                prerequisites: [],
                effects: {
                    opexReduction: 10
                },
                retroactive: true,
                futureOnly: false
            },
            {
                id: 'dc-automation-2',
                name: 'AI-Driven Operations',
                category: ResearchCategory.DC_DESIGN,
                status: ResearchStatus.LOCKED,
                cost: 500000,
                duration: 8,
                progress: 0,
                prerequisites: ['dc-automation-1'],
                effects: {
                    opexReduction: 20,
                    slaImprovement: 2
                },
                retroactive: false,
                futureOnly: true
            },
            {
                id: 'dc-density-1',
                name: 'High-Density Racks',
                category: ResearchCategory.DC_DESIGN,
                status: ResearchStatus.AVAILABLE,
                cost: 200000,
                duration: 5,
                progress: 0,
                prerequisites: [],
                effects: {
                    densityImprovement: 15,
                    buildCostReduction: 5
                },
                retroactive: false,
                futureOnly: true
            },
            // === FUTURE HARDWARE ===
            {
                id: 'fh-cpu-gen2',
                name: 'Next-Gen CPUs',
                category: ResearchCategory.FUTURE_HARDWARE,
                status: ResearchStatus.AVAILABLE,
                cost: 300000,
                duration: 6,
                progress: 0,
                prerequisites: [],
                effects: {
                    unlocksHardwareGen: 2
                },
                retroactive: false,
                futureOnly: true
            },
            {
                id: 'fh-gpu-gen2',
                name: 'AI-Optimized GPUs',
                category: ResearchCategory.FUTURE_HARDWARE,
                status: ResearchStatus.AVAILABLE,
                cost: 400000,
                duration: 7,
                progress: 0,
                prerequisites: [],
                effects: {
                    unlocksHardwareGen: 2
                },
                retroactive: false,
                futureOnly: true
            },
            {
                id: 'fh-quantum-1',
                name: 'Quantum Computing Research',
                category: ResearchCategory.FUTURE_HARDWARE,
                status: ResearchStatus.LOCKED,
                cost: 1000000,
                duration: 12,
                progress: 0,
                prerequisites: ['fh-cpu-gen2', 'fh-gpu-gen2'],
                effects: {
                    unlocksHardwareGen: 3
                },
                retroactive: false,
                futureOnly: true
            }
        ];
        return nodes;
    }
    // Get research completion bonuses for new builds
    getResearchBonuses() {
        const state = this.stateManager.getState();
        const bonuses = {
            pueReduction: 0,
            slaBonus: 0,
            buildCostReduction: 0,
            opexReduction: 0,
            densityBonus: 0,
            availableHardwareGens: [1] // Start with gen 1
        };
        // Aggregate bonuses from completed research
        for (const node of state.research.nodes) {
            if (node.status !== ResearchStatus.COMPLETED)
                continue;
            if (node.effects.pueImprovement) {
                bonuses.pueReduction += node.effects.pueImprovement;
            }
            if (node.effects.slaImprovement) {
                bonuses.slaBonus += node.effects.slaImprovement;
            }
            if (node.effects.buildCostReduction) {
                bonuses.buildCostReduction += node.effects.buildCostReduction;
            }
            if (node.effects.opexReduction) {
                bonuses.opexReduction += node.effects.opexReduction;
            }
            if (node.effects.densityImprovement) {
                bonuses.densityBonus += node.effects.densityImprovement;
            }
            if (node.effects.unlocksHardwareGen) {
                bonuses.availableHardwareGens.push(node.effects.unlocksHardwareGen);
            }
        }
        return bonuses;
    }
}
//# sourceMappingURL=ResearchProcessor.js.map