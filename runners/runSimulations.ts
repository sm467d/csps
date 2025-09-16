#!/usr/bin/env node

import { RunnerConfig, AIStrategy } from './BaseRunner.js';
import { AggressiveRunner } from './AggressiveRunner.js';
import { ConservativeRunner } from './ConservativeRunner.js';
import { BalancedRunner } from './BalancedRunner.js';
import { TimelineType, GeographicalRegion } from '../core/models/initialization.js';
import * as fs from 'fs';
import * as path from 'path';

// Create output directory
const outputDir = path.join(process.cwd(), 'runner-results');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Define simulation parameters
const FAST_MODE = process.argv.includes('--fast');
const MAX_TICKS = FAST_MODE ? 3600 : 1800; // 4 months fast, 2 months normal
const LOG_INTERVAL = FAST_MODE ? 30 : 10;

console.log('🎮 CSP Simulation Runner');
console.log('========================\n');
console.log(`Mode: ${FAST_MODE ? '⚡ FAST' : '🐢 NORMAL'}`);
console.log(`Max Ticks: ${MAX_TICKS} (${Math.floor(MAX_TICKS / 30)} game months)`);
console.log(`Output Directory: ${outputDir}\n`);

// Strategy definitions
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

// Scenario definitions
interface Scenario {
  name: string;
  description: string;
  budget: number;
  regions: GeographicalRegion[];
  weights: {
    demandVolatility: number;
    powerPriceVolatility: number;
    eventFrequency: number;
    competitorAggressiveness: number;
  };
}

const scenarios: Scenario[] = [
  {
    name: 'standard',
    description: 'Standard market conditions',
    budget: 10_000_000,
    regions: [GeographicalRegion.NORTH_AMERICA, GeographicalRegion.EUROPE],
    weights: {
      demandVolatility: 0.3,
      powerPriceVolatility: 0.2,
      eventFrequency: 0.4,
      competitorAggressiveness: 0.5
    }
  },
  {
    name: 'volatile',
    description: 'High volatility market',
    budget: 10_000_000,
    regions: [GeographicalRegion.NORTH_AMERICA, GeographicalRegion.ASIA_PACIFIC],
    weights: {
      demandVolatility: 0.7,
      powerPriceVolatility: 0.6,
      eventFrequency: 0.7,
      competitorAggressiveness: 0.8
    }
  },
  {
    name: 'stable',
    description: 'Stable growth market',
    budget: 15_000_000,
    regions: [GeographicalRegion.EUROPE, GeographicalRegion.NORTH_AMERICA],
    weights: {
      demandVolatility: 0.1,
      powerPriceVolatility: 0.1,
      eventFrequency: 0.2,
      competitorAggressiveness: 0.3
    }
  },
  {
    name: 'competitive',
    description: 'Highly competitive market',
    budget: 8_000_000,
    regions: [GeographicalRegion.NORTH_AMERICA],
    weights: {
      demandVolatility: 0.4,
      powerPriceVolatility: 0.3,
      eventFrequency: 0.5,
      competitorAggressiveness: 0.9
    }
  }
];

// Run simulations
async function runSimulation(
  strategyName: string,
  strategy: AIStrategy,
  scenario: Scenario
): Promise<void> {
  const config: RunnerConfig = {
    name: `${strategyName}_${scenario.name}`,
    description: `${strategy.name} in ${scenario.description}`,
    initialization: {
      timelineType: TimelineType.SANDBOX,
      startingBudget: scenario.budget,
      regionSize: 1.0,
      enabledRegions: scenario.regions.map(region => ({
        region,
        size: 1.0,
        enabled: true
      })),
      startingRegion: scenario.regions[0],
      competitorLandscape: {
        count: Math.floor(scenario.weights.competitorAggressiveness * 5),
        competitors: []
      },
      options: {
        tickSpeed: FAST_MODE ? 1 : 10,
        difficultyScaling: 0.5,
        pauseOnEvents: false,
        autoSave: false,
        weights: {
          demandVolatility: scenario.weights.demandVolatility,
          powerPriceVolatility: scenario.weights.powerPriceVolatility,
          researchSpeed: 1.0,
          eventFrequency: scenario.weights.eventFrequency,
          competitorAggressiveness: scenario.weights.competitorAggressiveness,
          carbonRegulationStrictness: 0.3,
          supplyChainStability: 0.7
        }
      }
    },
    strategy,
    maxTicks: MAX_TICKS,
    ticksPerMonth: 30,
    logInterval: LOG_INTERVAL,
    outputDir,
    fastMode: FAST_MODE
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

// Analyze results
function analyzeResults(): void {
  console.log('\n' + '='.repeat(80));
  console.log('📊 COMPARATIVE ANALYSIS');
  console.log('='.repeat(80) + '\n');

  const results: any[] = [];
  
  // Load all result files
  const files = fs.readdirSync(outputDir).filter(f => f.endsWith('.json'));
  
  for (const file of files) {
    const data = JSON.parse(fs.readFileSync(path.join(outputDir, file), 'utf8'));
    results.push({
      name: data.config.name,
      strategy: data.config.strategy.name,
      scenario: data.config.description,
      finalCash: data.summary.finalCash,
      totalRevenue: data.summary.totalRevenue,
      totalOpex: data.summary.totalOpex,
      gameOverReason: data.summary.gameOverReason,
      executionTime: data.summary.executionTime,
      metrics: data.metrics
    });
  }

  // Sort by total revenue
  results.sort((a, b) => b.totalRevenue - a.totalRevenue);

  console.log('Top Performers by Revenue:');
  results.slice(0, 5).forEach((r, i) => {
    console.log(`${i + 1}. ${r.name}`);
    console.log(`   Revenue: $${(r.totalRevenue / 1e6).toFixed(2)}M`);
    console.log(`   Final Cash: $${(r.finalCash / 1e6).toFixed(2)}M`);
    console.log(`   Net Profit: $${((r.totalRevenue - r.totalOpex) / 1e6).toFixed(2)}M`);
    if (r.gameOverReason) {
      console.log(`   Result: ${r.gameOverReason}`);
    }
    console.log();
  });

  // Analyze power costs
  console.log('\nPower Cost Analysis:');
  for (const result of results) {
    const powerCosts = result.metrics
      .filter((m: any) => m.powerCost > 0)
      .map((m: any) => m.powerCost);
    
    if (powerCosts.length > 0) {
      const avgPower = powerCosts.reduce((a: number, b: number) => a + b, 0) / powerCosts.length;
      const maxPower = Math.max(...powerCosts);
      const finalPower = powerCosts[powerCosts.length - 1];
      
      console.log(`${result.name}:`);
      console.log(`   Average: $${(avgPower / 1000).toFixed(1)}K/month`);
      console.log(`   Peak: $${(maxPower / 1000).toFixed(1)}K/month`);
      console.log(`   Final: $${(finalPower / 1000).toFixed(1)}K/month`);
      
      // Calculate trend
      if (powerCosts.length > 10) {
        const early = powerCosts.slice(0, 5).reduce((a: number, b: number) => a + b, 0) / 5;
        const late = powerCosts.slice(-5).reduce((a: number, b: number) => a + b, 0) / 5;
        const trend = ((late - early) / early) * 100;
        console.log(`   Trend: ${trend > 0 ? '📈' : '📉'} ${Math.abs(trend).toFixed(1)}%`);
      }
      console.log();
    }
  }

  // Strategy comparison
  console.log('\nStrategy Performance:');
  const strategyStats: { [key: string]: any } = {};
  
  for (const result of results) {
    if (!strategyStats[result.strategy]) {
      strategyStats[result.strategy] = {
        runs: 0,
        totalRevenue: 0,
        totalProfit: 0,
        failures: 0
      };
    }
    
    const stats = strategyStats[result.strategy];
    stats.runs++;
    stats.totalRevenue += result.totalRevenue;
    stats.totalProfit += (result.totalRevenue - result.totalOpex);
    if (result.gameOverReason && result.gameOverReason.includes('Bankruptcy')) {
      stats.failures++;
    }
  }

  for (const [strategy, stats] of Object.entries(strategyStats)) {
    console.log(`${strategy}:`);
    console.log(`   Avg Revenue: $${(stats.totalRevenue / stats.runs / 1e6).toFixed(2)}M`);
    console.log(`   Avg Profit: $${(stats.totalProfit / stats.runs / 1e6).toFixed(2)}M`);
    console.log(`   Success Rate: ${((1 - stats.failures / stats.runs) * 100).toFixed(0)}%`);
    console.log();
  }

  // Save summary
  const summaryPath = path.join(outputDir, 'summary.json');
  fs.writeFileSync(summaryPath, JSON.stringify({
    timestamp: new Date().toISOString(),
    results,
    strategyStats
  }, null, 2));

  console.log('='.repeat(80));
  console.log(`📁 Full summary saved to: ${summaryPath}`);
  console.log('='.repeat(80) + '\n');
}

// Main execution
async function main() {
  const startTime = Date.now();
  
  // Run all combinations
  for (const scenario of scenarios) {
    console.log(`\n📍 Scenario: ${scenario.name} - ${scenario.description}`);
    console.log('-'.repeat(60) + '\n');
    
    for (const [strategyName, strategy] of Object.entries(strategies)) {
      try {
        await runSimulation(strategyName, strategy, scenario);
      } catch (error) {
        console.error(`\n❌ Error in ${strategyName}/${scenario.name}:`, error);
      }
      
      // Small delay between runs
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  
  // Analyze all results
  analyzeResults();
  
  const totalTime = (Date.now() - startTime) / 1000;
  console.log(`\n✅ All simulations complete in ${totalTime.toFixed(1)}s\n`);
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n\n⚠️ Simulation interrupted by user');
  process.exit(1);
});

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}