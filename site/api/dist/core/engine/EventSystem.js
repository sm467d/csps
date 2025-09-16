export class EventSystem {
    stateManager;
    eventHistory = [];
    eventTemplates = [];
    constructor(stateManager) {
        this.stateManager = stateManager;
        this.initializeEventTemplates();
    }
    // Check and trigger events based on game state
    checkEvents(currentTick) {
        const state = this.stateManager.getState();
        const triggeredEvents = [];
        // Check financial events
        if (state.player.cash < 1000000) {
            triggeredEvents.push(this.createEvent('low-cash', currentTick));
        }
        if (state.player.cash < 0) {
            triggeredEvents.push(this.createEvent('bankruptcy', currentTick));
        }
        // Check operational events
        for (const dc of state.datacenters) {
            if (dc.utilizationPercent > 90) {
                triggeredEvents.push(this.createEvent('dc-capacity-warning', currentTick, dc.name));
            }
            if (dc.pue > 2.0) {
                triggeredEvents.push(this.createEvent('inefficient-cooling', currentTick, dc.name));
            }
            // Random incidents
            if (Math.random() < 0.01) { // 1% chance per tick
                triggeredEvents.push(this.createEvent('dc-incident', currentTick, dc.name));
                dc.incidents++;
                dc.slaScore = Math.max(90, dc.slaScore - 1);
            }
        }
        // Check market events
        for (const market of state.regionalMarkets) {
            if (market.playerMarketShare > 50) {
                triggeredEvents.push(this.createEvent('market-dominance', currentTick, market.region));
            }
            if (market.demand.gpu > market.supply.gpu * 2) {
                triggeredEvents.push(this.createEvent('gpu-shortage', currentTick, market.region));
            }
        }
        // Research milestones
        const completedResearch = state.research.nodes.filter(n => n.status === 'completed').length;
        if (completedResearch === 1) {
            triggeredEvents.push(this.createEvent('first-research', currentTick));
        }
        if (completedResearch === 5) {
            triggeredEvents.push(this.createEvent('research-milestone', currentTick));
        }
        // Random opportunities
        if (Math.random() < 0.005) { // 0.5% chance
            const opportunities = ['acquisition-offer', 'partnership-opportunity', 'government-contract'];
            const opportunity = opportunities[Math.floor(Math.random() * opportunities.length)];
            triggeredEvents.push(this.createEvent(opportunity, currentTick));
        }
        // Add to history
        this.eventHistory.push(...triggeredEvents);
        return triggeredEvents;
    }
    createEvent(templateId, tick, context) {
        const templates = {
            'low-cash': {
                id: `event-${tick}-low-cash`,
                type: 'warning',
                title: 'Low Cash Reserves',
                description: 'Cash reserves are running low. Consider reducing expenses or taking a loan.',
                timestamp: tick
            },
            'bankruptcy': {
                id: `event-${tick}-bankruptcy`,
                type: 'critical',
                title: 'Bankruptcy Warning',
                description: 'Company is out of cash! Take immediate action to avoid game over.',
                timestamp: tick,
                effects: () => {
                    // Game over logic would go here
                    console.log('GAME OVER: Bankruptcy');
                }
            },
            'dc-capacity-warning': {
                id: `event-${tick}-capacity`,
                type: 'warning',
                title: 'Datacenter Near Capacity',
                description: `${context} is running at over 90% capacity. Consider expanding or building new infrastructure.`,
                timestamp: tick
            },
            'inefficient-cooling': {
                id: `event-${tick}-cooling`,
                type: 'warning',
                title: 'Inefficient Cooling',
                description: `${context} has poor PUE. Research better cooling solutions to reduce costs.`,
                timestamp: tick
            },
            'dc-incident': {
                id: `event-${tick}-incident`,
                type: 'critical',
                title: 'Datacenter Incident',
                description: `${context} experienced an outage. SLA score reduced.`,
                timestamp: tick,
                effects: () => {
                    this.stateManager.updateCompanyCash(-50000); // Incident cost
                }
            },
            'market-dominance': {
                id: `event-${tick}-dominance`,
                type: 'info',
                title: 'Market Leader',
                description: `You've achieved market dominance in ${context}! Competitors may respond aggressively.`,
                timestamp: tick
            },
            'gpu-shortage': {
                id: `event-${tick}-gpu-shortage`,
                type: 'opportunity',
                title: 'GPU Demand Surge',
                description: `GPU demand is exceeding supply in ${context}. Premium pricing opportunity!`,
                timestamp: tick
            },
            'first-research': {
                id: `event-${tick}-first-research`,
                type: 'info',
                title: 'Research Completed',
                description: 'Your first research project is complete! The benefits are now active.',
                timestamp: tick
            },
            'research-milestone': {
                id: `event-${tick}-research-5`,
                type: 'info',
                title: 'Research Milestone',
                description: 'You\'ve completed 5 research projects! Your infrastructure is significantly improved.',
                timestamp: tick
            },
            'acquisition-offer': {
                id: `event-${tick}-acquisition`,
                type: 'opportunity',
                title: 'Acquisition Opportunity',
                description: 'A smaller competitor is looking to sell. Would you like to acquire their assets?',
                timestamp: tick,
                choices: [
                    {
                        label: 'Acquire for $5M',
                        cost: 5000000,
                        execute: () => {
                            // Add a new datacenter to a random region
                            console.log('Acquired competitor assets');
                            this.stateManager.updateCompanyCash(-5000000);
                        }
                    },
                    {
                        label: 'Decline',
                        execute: () => {
                            console.log('Declined acquisition');
                        }
                    }
                ]
            },
            'partnership-opportunity': {
                id: `event-${tick}-partnership`,
                type: 'opportunity',
                title: 'Partnership Opportunity',
                description: 'A major enterprise wants a dedicated partnership. Guaranteed revenue but capacity commitment.',
                timestamp: tick,
                choices: [
                    {
                        label: 'Accept Partnership',
                        execute: () => {
                            // Lock in some capacity but guaranteed revenue
                            const monthlyRevenue = 500000;
                            console.log(`Partnership accepted: +$${monthlyRevenue}/month guaranteed`);
                        }
                    },
                    {
                        label: 'Decline',
                        execute: () => {
                            console.log('Partnership declined');
                        }
                    }
                ]
            },
            'government-contract': {
                id: `event-${tick}-gov-contract`,
                type: 'opportunity',
                title: 'Government Contract',
                description: 'Government RFP for cloud services. High requirements but lucrative contract.',
                timestamp: tick,
                choices: [
                    {
                        label: 'Bid on Contract',
                        cost: 100000, // Bid preparation cost
                        execute: () => {
                            if (Math.random() > 0.5) {
                                console.log('Contract won! +$2M/year');
                                this.stateManager.updateCompanyCash(2000000);
                            }
                            else {
                                console.log('Contract lost to competitor');
                            }
                        }
                    },
                    {
                        label: 'Pass',
                        execute: () => {
                            console.log('Passed on government contract');
                        }
                    }
                ]
            }
        };
        const template = templates[templateId] || {
            id: `event-${tick}-unknown`,
            type: 'info',
            title: 'Unknown Event',
            description: 'An unknown event occurred.',
            timestamp: tick
        };
        // Execute effects if any
        if (template.effects) {
            template.effects();
        }
        return template;
    }
    initializeEventTemplates() {
        // Templates are defined inline in createEvent for now
        // Could be loaded from a config file in production
    }
    // Get recent events for UI display
    getRecentEvents(count = 10) {
        return this.eventHistory.slice(-count);
    }
    // Clear old events to manage memory
    pruneEventHistory(keepCount = 100) {
        if (this.eventHistory.length > keepCount) {
            this.eventHistory = this.eventHistory.slice(-keepCount);
        }
    }
    // Handle player choice for an event
    handleEventChoice(eventId, choiceIndex) {
        const event = this.eventHistory.find(e => e.id === eventId);
        if (event && event.choices && event.choices[choiceIndex]) {
            const choice = event.choices[choiceIndex];
            // Check if player can afford the cost
            if (choice.cost && !this.stateManager.canAfford(choice.cost)) {
                console.log('Cannot afford this choice');
                return;
            }
            // Execute the choice
            choice.execute();
        }
    }
}
//# sourceMappingURL=EventSystem.js.map