const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
const PORT = process.env.PORT || 3000;
const MAX_PLAYERS = 50;
const players = new Map();
const WORLD = 90;
app.use(express.static('public'));
app.get('/health', (_req, res) => res.json({ ok: true, players: players.size, maxPlayers: MAX_PLAYERS }));

function spawn() {
  return { x: (Math.random() - 0.5) * 24, z: (Math.random() - 0.5) * 24 };
}
function snapshot() {
  return [...players.values()].map(p => ({ id: p.id, name: p.name, x: p.x, z: p.z, color: p.color }));
}

io.on('connection', socket => {
  if (players.size >= MAX_PLAYERS) {
    socket.emit('server-full');
    socket.disconnect(true);
    return;
  }
  const s = spawn();
  const p = {
    id: socket.id,
    name: `Player-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
    x: s.x, z: s.z,
    color: ['#20c7ff', '#ffb52e', '#ff5d75', '#9b7bff'][Math.floor(Math.random() * 4)],
    lastMove: 0
  };
  players.set(socket.id, p);
  socket.emit('welcome', { id: p.id, name: p.name, world: WORLD, players: snapshot() });
  socket.broadcast.emit('player-joined', p);

  socket.on('move', data => {
    const current = players.get(socket.id);
    if (!current || !data || !Number.isFinite(data.x) || !Number.isFinite(data.z)) return;
    const now = Date.now();
    if (now - current.lastMove < 30) return;
    current.lastMove = now;
    // Server-side bounds and speed validation. Client sends a desired position.
    const dx = data.x - current.x, dz = data.z - current.z;
    const distance = Math.hypot(dx, dz);
    const maxStep = 1.15;
    if (distance > maxStep) {
      const scale = maxStep / distance;
      current.x += dx * scale;
      current.z += dz * scale;
    } else {
      current.x = data.x;
      current.z = data.z;
    }
    current.x = Math.max(-WORLD / 2, Math.min(WORLD / 2, current.x));
    current.z = Math.max(-WORLD / 2, Math.min(WORLD / 2, current.z));
    socket.broadcast.emit('player-moved', { id: current.id, x: current.x, z: current.z });
  });
  socket.on('disconnect', () => {
    players.delete(socket.id);
    io.emit('player-left', socket.id);
  });
});

setInterval(() => io.emit('player-count', players.size), 3000);
server.listen(PORT, '0.0.0.0', () => console.log(`SHERU BHAI server listening on ${PORT}`));
