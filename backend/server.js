// backend/server.js — WhisperWall main server
require('dotenv').config();
const express    = require('express');
const http       = require('http');
const WebSocket  = require('ws');
const cors       = require('cors');
const path       = require('path');

const connectDB         = require('./config/db');
const notesRouter       = require('./routes/notes');
const reactionsRouter   = require('./routes/reactions');
const notesCtrl         = require('./controllers/notesController');
const reactionsCtrl     = require('./controllers/reactionsController');
const { initScheduler } = require('./utils/scheduler');

const app    = express();
const server = http.createServer(app);

/* ── WebSocket ─────────────────────────────────────── */
const wss     = new WebSocket.Server({ server });
const clients = new Set();

wss.on('connection', ws => {
  clients.add(ws);
  console.log(`✦ WS client connected (${clients.size} total)`);
  ws.on('close', () => clients.delete(ws));
  ws.on('error', () => clients.delete(ws));
});

function broadcast(msg) {
  const data = JSON.stringify(msg);
  clients.forEach(ws => {
    if (ws.readyState === WebSocket.OPEN) ws.send(data);
  });
}

notesCtrl.setBroadcast(broadcast);
reactionsCtrl.setBroadcast(broadcast);

/* ── Middleware ────────────────────────────────────── */
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

/* ── Routes ────────────────────────────────────────── */
app.use('/api/notes',     notesRouter);
app.use('/api/reactions', reactionsRouter);
app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', uptime: process.uptime(), clients: clients.size })
);
app.get('*', (req, res) =>
  res.sendFile(path.join(__dirname, '../frontend/index.html'))
);

/* ── Start ─────────────────────────────────────────── */
const PORT = process.env.PORT || 3000;
(async () => {
  await connectDB();
  initScheduler(broadcast);
  server.listen(PORT, () => {
    console.log(`\n✦ WhisperWall → http://localhost:${PORT}`);
    console.log(`✦ WebSocket   → ws://localhost:${PORT}\n`);
  });
})();
