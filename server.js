// Multiplayer relay. Run: npm install ws && node server.js
const { WebSocketServer } = require('ws');
const wss = new WebSocketServer({ port: process.env.PORT || 8080, maxPayload: 65536 });
const rooms = new Map();
let next = 1;
wss.on('connection', (ws, req) => {
  const name = new URL(req.url, 'http://x').searchParams.get('room') || 'main';
  const room = rooms.get(name) || rooms.set(name, new Map()).get(name);
  const id = 'p' + next++;
  const tell = m => room.forEach((v, k) => { if (k !== id && v.ws.readyState === 1) v.ws.send(JSON.stringify(m)); });
  ws.send(JSON.stringify({ you: id, all: [...room].map(([k, v]) => [k, v.state]) }));
  room.set(id, { ws, state: {} });
  ws.on('message', data => {
    try { const state = JSON.parse(data); room.get(id).state = state; tell({ id, state }); } catch (e) {}
  });
  ws.on('close', () => { room.delete(id); tell({ id, gone: true }); });
  ws.on('error', () => {});
});
