import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { SimulationEngine } from '../../core/engine/SimulationEngine.js';
import { TimelineType, GeographicalRegion } from '../../core/models/initialization.js';
import { ActionStatus } from '../../core/models/actions/index.js';
import { v4 as uuidv4 } from 'uuid';
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});
app.use(cors());
app.use(express.json());
// Game instance storage (in production, use Redis or DB)
const games = new Map();
const gameMetadata = new Map();
// Cleanup inactive games after 2 hours
setInterval(() => {
    const now = new Date();
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
    gameMetadata.forEach((meta, gameId) => {
        if (meta.lastActivity < twoHoursAgo) {
            const engine = games.get(gameId);
            if (engine) {
                engine.stop();
            }
            games.delete(gameId);
            gameMetadata.delete(gameId);
            console.log(`Cleaned up inactive game: ${gameId}`);
        }
    });
}, 30 * 60 * 1000); // Check every 30 minutes
// Helper function to update last activity
function updateActivity(gameId) {
    const meta = gameMetadata.get(gameId);
    if (meta) {
        meta.lastActivity = new Date();
    }
}
// API Routes
// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        activeGames: games.size,
        uptime: process.uptime()
    });
});
// Create new game
app.post('/api/game/new', (req, res) => {
    try {
        const gameId = uuidv4();
        const { playerName, ...initOptions } = req.body;
        const initialization = {
            timelineType: initOptions.timelineType || TimelineType.SANDBOX,
            startingBudget: initOptions.startingBudget || 10_000_000,
            regionSize: initOptions.regionSize || 1.0,
            enabledRegions: initOptions.enabledRegions || [
                {
                    region: GeographicalRegion.NORTH_AMERICA,
                    size: 1.0,
                    enabled: true
                },
                {
                    region: GeographicalRegion.EUROPE,
                    size: 0.8,
                    enabled: true
                }
            ],
            startingRegion: initOptions.startingRegion || GeographicalRegion.NORTH_AMERICA,
            competitorLandscape: initOptions.competitorLandscape || {
                count: 0,
                competitors: []
            },
            options: {
                tickSpeed: initOptions.options?.tickSpeed || 1000, // 1 second default
                difficultyScaling: initOptions.options?.difficultyScaling || 0.5,
                pauseOnEvents: initOptions.options?.pauseOnEvents ?? true,
                autoSave: initOptions.options?.autoSave ?? true,
                weights: {
                    demandVolatility: initOptions.options?.weights?.demandVolatility || 0.3,
                    powerPriceVolatility: initOptions.options?.weights?.powerPriceVolatility || 0.2,
                    researchSpeed: initOptions.options?.weights?.researchSpeed || 1.0,
                    eventFrequency: initOptions.options?.weights?.eventFrequency || 0.4,
                    competitorAggressiveness: initOptions.options?.weights?.competitorAggressiveness || 0.5,
                    carbonRegulationStrictness: initOptions.options?.weights?.carbonRegulationStrictness || 0.3,
                    supplyChainStability: initOptions.options?.weights?.supplyChainStability || 0.7
                }
            }
        };
        const engine = new SimulationEngine(initialization);
        games.set(gameId, engine);
        gameMetadata.set(gameId, {
            createdAt: new Date(),
            lastActivity: new Date(),
            playerName
        });
        // Set up tick callback to emit to socket
        engine.onTick((result) => {
            io.to(gameId).emit('tick', result);
            // Check for game over
            if (result.gameOver) {
                io.to(gameId).emit('gameOver', {
                    reason: result.gameOverReason,
                    finalState: engine.getState()
                });
            }
        });
        res.json({
            gameId,
            state: engine.getState(),
            status: engine.getStatus(),
            metadata: gameMetadata.get(gameId)
        });
    }
    catch (error) {
        console.error('Error creating game:', error);
        res.status(500).json({ error: 'Failed to create game', details: error.message });
    }
});
// Get game state
app.get('/api/game/:gameId/state', (req, res) => {
    const engine = games.get(req.params.gameId);
    if (!engine) {
        return res.status(404).json({ error: 'Game not found' });
    }
    updateActivity(req.params.gameId);
    res.json({
        state: engine.getState(),
        status: engine.getStatus(),
        financials: engine.getFinancials(),
        metadata: gameMetadata.get(req.params.gameId)
    });
});
// Queue action - Updated to handle new return type
app.post('/api/game/:gameId/action', (req, res) => {
    const engine = games.get(req.params.gameId);
    if (!engine) {
        return res.status(404).json({ error: 'Game not found' });
    }
    updateActivity(req.params.gameId);
    try {
        const action = {
            ...req.body,
            id: req.body.id || uuidv4(),
            status: req.body.status || ActionStatus.QUEUED,
            queuedAt: Date.now()
        };
        // queueAction now returns { success: boolean, error?: string }
        const result = engine.queueAction(action);
        if (result.success) {
            res.json({
                success: true,
                actionId: action.id,
                state: engine.getState()
            });
        }
        else {
            res.status(400).json({
                success: false,
                error: result.error || 'Failed to queue action',
                state: engine.getState()
            });
        }
    }
    catch (error) {
        console.error('Error queueing action:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to queue action',
            details: error.message
        });
    }
});
// Game control endpoints
app.post('/api/game/:gameId/start', (req, res) => {
    const engine = games.get(req.params.gameId);
    if (!engine) {
        return res.status(404).json({ error: 'Game not found' });
    }
    updateActivity(req.params.gameId);
    engine.start();
    res.json({ status: engine.getStatus() });
});
app.post('/api/game/:gameId/pause', (req, res) => {
    const engine = games.get(req.params.gameId);
    if (!engine) {
        return res.status(404).json({ error: 'Game not found' });
    }
    updateActivity(req.params.gameId);
    engine.pause();
    res.json({ status: engine.getStatus() });
});
app.post('/api/game/:gameId/resume', (req, res) => {
    const engine = games.get(req.params.gameId);
    if (!engine) {
        return res.status(404).json({ error: 'Game not found' });
    }
    updateActivity(req.params.gameId);
    engine.resume();
    res.json({ status: engine.getStatus() });
});
app.post('/api/game/:gameId/stop', (req, res) => {
    const engine = games.get(req.params.gameId);
    if (!engine) {
        return res.status(404).json({ error: 'Game not found' });
    }
    updateActivity(req.params.gameId);
    engine.stop();
    res.json({ status: engine.getStatus() });
});
app.post('/api/game/:gameId/speed', (req, res) => {
    const engine = games.get(req.params.gameId);
    if (!engine) {
        return res.status(404).json({ error: 'Game not found' });
    }
    updateActivity(req.params.gameId);
    const { speed } = req.body;
    if (typeof speed !== 'number' || speed < 10 || speed > 60000) {
        return res.status(400).json({ error: 'Invalid speed. Must be between 10 and 60000 ms' });
    }
    engine.setTickSpeed(speed);
    res.json({ status: engine.getStatus() });
});
// Single tick (for debugging/testing)
app.post('/api/game/:gameId/tick', (req, res) => {
    const engine = games.get(req.params.gameId);
    if (!engine) {
        return res.status(404).json({ error: 'Game not found' });
    }
    updateActivity(req.params.gameId);
    try {
        engine.singleTick();
        res.json({
            success: true,
            state: engine.getState(),
            status: engine.getStatus()
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to execute tick',
            details: error.message
        });
    }
});
// Get recent events
app.get('/api/game/:gameId/events', (req, res) => {
    const engine = games.get(req.params.gameId);
    if (!engine) {
        return res.status(404).json({ error: 'Game not found' });
    }
    updateActivity(req.params.gameId);
    const count = parseInt(req.query.count) || 10;
    res.json({ events: engine.getRecentEvents(count) });
});
// Get financials
app.get('/api/game/:gameId/financials', (req, res) => {
    const engine = games.get(req.params.gameId);
    if (!engine) {
        return res.status(404).json({ error: 'Game not found' });
    }
    updateActivity(req.params.gameId);
    res.json({ financials: engine.getFinancials() });
});
// Get pending actions
app.get('/api/game/:gameId/actions', (req, res) => {
    const engine = games.get(req.params.gameId);
    if (!engine) {
        return res.status(404).json({ error: 'Game not found' });
    }
    updateActivity(req.params.gameId);
    const state = engine.getState();
    res.json({
        pendingActions: state.pendingActions,
        completedCount: state.completedActionCount || 0
    });
});
// Cancel action
app.delete('/api/game/:gameId/action/:actionId', (req, res) => {
    const engine = games.get(req.params.gameId);
    if (!engine) {
        return res.status(404).json({ error: 'Game not found' });
    }
    updateActivity(req.params.gameId);
    try {
        // Get current state and remove the action
        const state = engine.getState();
        const actionIndex = state.pendingActions.findIndex(a => a.id === req.params.actionId);
        if (actionIndex === -1) {
            return res.status(404).json({ error: 'Action not found' });
        }
        // Check if action can be cancelled (only QUEUED actions)
        const action = state.pendingActions[actionIndex];
        if (action.status !== ActionStatus.QUEUED) {
            return res.status(400).json({
                error: 'Cannot cancel action',
                reason: `Action is ${action.status}`
            });
        }
        // Remove action from state (this is a workaround - ideally engine should have cancelAction method)
        state.pendingActions.splice(actionIndex, 1);
        res.json({
            success: true,
            state: engine.getState()
        });
    }
    catch (error) {
        res.status(500).json({
            error: 'Failed to cancel action',
            details: error.message
        });
    }
});
// Save game state
app.post('/api/game/:gameId/save', (req, res) => {
    const engine = games.get(req.params.gameId);
    if (!engine) {
        return res.status(404).json({ error: 'Game not found' });
    }
    updateActivity(req.params.gameId);
    try {
        const saveData = engine.saveGame();
        res.json({
            success: true,
            saveData,
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        res.status(500).json({
            error: 'Failed to save game',
            details: error.message
        });
    }
});
// Load game state
app.post('/api/game/:gameId/load', (req, res) => {
    const engine = games.get(req.params.gameId);
    if (!engine) {
        return res.status(404).json({ error: 'Game not found' });
    }
    updateActivity(req.params.gameId);
    try {
        const { saveData } = req.body;
        if (!saveData) {
            return res.status(400).json({ error: 'No save data provided' });
        }
        engine.loadGame(saveData);
        res.json({
            success: true,
            state: engine.getState(),
            status: engine.getStatus()
        });
    }
    catch (error) {
        res.status(500).json({
            error: 'Failed to load game',
            details: error.message
        });
    }
});
// Get list of active games (for admin/debugging)
app.get('/api/games', (req, res) => {
    const gameList = Array.from(games.keys()).map(gameId => {
        const engine = games.get(gameId);
        const meta = gameMetadata.get(gameId);
        return {
            gameId,
            status: engine?.getStatus(),
            metadata: meta,
            playerCount: io.sockets.adapter.rooms.get(gameId)?.size || 0
        };
    });
    res.json({ games: gameList });
});
// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    // Join game room
    socket.on('join-game', (gameId) => {
        if (!games.has(gameId)) {
            socket.emit('error', { message: 'Game not found' });
            return;
        }
        socket.join(gameId);
        updateActivity(gameId);
        console.log(`Socket ${socket.id} joined game ${gameId}`);
        // Send current state to the joining client
        const engine = games.get(gameId);
        if (engine) {
            socket.emit('game-state', {
                state: engine.getState(),
                status: engine.getStatus(),
                financials: engine.getFinancials()
            });
        }
    });
    // Leave game room
    socket.on('leave-game', (gameId) => {
        socket.leave(gameId);
        console.log(`Socket ${socket.id} left game ${gameId}`);
    });
    // Handle real-time actions via socket
    socket.on('queue-action', (data) => {
        const engine = games.get(data.gameId);
        if (!engine) {
            socket.emit('action-error', { error: 'Game not found' });
            return;
        }
        updateActivity(data.gameId);
        try {
            const action = {
                ...data.action,
                id: data.action.id || uuidv4(),
                status: data.action.status || ActionStatus.QUEUED,
                queuedAt: Date.now()
            };
            const result = engine.queueAction(action);
            if (result.success) {
                // Emit to all clients in the game room
                io.to(data.gameId).emit('action-queued', {
                    actionId: action.id,
                    state: engine.getState()
                });
            }
            else {
                socket.emit('action-error', {
                    error: result.error || 'Failed to queue action'
                });
            }
        }
        catch (error) {
            socket.emit('action-error', {
                error: 'Failed to queue action',
                details: error.message
            });
        }
    });
    // Handle game control via socket
    socket.on('game-control', (data) => {
        const engine = games.get(data.gameId);
        if (!engine) {
            socket.emit('control-error', { error: 'Game not found' });
            return;
        }
        updateActivity(data.gameId);
        try {
            switch (data.command) {
                case 'start':
                    engine.start();
                    break;
                case 'pause':
                    engine.pause();
                    break;
                case 'resume':
                    engine.resume();
                    break;
                case 'stop':
                    engine.stop();
                    break;
                case 'speed':
                    if (data.params?.speed) {
                        engine.setTickSpeed(data.params.speed);
                    }
                    break;
                default:
                    socket.emit('control-error', { error: 'Unknown command' });
                    return;
            }
            // Emit new status to all clients in the game room
            io.to(data.gameId).emit('status-update', {
                status: engine.getStatus()
            });
        }
        catch (error) {
            socket.emit('control-error', {
                error: 'Command failed',
                details: error.message
            });
        }
    });
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});
// Error handling middleware
app.use((err, req, res, next) => {
    console.error('API Error:', err);
    res.status(500).json({
        error: 'Internal server error',
        details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});
const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
    console.log(`🚀 CSP Simulation API server running on http://localhost:${PORT}`);
    console.log(`📡 WebSocket support enabled`);
    console.log(`🎮 Ready to accept game connections`);
});
// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received. Shutting down gracefully...');
    // Stop all games
    games.forEach((engine, gameId) => {
        console.log(`Stopping game ${gameId}`);
        engine.stop();
    });
    // Close server
    httpServer.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});
//# sourceMappingURL=server.js.map