import { describe, it, expect, beforeEach } from 'vitest';
import { RevenueCalculator } from '../../../engine/RevenueCalculator.js';
import { GeographicalRegion } from '../../../models/initialization.js';
import { createMockGameState, createMockDatacenter } from '../../fixtures/gameState.fixture.js';
describe('RevenueCalculator', () => {
    let calculator;
    let gameState;
    beforeEach(() => {
        calculator = new RevenueCalculator();
        gameState = createMockGameState();
    });
    describe('Revenue Calculation', () => {
        it('should calculate zero revenue with no capacity', () => {
            const result = calculator.calculateFinancials(gameState);
            expect(result.totalRevenue).toBe(0);
            expect(result.regionalRevenue).toEqual({});
        });
        it('should calculate revenue based on capacity and demand', () => {
            // Add datacenter with racks
            const dc = createMockDatacenter({
                id: 'dc-001',
                region: GeographicalRegion.NORTH_AMERICA,
                status: 'operational',
                deployedRacks: [
                    {
                        id: 'rack-1',
                        datacenterId: 'dc-001',
                        config: {
                            vcpu: 24,
                            gpu: 2,
                            storage: 60,
                            memory: 128,
                            networkBandwidth: 10,
                        },
                        status: 'operational',
                        health: 100,
                        age: 0,
                        maintenanceSchedule: null,
                    },
                ],
            });
            gameState.datacenters = [dc];
            // Set market demand and pricing
            gameState.regionalMarkets = [{
                    region: GeographicalRegion.NORTH_AMERICA,
                    demand: { vcpu: 100, gpu: 10, storage: 500 },
                    supply: { vcpu: 80, gpu: 8, storage: 400 },
                    pricing: { vcpu: 10, gpu: 100, storage: 0.1 },
                    growthRate: 0.03,
                    volatility: 0.1,
                    competitorShare: 0.7,
                    playerShare: 0.1,
                    seasonalModifier: 1,
                    eventModifiers: [],
                    regulations: { carbonTax: 0, dataPrivacy: 'moderate', energyEfficiency: 'low' },
                }];
            const result = calculator.calculateFinancials(gameState);
            // Revenue = min(demand, capacity) * price * utilization
            // vCPU: min(100, 24) * 10 * 0.7 = 24 * 10 * 0.7 = 168
            // GPU: min(10, 2) * 100 * 0.7 = 2 * 100 * 0.7 = 140
            // Storage: min(500, 60) * 0.1 * 0.7 = 60 * 0.1 * 0.7 = 4.2
            const expectedRevenue = 168 + 140 + 4.2;
            expect(result.totalRevenue).toBeCloseTo(expectedRevenue, 1);
            expect(result.regionalRevenue[GeographicalRegion.NORTH_AMERICA]).toBeCloseTo(expectedRevenue, 1);
        });
        it('should handle multiple regions correctly', () => {
            // Add datacenters in two regions
            const dc1 = createMockDatacenter({
                id: 'dc-001',
                region: GeographicalRegion.NORTH_AMERICA,
                status: 'operational',
                deployedRacks: Array(10).fill(null).map((_, i) => ({
                    id: `rack-na-${i}`,
                    datacenterId: 'dc-001',
                    config: {
                        vcpu: 24,
                        gpu: 2,
                        storage: 60,
                        memory: 128,
                        networkBandwidth: 10,
                    },
                    status: 'operational',
                    health: 100,
                    age: 0,
                    maintenanceSchedule: null,
                })),
            });
            const dc2 = createMockDatacenter({
                id: 'dc-002',
                region: GeographicalRegion.EUROPE,
                status: 'operational',
                deployedRacks: Array(5).fill(null).map((_, i) => ({
                    id: `rack-eu-${i}`,
                    datacenterId: 'dc-002',
                    config: {
                        vcpu: 24,
                        gpu: 2,
                        storage: 60,
                        memory: 128,
                        networkBandwidth: 10,
                    },
                    status: 'operational',
                    health: 100,
                    age: 0,
                    maintenanceSchedule: null,
                })),
            });
            gameState.datacenters = [dc1, dc2];
            gameState.regionalMarkets = [
                {
                    region: GeographicalRegion.NORTH_AMERICA,
                    demand: { vcpu: 1000, gpu: 100, storage: 5000 },
                    supply: { vcpu: 800, gpu: 80, storage: 4000 },
                    pricing: { vcpu: 10, gpu: 100, storage: 0.1 },
                    growthRate: 0.03,
                    volatility: 0.1,
                    competitorShare: 0.7,
                    playerShare: 0.1,
                    seasonalModifier: 1,
                    eventModifiers: [],
                    regulations: { carbonTax: 0, dataPrivacy: 'moderate', energyEfficiency: 'low' },
                },
                {
                    region: GeographicalRegion.EUROPE,
                    demand: { vcpu: 500, gpu: 50, storage: 2500 },
                    supply: { vcpu: 400, gpu: 40, storage: 2000 },
                    pricing: { vcpu: 12, gpu: 120, storage: 0.12 },
                    growthRate: 0.025,
                    volatility: 0.08,
                    competitorShare: 0.65,
                    playerShare: 0.05,
                    seasonalModifier: 1,
                    eventModifiers: [],
                    regulations: { carbonTax: 10, dataPrivacy: 'strict', energyEfficiency: 'medium' },
                },
            ];
            const result = calculator.calculateFinancials(gameState);
            expect(result.regionalRevenue[GeographicalRegion.NORTH_AMERICA]).toBeGreaterThan(0);
            expect(result.regionalRevenue[GeographicalRegion.EUROPE]).toBeGreaterThan(0);
            expect(result.totalRevenue).toBe(result.regionalRevenue[GeographicalRegion.NORTH_AMERICA] +
                result.regionalRevenue[GeographicalRegion.EUROPE]);
        });
        it('should respect capacity limits', () => {
            const dc = createMockDatacenter({
                id: 'dc-001',
                region: GeographicalRegion.NORTH_AMERICA,
                status: 'operational',
                deployedRacks: [{
                        id: 'rack-1',
                        datacenterId: 'dc-001',
                        config: {
                            vcpu: 24,
                            gpu: 2,
                            storage: 60,
                            memory: 128,
                            networkBandwidth: 10,
                        },
                        status: 'operational',
                        health: 100,
                        age: 0,
                        maintenanceSchedule: null,
                    }],
            });
            gameState.datacenters = [dc];
            // Set very high demand
            gameState.regionalMarkets = [{
                    region: GeographicalRegion.NORTH_AMERICA,
                    demand: { vcpu: 10000, gpu: 1000, storage: 50000 },
                    supply: { vcpu: 8000, gpu: 800, storage: 40000 },
                    pricing: { vcpu: 10, gpu: 100, storage: 0.1 },
                    growthRate: 0.03,
                    volatility: 0.1,
                    competitorShare: 0.7,
                    playerShare: 0.1,
                    seasonalModifier: 1,
                    eventModifiers: [],
                    regulations: { carbonTax: 0, dataPrivacy: 'moderate', energyEfficiency: 'low' },
                }];
            const result = calculator.calculateFinancials(gameState);
            // Revenue should be capped by available capacity
            // vCPU: 24 * 10 * 0.7 = 168
            // GPU: 2 * 100 * 0.7 = 140
            // Storage: 60 * 0.1 * 0.7 = 4.2
            const maxPossibleRevenue = 168 + 140 + 4.2;
            expect(result.totalRevenue).toBeCloseTo(maxPossibleRevenue, 1);
        });
    });
    describe('Cost Calculation', () => {
        it('should calculate operational costs correctly', () => {
            const dc = createMockDatacenter({
                id: 'dc-001',
                region: GeographicalRegion.NORTH_AMERICA,
                status: 'operational',
                costs: {
                    construction: 2000000,
                    land: 500000,
                    power: 0.1, // per kWh
                    cooling: 0.05,
                    maintenance: 10000,
                    staffing: 50000,
                },
                deployedRacks: Array(10).fill(null).map((_, i) => ({
                    id: `rack-${i}`,
                    datacenterId: 'dc-001',
                    config: {
                        vcpu: 24,
                        gpu: 2,
                        storage: 60,
                        memory: 128,
                        networkBandwidth: 10,
                    },
                    status: 'operational',
                    health: 100,
                    age: 0,
                    maintenanceSchedule: null,
                })),
            });
            gameState.datacenters = [dc];
            const result = calculator.calculateFinancials(gameState);
            // Base costs: maintenance (10000) + staffing (50000) = 60000
            // Rack power costs: 10 racks * ~200W * 0.1 = additional costs
            expect(result.totalOpex).toBeGreaterThan(60000);
            expect(result.regionalOpex[GeographicalRegion.NORTH_AMERICA]).toBeGreaterThan(60000);
        });
        it('should include carbon tax in costs', () => {
            const dc = createMockDatacenter({
                id: 'dc-001',
                region: GeographicalRegion.EUROPE,
                status: 'operational',
                deployedRacks: [{
                        id: 'rack-1',
                        datacenterId: 'dc-001',
                        config: {
                            vcpu: 24,
                            gpu: 2,
                            storage: 60,
                            memory: 128,
                            networkBandwidth: 10,
                        },
                        status: 'operational',
                        health: 100,
                        age: 0,
                        maintenanceSchedule: null,
                    }],
            });
            gameState.datacenters = [dc];
            // Set carbon tax
            gameState.regionalMarkets = [{
                    region: GeographicalRegion.EUROPE,
                    demand: { vcpu: 100, gpu: 10, storage: 500 },
                    supply: { vcpu: 80, gpu: 8, storage: 400 },
                    pricing: { vcpu: 10, gpu: 100, storage: 0.1 },
                    growthRate: 0.025,
                    volatility: 0.08,
                    competitorShare: 0.65,
                    playerShare: 0.05,
                    seasonalModifier: 1,
                    eventModifiers: [],
                    regulations: { carbonTax: 50, dataPrivacy: 'strict', energyEfficiency: 'high' },
                }];
            const resultWithTax = calculator.calculateFinancials(gameState);
            // Update to no carbon tax
            gameState.regionalMarkets[0].regulations.carbonTax = 0;
            const resultWithoutTax = calculator.calculateFinancials(gameState);
            expect(resultWithTax.totalOpex).toBeGreaterThan(resultWithoutTax.totalOpex);
        });
        it('should calculate costs for multiple datacenters', () => {
            const dc1 = createMockDatacenter({
                id: 'dc-001',
                region: GeographicalRegion.NORTH_AMERICA,
                status: 'operational',
                costs: {
                    construction: 2000000,
                    land: 500000,
                    power: 0.1,
                    cooling: 0.05,
                    maintenance: 10000,
                    staffing: 50000,
                },
            });
            const dc2 = createMockDatacenter({
                id: 'dc-002',
                region: GeographicalRegion.EUROPE,
                status: 'operational',
                costs: {
                    construction: 2500000,
                    land: 600000,
                    power: 0.15,
                    cooling: 0.07,
                    maintenance: 12000,
                    staffing: 55000,
                },
            });
            gameState.datacenters = [dc1, dc2];
            const result = calculator.calculateFinancials(gameState);
            // Total opex should be sum of both datacenters
            const expectedMinOpex = (10000 + 50000) + (12000 + 55000);
            expect(result.totalOpex).toBeGreaterThanOrEqual(expectedMinOpex);
        });
    });
    describe('Profit Calculation', () => {
        it('should calculate profit correctly', () => {
            const dc = createMockDatacenter({
                id: 'dc-001',
                region: GeographicalRegion.NORTH_AMERICA,
                status: 'operational',
                deployedRacks: [{
                        id: 'rack-1',
                        datacenterId: 'dc-001',
                        config: {
                            vcpu: 24,
                            gpu: 2,
                            storage: 60,
                            memory: 128,
                            networkBandwidth: 10,
                        },
                        status: 'operational',
                        health: 100,
                        age: 0,
                        maintenanceSchedule: null,
                    }],
            });
            gameState.datacenters = [dc];
            gameState.regionalMarkets = [{
                    region: GeographicalRegion.NORTH_AMERICA,
                    demand: { vcpu: 100, gpu: 10, storage: 500 },
                    supply: { vcpu: 80, gpu: 8, storage: 400 },
                    pricing: { vcpu: 10, gpu: 100, storage: 0.1 },
                    growthRate: 0.03,
                    volatility: 0.1,
                    competitorShare: 0.7,
                    playerShare: 0.1,
                    seasonalModifier: 1,
                    eventModifiers: [],
                    regulations: { carbonTax: 0, dataPrivacy: 'moderate', energyEfficiency: 'low' },
                }];
            const result = calculator.calculateFinancials(gameState);
            expect(result.totalProfit).toBe(result.totalRevenue - result.totalOpex);
            expect(result.margins.net).toBe(result.totalRevenue > 0 ? (result.totalProfit / result.totalRevenue) * 100 : 0);
        });
        it('should handle negative profit correctly', () => {
            const dc = createMockDatacenter({
                id: 'dc-001',
                region: GeographicalRegion.NORTH_AMERICA,
                status: 'operational',
                costs: {
                    construction: 2000000,
                    land: 500000,
                    power: 0.1,
                    cooling: 0.05,
                    maintenance: 100000, // Very high maintenance
                    staffing: 200000, // Very high staffing
                },
                deployedRacks: [],
            });
            gameState.datacenters = [dc];
            const result = calculator.calculateFinancials(gameState);
            expect(result.totalRevenue).toBe(0);
            expect(result.totalOpex).toBeGreaterThan(0);
            expect(result.totalProfit).toBeLessThan(0);
        });
    });
    describe('Service Breakdown', () => {
        it('should break down revenue by service type', () => {
            const dc = createMockDatacenter({
                id: 'dc-001',
                region: GeographicalRegion.NORTH_AMERICA,
                status: 'operational',
                deployedRacks: [{
                        id: 'rack-1',
                        datacenterId: 'dc-001',
                        config: {
                            vcpu: 24,
                            gpu: 2,
                            storage: 60,
                            memory: 128,
                            networkBandwidth: 10,
                        },
                        status: 'operational',
                        health: 100,
                        age: 0,
                        maintenanceSchedule: null,
                    }],
            });
            gameState.datacenters = [dc];
            gameState.regionalMarkets = [{
                    region: GeographicalRegion.NORTH_AMERICA,
                    demand: { vcpu: 100, gpu: 10, storage: 500 },
                    supply: { vcpu: 80, gpu: 8, storage: 400 },
                    pricing: { vcpu: 10, gpu: 100, storage: 0.1 },
                    growthRate: 0.03,
                    volatility: 0.1,
                    competitorShare: 0.7,
                    playerShare: 0.1,
                    seasonalModifier: 1,
                    eventModifiers: [],
                    regulations: { carbonTax: 0, dataPrivacy: 'moderate', energyEfficiency: 'low' },
                }];
            const result = calculator.calculateFinancials(gameState);
            expect(result.serviceBreakdown).toBeDefined();
            expect(result.serviceBreakdown.compute).toBeGreaterThan(0);
            expect(result.serviceBreakdown.gpu).toBeGreaterThan(0);
            expect(result.serviceBreakdown.storage).toBeGreaterThan(0);
            const totalFromBreakdown = result.serviceBreakdown.compute +
                result.serviceBreakdown.gpu +
                result.serviceBreakdown.storage;
            expect(totalFromBreakdown).toBeCloseTo(result.totalRevenue, 1);
        });
    });
    describe('Edge Cases', () => {
        it('should handle empty game state', () => {
            const emptyState = createMockGameState({
                datacenters: [],
                regionalMarkets: [],
            });
            const result = calculator.calculateFinancials(emptyState);
            expect(result.totalRevenue).toBe(0);
            expect(result.totalOpex).toBe(0);
            expect(result.totalProfit).toBe(0);
            expect(result.margins.net).toBe(0);
        });
        it('should handle non-operational datacenters', () => {
            const dc = createMockDatacenter({
                id: 'dc-001',
                region: GeographicalRegion.NORTH_AMERICA,
                status: 'construction',
                deployedRacks: [],
            });
            gameState.datacenters = [dc];
            const result = calculator.calculateFinancials(gameState);
            expect(result.totalRevenue).toBe(0);
            // Construction datacenter might still have some costs
            expect(result.totalOpex).toBeGreaterThanOrEqual(0);
        });
        it('should handle racks under maintenance', () => {
            const dc = createMockDatacenter({
                id: 'dc-001',
                region: GeographicalRegion.NORTH_AMERICA,
                status: 'operational',
                deployedRacks: [{
                        id: 'rack-1',
                        datacenterId: 'dc-001',
                        config: {
                            vcpu: 24,
                            gpu: 2,
                            storage: 60,
                            memory: 128,
                            networkBandwidth: 10,
                        },
                        status: 'maintenance',
                        health: 100,
                        age: 0,
                        maintenanceSchedule: { startTick: 0, endTick: 100 },
                    }],
            });
            gameState.datacenters = [dc];
            gameState.regionalMarkets = [{
                    region: GeographicalRegion.NORTH_AMERICA,
                    demand: { vcpu: 100, gpu: 10, storage: 500 },
                    supply: { vcpu: 80, gpu: 8, storage: 400 },
                    pricing: { vcpu: 10, gpu: 100, storage: 0.1 },
                    growthRate: 0.03,
                    volatility: 0.1,
                    competitorShare: 0.7,
                    playerShare: 0.1,
                    seasonalModifier: 1,
                    eventModifiers: [],
                    regulations: { carbonTax: 0, dataPrivacy: 'moderate', energyEfficiency: 'low' },
                }];
            const result = calculator.calculateFinancials(gameState);
            // Racks under maintenance shouldn't generate revenue
            expect(result.totalRevenue).toBe(0);
            // But still incur costs
            expect(result.totalOpex).toBeGreaterThan(0);
        });
    });
});
//# sourceMappingURL=RevenueCalculator.test.js.map