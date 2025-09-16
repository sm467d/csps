# CSP Simulation Game Runners

Automated simulation runners for testing game balance, economics, and AI strategies.

## 🚀 Features

- **Multiple AI Strategies**: Aggressive, Conservative, and Balanced approaches
- **Fast Mode**: Run simulations at maximum speed for quick testing
- **Comprehensive Metrics**: Track financial performance, infrastructure growth, and power costs
- **Scenario Variations**: Test different market conditions and parameters
- **Detailed Reporting**: JSON output with full metrics and summary analysis
- **Power Cost Analysis**: Special focus on tracking power costs over time

## 📦 Installation

```bash
cd runners
npm install
```

## 🎮 Usage

### Run All Simulations
```bash
# Normal speed (visual feedback)
npm run run

# Fast mode (maximum speed)
npm run run:fast
```

### Run Single Strategy
```bash
# Test individual strategies
npm run run:aggressive
npm run run:conservative  
npm run run:balanced

# With custom parameters
npx tsx runSingle.ts aggressive --fast --ticks=600
```

### Analyze Results
```bash
npm run analyze
```

### Clean Results
```bash
npm run clean
```

## 🤖 AI Strategies

### Aggressive Growth
- **Goal**: Rapid market expansion and dominance
- **Approach**: 
  - Build datacenters quickly in multiple regions
  - Use budget pricing to gain market share
  - Heavy infrastructure investment (50% budget)
  - Deploy mixed rack types aggressively
- **Risk**: High burn rate, potential bankruptcy

### Conservative Profit
- **Goal**: Sustainable profitable growth
- **Approach**:
  - Maintain minimum cash reserves ($2M)
  - Expand only when profitable and high utilization
  - Premium pricing for better margins
  - Focus on efficiency research
- **Risk**: Slower growth, missed opportunities

### Balanced Approach
- **Goal**: Adaptive strategy based on market conditions
- **Approach**:
  - Three phases: Early, Growth, Mature
  - Market analysis drives decisions
  - Dynamic pricing based on position
  - Balanced budget allocation
- **Risk**: Complexity may lead to suboptimal decisions

## 📊 Metrics Tracked

### Financial Metrics
- Cash flow over time
- Revenue (total and per month)
- Operating expenses (OpEx)
- Capital expenditures (CapEx)
- Profit margins
- Return on investment (ROI)

### Infrastructure Metrics
- Datacenter count and locations
- Total capacity (vCPU, GPU, Storage)
- Utilization percentage
- Rack deployment patterns

### Power Metrics
- Average power cost per month
- Peak power consumption
- Power cost trends
- Regional power price impact

### Market Metrics
- Market share by region
- Demand satisfaction
- Competitor analysis
- Pricing effectiveness

## 🔧 Configuration

### Runner Configuration
```typescript
{
  name: string;              // Simulation name
  strategy: AIStrategy;      // AI behavior
  maxTicks: number;         // Simulation length
  fastMode: boolean;        // Speed mode
  logInterval: number;      // Logging frequency
}
```

### Scenario Parameters
```typescript
{
  budget: number;           // Starting capital
  regions: Region[];        // Available markets
  demandVolatility: 0-1;   // Market stability
  powerPriceVolatility: 0-1; // Energy cost variance
  eventFrequency: 0-1;     // Random event rate
  competitorAggressiveness: 0-1; // AI competition
}
```

## 📈 Output Format

Results are saved as JSON files in `runner-results/` with:
- Full configuration details
- Complete metrics timeline
- Summary statistics
- Game outcome

Example output structure:
```json
{
  "config": { ... },
  "summary": {
    "totalTicks": 1800,
    "executionTime": 5234,
    "gameOverReason": null,
    "finalCash": 15234567,
    "totalRevenue": 45678901,
    "totalOpex": 23456789
  },
  "metrics": [
    {
      "tick": 30,
      "gameTime": { "months": 1, "years": 0 },
      "cash": 9500000,
      "revenue": 50000,
      "powerCost": 15000,
      ...
    }
  ]
}
```

## 🎯 Testing Scenarios

### Standard Market
- Normal volatility
- Balanced competition
- $10M starting budget
- NA + EU regions

### Volatile Market
- High demand/price swings
- Aggressive competitors
- Tests adaptability

### Stable Market
- Low volatility
- Predictable growth
- Higher starting budget
- Tests optimization

### Competitive Market
- Many competitors
- Price pressure
- Lower starting budget
- Tests efficiency

## 🐛 Known Issues

1. **Early Bankruptcy**: Strategies may build too aggressively without revenue
2. **Power Cost Calculation**: May need tuning for realistic values
3. **Research Timing**: AI doesn't always start research optimally
4. **Pricing Strategy**: Needs better market response modeling

## 🔍 Analysis Tips

### Identifying Problems
- Check bankruptcy timing (early = too aggressive)
- Compare revenue/opex ratios
- Monitor cash reserves
- Track utilization rates

### Power Cost Analysis
- Look for unexpected spikes
- Compare regional differences
- Check correlation with expansion
- Monitor efficiency improvements

### Strategy Comparison
- Success rate (avoid bankruptcy)
- Average final cash
- Revenue generation speed
- Infrastructure efficiency

## 🚀 Performance

Fast mode benchmarks:
- ~5000 ticks/second on modern hardware
- 1 game year in ~2 seconds
- Full 3-year simulation in ~6 seconds
- 12 scenario combinations in ~1 minute

## 📝 Future Improvements

- [ ] Multi-threaded simulation runs
- [ ] Real-time visualization dashboard
- [ ] Machine learning strategy optimization
- [ ] Detailed market analysis reports
- [ ] Comparative strategy tournaments
- [ ] Parameter sensitivity analysis
- [ ] Automated balance recommendations

## 🤝 Contributing

To add a new strategy:
1. Extend `BaseRunner` class
2. Implement `makeDecisions()` method
3. Add to strategy list in `runSimulations.ts`
4. Test with various scenarios

## 📄 License

Part of the CSP Simulation Game project.