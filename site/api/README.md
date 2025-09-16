# CSP Simulation Game API

A real-time API server for the Cloud Service Provider simulation game, built with Express and Socket.IO.

## Features

- RESTful API endpoints for game management
- Real-time WebSocket support via Socket.IO
- Game instance management with automatic cleanup
- Comprehensive error handling
- Session persistence support

## Installation

```bash
npm install
```

## Running the API

### Development Mode
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

## Environment Variables

- `PORT` - Server port (default: 3001)
- `CLIENT_URL` - Frontend URL for CORS (default: http://localhost:5173)
- `NODE_ENV` - Environment (development/production)

## API Endpoints

### Game Management

#### Create New Game
```http
POST /api/game/new
Content-Type: application/json

{
  "playerName": "string",
  "timelineType": "sandbox|realistic|accelerated",
  "startingBudget": 10000000,
  "startingRegion": "north_america|europe|asia_pacific",
  "options": {
    "tickSpeed": 1000,
    "difficultyScaling": 0.5,
    "pauseOnEvents": true
  }
}
```

Response:
```json
{
  "gameId": "uuid",
  "state": { /* GameState */ },
  "status": { /* EngineStatus */ },
  "metadata": {
    "createdAt": "2024-01-01T00:00:00Z",
    "lastActivity": "2024-01-01T00:00:00Z",
    "playerName": "string"
  }
}
```

#### Get Game State
```http
GET /api/game/:gameId/state
```

#### Get Financials
```http
GET /api/game/:gameId/financials
```

#### Get Recent Events
```http
GET /api/game/:gameId/events?count=10
```

### Action Management

#### Queue Action
```http
POST /api/game/:gameId/action
Content-Type: application/json

{
  "type": "build_datacenter|deploy_racks|set_pricing|etc",
  "category": "infrastructure|operations|strategic",
  "displayName": "string",
  "description": "string",
  "requirements": { /* ActionRequirements */ },
  "effects": { /* ActionEffects */ },
  "duration": 60,
  /* Additional action-specific properties */
}
```

Response:
```json
{
  "success": true,
  "actionId": "uuid",
  "state": { /* Updated GameState */ }
}
```

#### Get Pending Actions
```http
GET /api/game/:gameId/actions
```

#### Cancel Action
```http
DELETE /api/game/:gameId/action/:actionId
```

### Game Control

#### Start Game
```http
POST /api/game/:gameId/start
```

#### Pause Game
```http
POST /api/game/:gameId/pause
```

#### Resume Game
```http
POST /api/game/:gameId/resume
```

#### Stop Game
```http
POST /api/game/:gameId/stop
```

#### Set Game Speed
```http
POST /api/game/:gameId/speed
Content-Type: application/json

{
  "speed": 1000
}
```

#### Execute Single Tick (Debug)
```http
POST /api/game/:gameId/tick
```

### Save/Load

#### Save Game
```http
POST /api/game/:gameId/save
```

#### Load Game
```http
POST /api/game/:gameId/load
Content-Type: application/json

{
  "saveData": { /* Saved game state */ }
}
```

### Admin

#### Get Active Games
```http
GET /api/games
```

#### Health Check
```http
GET /api/health
```

## WebSocket Events

### Client → Server

#### Join Game
```javascript
socket.emit('join-game', gameId);
```

#### Leave Game
```javascript
socket.emit('leave-game', gameId);
```

#### Queue Action
```javascript
socket.emit('queue-action', {
  gameId: 'uuid',
  action: { /* Action object */ }
});
```

#### Game Control
```javascript
socket.emit('game-control', {
  gameId: 'uuid',
  command: 'start|pause|resume|stop|speed',
  params: { /* Optional parameters */ }
});
```

### Server → Client

#### Game State Update
```javascript
socket.on('game-state', (data) => {
  // data.state - Current game state
  // data.status - Engine status
  // data.financials - Financial summary
});
```

#### Tick Update
```javascript
socket.on('tick', (result) => {
  // result.tick - Current tick number
  // result.gameTime - Game time
  // result.financials - Financial update
  // result.events - New events
  // result.warnings - Any warnings
});
```

#### Game Over
```javascript
socket.on('gameOver', (data) => {
  // data.reason - Why the game ended
  // data.finalState - Final game state
});
```

#### Action Queued
```javascript
socket.on('action-queued', (data) => {
  // data.actionId - ID of queued action
  // data.state - Updated game state
});
```

#### Status Update
```javascript
socket.on('status-update', (data) => {
  // data.status - Updated engine status
});
```

#### Errors
```javascript
socket.on('error', (data) => {
  // data.message - Error message
});

socket.on('action-error', (data) => {
  // data.error - Error message
  // data.details - Additional details
});

socket.on('control-error', (data) => {
  // data.error - Error message
  // data.details - Additional details
});
```

## Action Types

### Infrastructure Actions
- `BUILD_DATACENTER` - Construct new datacenter
- `UPGRADE_DATACENTER` - Upgrade existing datacenter
- `DEPLOY_RACKS` - Deploy server racks

### Operations Actions
- `SET_REGIONAL_PRICING` - Set service pricing
- `SET_BUDGET_ALLOCATION` - Allocate budget
- `HIRE_STAFF` - Hire employees
- `TRAIN_STAFF` - Train employees

### Strategic Actions
- `START_RESEARCH` - Begin R&D project
- `ENTER_MARKET` - Enter new region
- `LAUNCH_MARKETING` - Marketing campaign
- `FORM_PARTNERSHIP` - Business partnership

### Financial Actions
- `TAKE_LOAN` - Borrow money
- `REPAY_LOAN` - Repay debt
- `ISSUE_BONDS` - Issue corporate bonds
- `BUY_INSURANCE` - Purchase insurance

## Error Codes

- `400` - Bad Request (invalid parameters)
- `404` - Not Found (game or action not found)
- `500` - Internal Server Error

## Game Lifecycle

1. **Create Game** - Initialize new game instance
2. **Join Game** - Connect via WebSocket
3. **Queue Actions** - Submit player decisions
4. **Start Simulation** - Begin tick processing
5. **Monitor Progress** - Receive real-time updates
6. **Save/Load** - Persist game state
7. **Game Over** - Victory or defeat conditions met

## Performance Considerations

- Games are automatically cleaned up after 2 hours of inactivity
- Maximum tick speed: 60,000ms (1 minute)
- Minimum tick speed: 10ms (for testing)
- WebSocket connections timeout after 60 seconds of inactivity

## Security Notes

- Game IDs are UUIDs (not guessable)
- No authentication implemented (add for production)
- CORS configured for local development
- Input validation on all endpoints
- Rate limiting recommended for production

## Development

### Project Structure
```
api/
├── server.ts           # Main API server
├── tsconfig.json       # TypeScript configuration
├── package.json        # Dependencies
└── README.md          # This file
```

### Testing
```bash
# Start the API server
npm run dev

# Test endpoints with curl
curl -X POST http://localhost:3001/api/game/new
curl http://localhost:3001/api/health
```

### Building for Production
```bash
npm run build
NODE_ENV=production npm start
```

## Integration with Core Engine

The API integrates directly with the fixed core engine:
- Uses the updated `queueAction` return type `{ success, error? }`
- Handles all action types with proper validation
- Supports real-time tick updates via WebSocket
- Implements save/load functionality
- Provides comprehensive error handling

## Known Issues

- Cancel action endpoint uses workaround (engine needs `cancelAction` method)
- Save/load functionality depends on engine implementation
- No built-in authentication/authorization
- Memory-based game storage (use Redis for production)

## Future Enhancements

- [ ] Add player authentication
- [ ] Implement game replay system
- [ ] Add spectator mode
- [ ] Support multiple players per game
- [ ] Add game analytics endpoints
- [ ] Implement leaderboards
- [ ] Add achievement system
- [ ] Support game templates/scenarios