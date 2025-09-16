#!/usr/bin/env node

import { RunnerConfig, AIStrategy } from './BaseRunner.js';
import { AggressiveRunner } from './AggressiveRunner.js';
import { ConservativeRunner } from './ConservativeRunner.js';
import { BalancedRunner } from './BalancedRunner.js';
import { TimelineType, GeographicalRegion } from '../core/models/initialization.js';
import * as path from 'path';

// Parse command line arguments
const strategyName = process.argv[2] || 'balanced';
const fastMode = process.argv.includes('--fast');
const maxTicks = parseInt(process.argv.find(arg => arg.startsWith('--ticks='))?.split('=')[1] || '1800');

console.log('🎮 CSP Single Strategy Runner');
console.log('=============================\n');
console.log(`Strategy: ${strategyName}`);
console.log(`Mode: ${fastMode ? '⚡ FAST' : '🐢 NORMAL'}`);
console.log(`Max Ticks: ${maxTicks} (${Math.floor(maxTicks / 30)} game months)\n`);

// Strategy configurations
const strategies: { [key: string]: AIStrategy } = {
  aggressive: {
    name: 'Aggressive Growth',
    aggressiveness: 0.9,
    pricingStrategy: 'budget',
    researchPriority: 'capacity',
    expansionStrategy: 'rapid',
    budgetAllocation: {
      infrastructure: 50,
      operations: 20,
      research: 20,
      marketing: 10
    }
  },
  conservative: {
    name: 'Conservative Profit',
    aggressiveness: 0.3,
    pricingStrategy: 'premium',
    researchPriority: 'efficiency',
    expansionStrategy: 'conservative',
    budgetAllocation: {
      infrastructure: 25,
      operations: 40,
      research: 25,
      marketing: 10
    }
  },
  balanced: {
    name: 'Balanced Approach',
    aggressiveness: 0.6,
    pricingStrategy: 'competitive',
    researchPriority: 'balanced',
    expansionStrategy: 'opportunistic',
    budgetAllocation: {
      infrastructure: 35,
      operations: 30,
      research: 25,
      marketing: 10
    }
  }
};

async function runSingleSimulation() {
  const strategy = strategies[strategyName];
  if (!strategy) {
    console.error(`❌ Unknown strategy: ${strategyName}`);
    console.log('Available strategies: aggressive, conservative, balanced');
    process.exit(1);
  }

  const config: RunnerConfig = {
    name: `${strategyName}_test`,
    description: `Testing ${strategy.name} strategy`,
    initialization: {
      timelineType: TimelineType.SANDBOX,
      startingBudget: 10_000_000,
      regionSize: 1.0,
      enabledRegions: [
        {
          region: GeographicalRegion.NORTH_AMERICA,
          size: 1.0,
          enabled: true
        },
        {
          region: GeographicalRegion.EUROPE,
          size: 0.8,
          enabled: true
        },
        {
          region: GeographicalRegion.ASIA_PACIFIC,
          size: 1.2,
          enabled: true
        }
      ],
      startingRegion: GeographicalRegion.NORTH_AMERICA,
      competitorLandscape: {
        count: 3,
        competitors: []
      },
      options: {
        tickSpeed: fastMode ? 1 : 10,
        difficultyScaling: 0.5,
        pauseOnEvents: false,
        autoSave: false,
        weights: {
          demandVolatility: 0.3,
          powerPriceVolatility: 0.2,
          researchSpeed: 1.0,
          eventFrequency: 0.4,
          competitorAggressiveness: 0.5,
          carbonRegulationStrictness: 0.3,
          supplyChainStability: 0.7
        }
      }
    },
    strategy,
    maxTicks,
    ticksPerMonth: 30,
    logInterval: fastMode ? 30 : 10,
    outputDir: path.join(process.cwd(), 'runner-results'),
    fastMode
  };

  let runner;
  switch (strategyName) {
    case 'aggressive':
      runner = new AggressiveRunner(config);
      break;
    case 'conservative':
      runner = new ConservativeRunner(config);
      break;
    case 'balanced':
      runner = new BalancedRunner(config);
      break;
    default:
      throw new Error(`Unknown strategy: ${strategyName}`);
  }

  await runner.run();
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n\n⚠️ Simulation interrupted by user');
  process.exit(1);
});

// Run the simulation
runSingleSimulation().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});