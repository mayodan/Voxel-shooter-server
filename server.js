// Voxel Shooter — Multiplayer Relay Server
// A lightweight WebSocket relay: it does NOT simulate the game.
// Each connected client keeps running its own game (including its own AI enemies).
// This server just relays player position/shoot/score messages between everyone
// in the same room, so players can see each other, hear/see each other's shots,
// and see a shared scoreboard. Rooms are capped at MAX_PLAYERS.

const http = require('http');
const WebSocket = require('ws');

const PORT = process.env.PORT || 8080;
const MAX_PLAYERS = 4;

// rooms: Map<roomCode, Map<playerId, { ws, name }>>
const rooms = new Map();

function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

function roomOf(roomCode) {
  if (!rooms.has(roomCode)) rooms.set(roomCode, new Map());
  return rooms.get(roomCode);
}

function broadcast(roomCode, payload, exceptId) {
  const room = rooms.get(roomCode);
  if (!room) return;
  const data = JSON.stringify(payload);
  for (const [id, player] of room) {
    if (id === exceptId) continue;
    if (player.ws.readyState === WebSocket.OPEN) player.ws.send(data);
  }
}

const server = http.createServer((req, res) => {
  // simple health check endpoint so hosting platforms see the service as "up"
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Voxel Shooter multiplayer relay is running.\n');
});

const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
  let playerId = null;
  let roomCode = null;

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch (e) {
      return;
    }

    if (msg.type === 'join') {
      roomCode = String(msg.room || 'default').slice(0, 24);
      const room = roomOf(roomCode);

      if (room.size >= MAX_PLAYERS) {
        ws.send(JSON.stringify({ type: 'joinError', reason: 'Room is full (max ' + MAX_PLAYERS + ')' }));
        return;
      }

      playerId = makeId();
      const name = String(msg.name || 'Player').slice(0, 16);

      // tell the new player who is already here
      const existing = [...room.entries()].map(([id, p]) => ({ id, name: p.name }));
      ws.send(JSON.stringify({ type: 'joined', id: playerId, room: roomCode, players: existing }));

      room.set(playerId, { ws, name });

      // tell everyone else about the new player
      broadcast(roomCode, { type: 'playerJoined', id: playerId, name }, playerId);
      return;
    }

    if (!playerId || !roomCode) return; // must join before sending anything else

    if (msg.type === 'state' || msg.type === 'shoot' || msg.type === 'chat') {
      msg.id = playerId;
      broadcast(roomCode, msg, playerId);
      return;
    }
  });

  ws.on('close', () => {
    if (playerId && roomCode && rooms.has(roomCode)) {
      const room = rooms.get(roomCode);
      room.delete(playerId);
      broadcast(roomCode, { type: 'playerLeft', id: playerId });
      if (room.size === 0) rooms.delete(roomCode);
    }
  });
});

server.listen(PORT, () => {
  console.log('Voxel Shooter multiplayer relay listening on port ' + PORT);
});
