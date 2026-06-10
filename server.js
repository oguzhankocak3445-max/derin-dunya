const http = require("http");
const fs = require("fs");
const path = require("path");

const port = Number(process.env.PORT || 4173);
const root = __dirname;
const rooms = new Map();

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === "POST" && url.pathname === "/api/rooms") {
      const body = await readJson(req);
      const code = (body.roomCode || makeRoomCode()).toUpperCase();
      const room = {
        code,
        world: { ...body.world, roomCode: code },
        players: []
      };
      upsertPlayer(room, body);
      rooms.set(code, room);
      return sendJson(res, room);
    }

    if (req.method === "POST" && url.pathname.startsWith("/api/rooms/") && url.pathname.endsWith("/join")) {
      const code = getRoomCode(url);
      const room = rooms.get(code);
      if (!room) return sendJson(res, { error: "Oda bulunamadi." }, 404);
      const body = await readJson(req);
      upsertPlayer(room, body);
      return sendJson(res, room);
    }

    if (req.method === "POST" && url.pathname.startsWith("/api/rooms/") && url.pathname.endsWith("/state")) {
      const code = getRoomCode(url);
      const room = rooms.get(code);
      if (!room) return sendJson(res, { error: "Oda bulunamadi." }, 404);
      const body = await readJson(req);
      upsertPlayer(room, body);
      return sendJson(res, cleanupRoom(room));
    }

    if (req.method === "POST" && url.pathname.startsWith("/api/rooms/") && url.pathname.endsWith("/attack")) {
      const code = getRoomCode(url);
      const room = rooms.get(code);
      if (!room) return sendJson(res, { error: "Oda bulunamadi." }, 404);
      const body = await readJson(req);
      const attacker = room.players.find((player) => player.id === body.playerId);
      if (attacker && attacker.health > 0) {
        room.players.forEach((target) => {
          if (target.id === attacker.id || target.health <= 0) return;
          const distance = Math.abs((target.x || 0) - (attacker.x || 0));
          const sameHeight = Math.abs((target.y || 0) - (attacker.y || 0)) < 70;
          const inFront = attacker.facing === "left"
            ? target.x < attacker.x
            : target.x > attacker.x;
          if (distance <= 120 && sameHeight && inFront) {
            target.health = Math.max(0, target.health - 18);
            target.lastHitAt = Date.now();
          }
        });
      }
      return sendJson(res, cleanupRoom(room));
    }

    if (req.method === "GET" && url.pathname.startsWith("/api/rooms/")) {
      const code = getRoomCode(url);
      const room = rooms.get(code);
      if (!room) return sendJson(res, { error: "Oda bulunamadi." }, 404);
      return sendJson(res, cleanupRoom(room));
    }

    const filePath = url.pathname === "/" ? path.join(root, "index.html") : path.join(root, url.pathname);
    if (!filePath.startsWith(root)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        return res.end("Not found");
      }
      res.writeHead(200, { "Content-Type": contentType(filePath) });
      res.end(data);
    });
  } catch (error) {
    sendJson(res, { error: error.message }, 500);
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Derin Dunya sunucusu hazir: http://localhost:${port}`);
});

function upsertPlayer(room, body) {
  const id = body.playerId || makePlayerId();
  const existing = room.players.find((player) => player.id === id);
  const next = {
    id,
    name: body.playerName || existing?.name || "Oyuncu",
    x: Number.isFinite(body.x) ? body.x : existing?.x ?? 360 + room.players.length * 120,
    y: Number.isFinite(body.y) ? body.y : existing?.y ?? 0,
    facing: body.facing || existing?.facing || "right",
    health: body.respawn ? 100 : existing?.health ?? (Number.isFinite(body.health) ? body.health : 100),
    character: body.character || existing?.character || {},
    lastSeen: Date.now(),
    lastHitAt: existing?.lastHitAt || 0
  };

  if (existing) {
    Object.assign(existing, next);
  } else if (room.players.length < 8) {
    room.players.push(next);
  }
}

function cleanupRoom(room) {
  const now = Date.now();
  room.players = room.players.filter((player) => now - player.lastSeen < 20000);
  room.world.players = room.players.length;
  return room;
}

function getRoomCode(url) {
  return url.pathname.split("/")[3]?.toUpperCase();
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
    });
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (error) {
        reject(error);
      }
    });
  });
}

function sendJson(res, value, status = 200) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(value));
}

function contentType(filePath) {
  if (filePath.endsWith(".html")) return "text/html; charset=utf-8";
  if (filePath.endsWith(".js")) return "text/javascript; charset=utf-8";
  if (filePath.endsWith(".css")) return "text/css; charset=utf-8";
  if (filePath.endsWith(".png")) return "image/png";
  return "application/octet-stream";
}

function makeRoomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let index = 0; index < 6; index += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}

function makePlayerId() {
  return `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
