/* ============================================================
   MÈO TROLL — platformer "cây cú" kiểu Cat Mario
   Pure JavaScript + Canvas · KHÔNG checkpoint · chết là về đầu
   ============================================================ */
"use strict";

/* ---------------- Canvas & hằng số ---------------- */
const canvas = document.getElementById("game-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;

const TILE = 36;
const ROWS = 15;
const VIEW_W = 960;
const VIEW_H = 540;
const GRAV = 0.6;
const MOVE_SPEED = 3.9;
const JUMP_VEL = -12.6;
const LEVEL_TILES = 112;
const LEVEL_W = LEVEL_TILES * TILE;

/* ---------------- Âm thanh (Web Audio) ---------------- */
const Sound = {
  ctx: null,
  muted: false,
  ensure() {
    if (!this.ctx) {
      const Engine = window.AudioContext || window.webkitAudioContext;
      if (!Engine) return null;
      try { this.ctx = new Engine(); } catch (err) { return null; }
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  },
  tone(freq, dur, type, vol, delay, slideTo) {
    if (!this.ctx || this.muted) return;
    try {
      const t = this.ctx.currentTime + (delay || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || "square";
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    } catch (err) { /* bỏ qua */ }
  },
  play(name) {
    if (this.muted || !this.ensure()) return;
    if (name === "jump") this.tone(280, 0.14, "square", 0.06, 0, 620);
    else if (name === "bump") this.tone(140, 0.09, "square", 0.08);
    else if (name === "boing") this.tone(160, 0.22, "square", 0.08, 0, 880);
    else if (name === "stomp") this.tone(500, 0.1, "square", 0.07, 0, 120);
    else if (name === "death") {
      this.tone(392, 0.12, "square", 0.08);
      this.tone(330, 0.12, "square", 0.08, 0.11);
      this.tone(262, 0.26, "square", 0.09, 0.22, 90);
    } else if (name === "trap") this.tone(880, 0.1, "sawtooth", 0.06, 0, 220);
    else if (name === "win") [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.tone(f, 0.16, "square", 0.07, i * 0.11));
  }
};

/* ---------------- Thông điệp troll khi chết ---------------- */
const DEATH_MSGS = {
  pit: ["Rơi hố rồi! Cái sàn trông vậy mà không có thật 🙂", "Hố này đào sẵn cho bạn đấy, cảm động chưa?"],
  spikes: ["Gai đấy. Bất ngờ chưa?", "Ai bảo cứ nhắm mắt mà chạy?"],
  enemy: ["Nó nhảy cao thế cơ mà! Thể thao quá!", "Đừng tin mấy con đi bộ hiền lành."],
  spawnblock: ["Ngẩng đầu lên... ơ kìa, có cục gạch từ đâu rơi xuống.", "Trời hôm nay nhiều gạch bay thật."],
  dropblock: ["Trời sập — theo đúng nghĩa đen.", "Đá rơi là chuyện thường ở huyện."],
  checkpoint: ["CHECKPOINT cái gì mà checkpoint! Tin người quá đấy.", "Cờ này cắm cho vui thôi bạn ơi."],
  fakespike: ["Đất lành... mà hình như không lành lắm.", "Sàn nhà này có răng đấy."],
  spring: ["Bay cao quá cũng là cái tội.", "Lò xo miễn phí, hậu quả tự chịu."],
  generic: ["Chết rồi. Lại từ đầu nhé!", "Mèo có 9 mạng, bạn thì không. Về đầu thôi!"]
};

/* ---------------- Xây dựng màn chơi ---------------- */
let world = null;

function shuffle(list) {
  const arr = list.slice();
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildWorld() {
  const solids = new Set();
  const removed = new Set();
  const key = (x, y) => x + "," + y;
  const add = (x, y, w, h) => {
    const ww = w || 1;
    const hh = h || 1;
    for (let i = 0; i < ww; i += 1) for (let j = 0; j < hh; j += 1) solids.add(key(x + i, y + j));
  };
  const ground = (x1, x2) => add(x1, 13, x2 - x1 + 1, 2);

  ground(0, 12);
  ground(17, 27);
  ground(32, 44);
  ground(45, 46);
  ground(55, 63);
  ground(74, 82);
  ground(88, 97);
  ground(98, 110);

  // Cầu thang D (x25-27) và cầu thang cuối (x98-101)
  add(25, 12); add(26, 11, 1, 2); add(27, 10, 1, 3);
  add(98, 12); add(99, 11, 1, 2); add(100, 10, 1, 3); add(101, 9, 1, 4);
  // Sàn cao sau lò xo
  add(47, 8, 8, 1);
  // Trần hành lang + gạch trang trí
  add(38, 5, 7, 1);
  add(35, 9); add(36, 9);
  // Khối bay qua hố cuối — mỗi lần chơi, một khối bất kỳ là giả (ngẫu nhiên)
  const bridgeTiles = shuffle([83, 85, 87]);
  const bridgeFake = bridgeTiles[0];
  bridgeTiles.slice(1).forEach((tx) => add(tx, 10));
  // Hố đầu tiên — 2 trong 3 ô là sàn giả, đổi vị trí mỗi lần chơi
  const pitTiles = shuffle([13, 14, 15]);
  const pitFakes = pitTiles.slice(0, 2);
  add(pitTiles[2], 13);
  const ff = (tx, ty) => ({ tx, ty, state: "idle", timer: 0, vy: 0, dy: 0 });

  const qblocks = new Map();
  qblocks.set(key(8, 9), { used: false });
  qblocks.set(key(23, 9), { used: false });
  qblocks.forEach((v, k) => solids.add(k));

  return {
    solids,
    removed,
    qblocks,
    fakeFloors: [
      ...pitFakes.map((tx) => ff(tx, 13)),
      ff(30, 13),
      ff(31, 13),
      ff(bridgeFake, 10)
    ],
    spawnBlocks: [],
    dropBlocks: [
      { tx: 40, x: 40 * TILE, y: 6 * TILE, w: TILE, h: TILE, vy: 0, state: "hang" },
      { tx: 42, x: 42 * TILE, y: 6 * TILE, w: TILE, h: TILE, vy: 0, state: "hang" },
      { tx: 103, x: 103 * TILE, y: 5 * TILE, w: TILE, h: TILE, vy: 0, state: "hang" }
    ],
    leapers: [
      { x: 29.5 * TILE - 13, y: 13 * TILE, w: 26, h: 26, vy: 0, state: "wait" }
    ],
    fakeGoal: { x: 90 * TILE, y: 10 * TILE, w: TILE, h: 3 * TILE, touched: false },
    springs: [{ tx: 45, ty: 12 }],
    spikeTiles: new Set([key(94, 12), key(95, 12)]),
    riseSpikes: [{ tx: 37, progress: 0, risen: false }, { tx: 104, progress: 0, risen: false }],
    fakeSpikes: [{ tx: 51, ty: 8 }],
    enemies: [
      makeEnemy(10, "walker"),
      makeEnemy(21, "jumper"),
      makeEnemy(77, "walker"),
      makeEnemy(80, "walker"),
      makeEnemy(92, "jumper")
    ],
    platform: { x: 64 * TILE, y: 11 * TILE, w: 3 * TILE, h: 14, vy: 0, state: "wait" },
    checkpoint: { sprung: false, triggerX: 57.5 * TILE, tiles: [] },
    goal: { tx: 106, x: 106 * TILE, y: 10 * TILE, w: TILE, h: 3 * TILE }
  };
}

function makeEnemy(tx, type) {
  return {
    x: tx * TILE + 5, y: 11 * TILE, w: 26, h: 26,
    vx: type === "walker" ? -0.7 : -0.55, vy: 0,
    type, alive: true, jumped: false, squash: 0
  };
}

/* ---------------- Trạng thái game ---------------- */
const player = { x: 0, y: 0, w: 26, h: 32, vx: 0, vy: 0, face: 1, onGround: false, groundKey: null };
const state = {
  started: false,
  won: false,
  dying: 0,
  deaths: 0,
  frames: 0,
  runFrames: 0,
  deathCause: "generic",
  trapsHit: 0
};
const cam = { x: 0 };
const keys = {};

function resetPlayer() {
  player.x = 2 * TILE;
  player.y = 10 * TILE;
  player.vx = 0;
  player.vy = 0;
  player.face = 1;
  player.onGround = false;
  player.groundKey = null;
}

function tileSolid(tx, ty) {
  if (tx < 0) return true;
  if (ty < 0 || ty >= ROWS) return false;
  const k = tx + "," + ty;
  if (world.removed.has(k)) return false;
  if (world.solids.has(k)) return true;
  for (const b of world.spawnBlocks) if (b.active && b.tx === tx && b.ty === ty) return true;
  for (const f of world.fakeFloors) if (f.tx === tx && f.ty === ty) return f.state !== "falling" && f.state !== "gone";
  return false;
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/* ---------------- Cái chết & chiến thắng ---------------- */
const deathMessagesSeen = {};
function die(cause) {
  if (state.dying > 0 || state.won || !state.started) return;
  state.deathCause = cause || "generic";
  state.deaths += 1;
  state.dying = 42;
  player.vy = -9;
  player.vx = 0;
  Sound.play("death");
  const list = DEATH_MSGS[state.deathCause] || DEATH_MSGS.generic;
  const msg = list[Math.floor(Math.random() * list.length)];
  const el = document.getElementById("death-message");
  if (el) {
    el.innerHTML = '<span class="skull">💀</span><span>Lần chết thứ ' + state.deaths + ": " + msg + "</span>";
    el.classList.remove("pop");
    void el.offsetWidth;
    el.classList.add("pop");
  }
  const flash = document.getElementById("death-flash");
  if (flash) { flash.classList.remove("show"); void flash.offsetWidth; flash.classList.add("show"); }
  updateHUD();
}

function respawn() {
  world = buildWorld();
  resetPlayer();
  cam.x = 0;
  state.dying = 0;
}

function winGame() {
  if (state.won) return;
  state.won = true;
  Sound.play("win");
  document.getElementById("win-deaths").textContent = String(state.deaths);
  document.getElementById("win-time").textContent = fmtTime(state.runFrames);
  document.getElementById("win-overlay").hidden = false;
  updateHUD();
}

function fmtTime(frames) {
  const total = Math.floor(frames / 60);
  return String(Math.floor(total / 60)).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0");
}

/* ---------------- Cập nhật ---------------- */
function step() {
  if (!state.started || state.won) return;
  state.frames += 1;
  if (state.dying > 0) {
    state.dying -= 1;
    player.y += player.vy;
    player.vy += 0.5;
    if (state.dying === 0) respawn();
    return;
  }
  state.runFrames += 1;

  stepPlayer();
  stepEnemies();
  stepTraps();
  stepPlatform();
  stepLeapers();

  // Rơi xuống vực
  if (player.y > ROWS * TILE + 60) {
    const inCheckpointPit = world.checkpoint.sprung && player.x > 56 * TILE && player.x < 63 * TILE;
    die(inCheckpointPit ? "checkpoint" : "pit");
  }
  // Lá cờ đầu tiên KHÔNG PHẢI đích
  if (!world.fakeGoal.touched && overlap(player, world.fakeGoal)) {
    world.fakeGoal.touched = true;
    die("fakegoal");
  }
  // Chạm cờ đích
  if (overlap(player, world.goal)) winGame();

  cam.x = Math.max(0, Math.min(LEVEL_W - VIEW_W, player.x + player.w / 2 - 320));
}

function stepPlayer() {
  const left = keys.ArrowLeft || keys.KeyA;
  const right = keys.ArrowRight || keys.KeyD;
  const jump = keys.Space || keys.ArrowUp || keys.KeyW;

  if (left) { player.vx = Math.max(player.vx - 0.55, -MOVE_SPEED); player.face = -1; }
  if (right) { player.vx = Math.min(player.vx + 0.55, MOVE_SPEED); player.face = 1; }
  if (!left && !right) {
    player.vx *= player.onGround ? 0.7 : 0.94;
    if (Math.abs(player.vx) < 0.05) player.vx = 0;
  }

  if (jump && !player.jumpHeld && player.onGround) {
    player.vy = JUMP_VEL;
    player.onGround = false;
    Sound.play("jump");
  }
  if (!jump && player.jumpHeld && player.vy < -4.5) player.vy = -4.5; // nhả sớm = nhảy thấp
  player.jumpHeld = Boolean(jump);

  player.vy = Math.min(player.vy + GRAV, 15);

  // --- Trục X ---
  player.x += player.vx;
  if (player.vx > 0) {
    const tx = Math.floor((player.x + player.w) / TILE);
    for (let ty = Math.floor(player.y / TILE); ty <= Math.floor((player.y + player.h - 1) / TILE); ty += 1) {
      if (tileSolid(tx, ty)) { player.x = tx * TILE - player.w - 0.01; player.vx = 0; break; }
    }
  } else if (player.vx < 0) {
    const tx = Math.floor(player.x / TILE);
    for (let ty = Math.floor(player.y / TILE); ty <= Math.floor((player.y + player.h - 1) / TILE); ty += 1) {
      if (tileSolid(tx, ty)) { player.x = (tx + 1) * TILE + 0.01; player.vx = 0; break; }
    }
  }
  if (player.x < 0) player.x = 0;

  // --- Trục Y ---
  const wasGround = player.onGround;
  player.onGround = false;
  player.y += player.vy;
  const x1 = Math.floor((player.x + 2) / TILE);
  const x2 = Math.floor((player.x + player.w - 2) / TILE);
  if (player.vy > 0) {
    const ty = Math.floor((player.y + player.h) / TILE);
    for (let tx = x1; tx <= x2; tx += 1) {
      if (tileSolid(tx, ty)) {
        player.y = ty * TILE - player.h;
        player.vy = 0;
        player.onGround = true;
        player.groundKey = tx + "," + ty;
        onLand(tx, ty);
        break;
      }
    }
  } else if (player.vy < 0) {
    const ty = Math.floor(player.y / TILE);
    for (let tx = x1; tx <= x2; tx += 1) {
      if (tileSolid(tx, ty)) {
        player.y = (ty + 1) * TILE + 0.01;
        player.vy = 0;
        onHeadBump(tx, ty);
        break;
      }
    }
  }

  // Khối đá rơi: đứng lên được
  for (const b of world.dropBlocks) {
    if (b.state !== "landed") continue;
    if (player.vy >= 0 && overlap(player, b)) {
      player.y = b.y - player.h;
      player.vy = 0;
      player.onGround = true;
    }
  }
  // Sàn di động
  const plat = world.platform;
  if (player.vy >= 0 && player.y + player.h >= plat.y && player.y + player.h <= plat.y + 20 &&
      player.x + player.w > plat.x && player.x < plat.x + plat.w) {
    player.y = plat.y - player.h;
    player.vy = 0;
    player.onGround = true;
    player.onPlatform = true;
  } else {
    player.onPlatform = false;
  }
  if (wasGround && !player.onGround && player.vy === 0) player.vy = 0.1;
}

function onLand(tx, ty) {
  const k = tx + "," + ty;
  for (const f of world.fakeFloors) {
    if (f.tx === tx && f.ty === ty && f.state === "idle") { f.state = "shaking"; f.timer = 7; }
  }
  for (const s of world.fakeSpikes) {
    if (s.tx === tx && s.ty === ty) { die("fakespike"); return; }
  }
  if (world.spikeTiles.has(k)) die("spikes");
}

function onHeadBump(tx, ty) {
  const k = tx + "," + ty;
  const q = world.qblocks.get(k);
  if (q && !q.used) {
    q.used = true;
    Sound.play("trap");
    state.trapsHit += 1;
    const e = makeEnemy(tx, "walker");
    e.x = tx * TILE + 5;
    e.y = (ty - 2) * TILE;
    e.vy = -2;
    world.enemies.push(e);
    const el = document.getElementById("death-message");
    if (el) el.innerHTML = '<span class="skull">❓</span><span>Khối ? này không có xu đâu. Nó có răng đấy.</span>';
  } else {
    Sound.play("bump");
  }
}

function stepEnemies() {
  for (const e of world.enemies) {
    if (!e.alive) continue;
    if (e.squash > 0) { e.squash -= 1; if (e.squash === 0) e.alive = false; continue; }

    if (e.type === "jumper" && !e.jumped && Math.abs(player.x - e.x) < 3.2 * TILE && e.vy === 0 && state.dying === 0) {
      e.vy = -16.5;
      e.jumped = true;
      e.vx = player.x > e.x ? 1.5 : -1.5;
      Sound.play("trap");
    }

    e.vy = Math.min(e.vy + GRAV, 14);
    e.x += e.vx;
    const aheadTx = Math.floor((e.vx > 0 ? e.x + e.w : e.x) / TILE);
    const midTy = Math.floor((e.y + e.h / 2) / TILE);
    if (tileSolid(aheadTx, midTy)) { e.x -= e.vx; e.vx *= -1; }
    e.y += e.vy;
    if (e.vy > 0) {
      const feetTy = Math.floor((e.y + e.h) / TILE);
      const cx = Math.floor((e.x + e.w / 2) / TILE);
      if (tileSolid(cx, feetTy)) { e.y = feetTy * TILE - e.h; e.vy = 0; }
    } else if (e.vy < 0) {
      const headTy = Math.floor(e.y / TILE);
      const cx = Math.floor((e.x + e.w / 2) / TILE);
      if (tileSolid(cx, headTy)) { e.y = (headTy + 1) * TILE + 0.01; e.vy = 0; }
    }
    if (e.y > ROWS * TILE + 120) { e.alive = false; continue; }

    // Va chạm với người chơi
    if (state.dying === 0 && overlap(player, e)) {
      const stomping = player.vy > 0.5 && (player.y + player.h) - e.y < 18;
      if (stomping) {
        e.squash = 12;
        player.vy = -8;
        Sound.play("stomp");
      } else {
        die("enemy");
      }
    }
  }
}

function stepTraps() {
  // Sàn giả
  for (const f of world.fakeFloors) {
    if (f.state === "shaking") {
      f.timer -= 1;
      if (f.timer <= 0) { f.state = "falling"; f.vy = 0; Sound.play("trap"); }
    } else if (f.state === "falling") {
      f.vy = Math.min(f.vy + 0.8, 11);
      f.dy += f.vy;
      if (f.dy > 220) f.state = "gone";
    }
  }
  // Khối ẩn trên đầu
  for (const b of world.spawnBlocks) {
    if (!b.active && player.x + player.w > b.triggerX) {
      b.active = true;
      state.trapsHit += 1;
      Sound.play("trap");
      const rect = { x: b.tx * TILE, y: b.ty * TILE, w: TILE, h: TILE };
      if (overlap(player, rect)) {
        player.y = rect.y + rect.h + 0.01;
        player.vy = 1;
        const el = document.getElementById("death-message");
        if (el) el.innerHTML = '<span class="skull">🧱</span><span>Có cái gì đó vừa mọc ra trên đầu bạn ấy.</span>';
      }
    }
  }
  // Khối đá rơi
  for (const b of world.dropBlocks) {
    if (b.state === "hang") {
      const pcx = player.x + player.w / 2;
      if (pcx > b.x - 8 && pcx < b.x + b.w + 8) { b.state = "falling"; Sound.play("trap"); }
    } else if (b.state === "falling") {
      b.vy = Math.min(b.vy + 0.7, 13);
      b.y += b.vy;
      if (state.dying === 0 && b.vy > 3 && overlap(player, b)) { die("dropblock"); return; }
      const floorY = 13 * TILE - b.h;
      if (b.y >= floorY) { b.y = floorY; b.state = "landed"; }
    }
  }
  // Lò xo
  for (const s of world.springs) {
    const rect = { x: s.tx * TILE, y: s.ty * TILE + 16, w: TILE, h: 20 };
    if (player.vy >= 0 && overlap(player, rect)) {
      player.vy = -19.5;
      player.onGround = false;
      Sound.play("boing");
    }
  }
  // Gai trồi lên
  for (const s of world.riseSpikes) {
    if (!s.risen && Math.abs((player.x + player.w / 2) - (s.tx * TILE + TILE / 2)) < 2.3 * TILE) {
      s.risen = true;
      Sound.play("trap");
    }
    if (s.risen && s.progress < 1) s.progress = Math.min(1, s.progress + 0.07);
    if (s.progress > 0.45 && state.dying === 0) {
      const rect = { x: s.tx * TILE + 5, y: 13 * TILE - 30 * s.progress, w: TILE - 10, h: 30 * s.progress };
      if (overlap(player, rect)) die("spikes");
    }
  }
  // Gai cố định
  if (state.dying === 0) {
    for (const k of world.spikeTiles) {
      const [tx, ty] = k.split(",").map(Number);
      const rect = { x: tx * TILE + 5, y: ty * TILE + 12, w: TILE - 10, h: TILE - 12 };
      if (overlap(player, rect)) { die("spikes"); return; }
    }
  }
  // Cờ checkpoint giả
  const cp = world.checkpoint;
  if (!cp.sprung && player.x + player.w > cp.triggerX) {
    cp.sprung = true;
    state.trapsHit += 1;
    Sound.play("trap");
    for (let tx = 58; tx <= 60; tx += 1) { world.removed.add(tx + ",13"); world.removed.add(tx + ",14"); }
    const el = document.getElementById("death-message");
    if (el) el.innerHTML = '<span class="skull">⚑</span><span>CHECKPOINT... sập rồi. Ai lại tin cờ đỏ chứ!</span>';
  }
}

function stepLeapers() {
  for (const l of world.leapers) {
    if (l.state === "gone") continue;
    if (l.state === "wait") {
      if (player.x + player.w > l.x - 14 && player.y + player.h < 13 * TILE) {
        l.state = "up";
        l.vy = -16.5;
        Sound.play("trap");
      }
      continue;
    }
    l.vy = Math.min(l.vy + GRAV, 14);
    l.y += l.vy;
    if (state.dying === 0 && overlap(player, l)) { die("enemy"); return; }
    if (l.y > 13 * TILE + 60) l.state = "gone";
  }
}

function stepPlatform() {
  const p = world.platform;
  if (p.state === "wait") {
    if (player.onPlatform) p.state = "move";
    return;
  }
  if (p.state === "move") {
    const oldX = p.x;
    p.x += 1.15;
    if (player.onPlatform) player.x += p.x - oldX;
    if (p.x >= 71 * TILE) { p.state = "drop"; Sound.play("trap"); }
  } else if (p.state === "drop") {
    p.vy = Math.min(p.vy + 0.55, 10);
    p.y += p.vy;
  }
}

/* ---------------- Vẽ ---------------- */
function render() {
  if (!ctx) return;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  // Bầu trời
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, "#6ec1f5");
  sky.addColorStop(0.7, "#a8dcfb");
  sky.addColorStop(1, "#d8f3ff");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Mây parallax
  ctx.fillStyle = "rgba(255,255,255,.9)";
  for (let i = 0; i < 7; i += 1) {
    const cx = ((i * 340 - cam.x * 0.35) % (VIEW_W + 240) + VIEW_W + 240) % (VIEW_W + 240) - 120;
    drawCloud(cx, 52 + (i % 3) * 34, 0.8 + (i % 3) * 0.22);
  }
  // Đồi xa
  ctx.fillStyle = "#8fd07a";
  ctx.beginPath();
  ctx.moveTo(0, VIEW_H);
  for (let x = 0; x <= VIEW_W; x += 40) {
    const wx = x + cam.x * 0.55;
    ctx.lineTo(x, 452 - Math.sin(wx * 0.006) * 26 - Math.sin(wx * 0.017) * 9);
  }
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(-Math.round(cam.x), 0);
  drawTiles();
  drawGoal();
  drawCheckpointFlag();
  drawSprings();
  drawPlatform();
  drawEnemies();
  drawCat();
  ctx.restore();

  // Đếm bẫy đã kích hoạt
  const trapEl = document.getElementById("trap-count");
  if (trapEl && trapEl.textContent !== String(state.trapsHit)) trapEl.textContent = String(state.trapsHit);
}

function drawCloud(x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 42 * s, 17 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 28 * s, y + 5 * s, 26 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 30 * s, y + 5 * s, 28 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function tileKind(tx, ty) {
  const k = tx + "," + ty;
  if (world.qblocks.has(k)) return world.qblocks.get(k).used ? "used" : "q";
  return "block";
}

function drawTiles() {
  const startTx = Math.max(0, Math.floor(cam.x / TILE) - 1);
  const endTx = Math.min(LEVEL_TILES - 1, Math.ceil((cam.x + VIEW_W) / TILE) + 1);
  for (let tx = startTx; tx <= endTx; tx += 1) {
    for (let ty = 0; ty < ROWS; ty += 1) {
      const k = tx + "," + ty;
      if (!world.solids.has(k) || world.removed.has(k)) continue;
      const x = tx * TILE;
      const y = ty * TILE;
      const kind = tileKind(tx, ty);
      if (kind === "q") {
        ctx.fillStyle = "#f5a623";
        roundRect(x + 2, y + 2, TILE - 4, TILE - 4, 6); ctx.fill();
        ctx.fillStyle = "#7a4a00";
        ctx.font = "800 21px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("?", x + TILE / 2, y + 26);
      } else if (kind === "used") {
        ctx.fillStyle = "#9a6a3d";
        roundRect(x + 2, y + 2, TILE - 4, TILE - 4, 5); ctx.fill();
        ctx.fillStyle = "rgba(0,0,0,.18)";
        ctx.fillRect(x + 7, y + 15, TILE - 14, 3);
      } else {
        const above = tileSolid(tx, ty - 1);
        ctx.fillStyle = "#8a5a33";
        ctx.fillRect(x, y, TILE, TILE);
        ctx.fillStyle = "rgba(0,0,0,.16)";
        ctx.fillRect(x, y + TILE - 7, TILE, 4);
        ctx.fillRect(x + 4, y + 10, 5, 5);
        ctx.fillRect(x + 22, y + 20, 6, 5);
        if (!above) {
          ctx.fillStyle = "#43b34d";
          ctx.fillRect(x, y, TILE, 10);
          ctx.fillStyle = "#5cc863";
          ctx.fillRect(x, y, TILE, 5);
        }
      }
    }
  }
  // Sàn giả (vẽ y hệt sàn thật — đó là cái bẫy)
  for (const f of world.fakeFloors) {
    if (f.state === "gone") continue;
    const x = f.tx * TILE + (f.state === "shaking" ? (state.frames % 2 ? 1 : -1) : 0);
    const y = f.ty * TILE + f.dy;
    ctx.fillStyle = "#8a5a33";
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#43b34d";
    ctx.fillRect(x, y, TILE, 10);
    ctx.fillStyle = "#5cc863";
    ctx.fillRect(x, y, TILE, 5);
  }
  // Gai cố định
  for (const k of world.spikeTiles) {
    const [tx, ty] = k.split(",").map(Number);
    drawSpikes(tx * TILE, (ty + 1) * TILE, 1);
  }
  // Gai trồi
  for (const s of world.riseSpikes) {
    if (s.progress > 0) drawSpikes(s.tx * TILE, 13 * TILE, s.progress);
  }
  // Khối đá rơi / treo
  for (const b of world.dropBlocks) {
    ctx.fillStyle = b.state === "hang" ? "#8b93a5" : "#6e7587";
    roundRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2, 4); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.35)";
    ctx.beginPath();
    ctx.moveTo(b.x + 8, b.y + 7);
    ctx.lineTo(b.x + 17, b.y + 18);
    ctx.lineTo(b.x + 12, b.y + 29);
    ctx.stroke();
  }
}

function drawSpikes(x, groundY, scale) {
  const h = 26 * scale;
  ctx.fillStyle = "#cfd6e4";
  for (let i = 0; i < 3; i += 1) {
    const sx = x + i * 12;
    ctx.beginPath();
    ctx.moveTo(sx, groundY);
    ctx.lineTo(sx + 6, groundY - h);
    ctx.lineTo(sx + 12, groundY);
    ctx.closePath();
    ctx.fill();
  }
}

function drawGoal() {
  drawFlagAt(world.fakeGoal.x, world.fakeGoal.y, world.fakeGoal.touched);
  drawFlagAt(world.goal.x, world.goal.y, false);
}

function drawFlagAt(x, y, fallen) {
  const h = 3 * TILE;
  ctx.save();
  if (fallen) {
    ctx.translate(x + 17, y + h);
    ctx.rotate(1.35);
    ctx.translate(-(x + 17), -(y + h));
  }
  ctx.fillStyle = "#e8eef7";
  ctx.fillRect(x + 15, y, 5, h);
  ctx.fillStyle = fallen ? "#9aa3b5" : "#ffd23f";
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 4);
  ctx.lineTo(x + 52, y + 15);
  ctx.lineTo(x + 20, y + 27);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#22304a";
  ctx.font = "13px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("★", x + 30, y + 18);
  ctx.fillStyle = "#39c26d";
  roundRect(x - 4, y + h - 8, 44, 10, 4); ctx.fill();
  ctx.restore();
}

function drawCheckpointFlag() {
  const cp = world.checkpoint;
  const x = 59 * TILE + 16;
  const topY = 10 * TILE;
  const baseY = 13 * TILE;
  ctx.save();
  if (cp.sprung) {
    ctx.translate(x, baseY);
    ctx.rotate(1.25);
    ctx.translate(-x, -baseY);
  }
  ctx.fillStyle = "#e8eef7";
  ctx.fillRect(x, topY, 4, baseY - topY);
  ctx.fillStyle = cp.sprung ? "#9aa3b5" : "#ef3e4a";
  ctx.beginPath();
  ctx.moveTo(x + 4, topY + 3);
  ctx.lineTo(x + 34, topY + 11);
  ctx.lineTo(x + 4, topY + 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSprings() {
  for (const s of world.springs) {
    const x = s.tx * TILE;
    const y = s.ty * TILE;
    ctx.fillStyle = "#ef3e4a";
    roundRect(x + 2, y + 22, TILE - 4, 12, 4); ctx.fill();
    ctx.strokeStyle = "#22304a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 24);
    ctx.lineTo(x + 26, y + 16);
    ctx.lineTo(x + 8, y + 9);
    ctx.stroke();
    ctx.lineWidth = 1;
  }
}

function drawPlatform() {
  const p = world.platform;
  ctx.fillStyle = "#a9743a";
  roundRect(p.x, p.y, p.w, p.h, 5); ctx.fill();
  ctx.fillStyle = "#c98d4e";
  ctx.fillRect(p.x, p.y, p.w, 5);
  ctx.fillStyle = "rgba(0,0,0,.25)";
  ctx.fillRect(p.x + 12, p.y + 8, 4, 4);
  ctx.fillRect(p.x + p.w - 18, p.y + 8, 4, 4);
}

function drawEnemies() {
  const leapersUp = world.leapers.filter((l) => l.state === "up");
  for (const e of world.enemies.concat(leapersUp)) {
    if (!e.alive) continue;
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2;
    const squashY = e.squash > 0 ? 0.45 : 1;
    ctx.save();
    ctx.translate(cx, e.y + e.h);
    ctx.scale(1, squashY);
    ctx.fillStyle = e.type === "jumper" ? "#4a3226" : "#3a3f4a";
    ctx.beginPath();
    ctx.ellipse(0, -e.h / 2, e.w / 2, e.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(-6, -e.h / 2 - 2, 4.6, 5.6, 0, 0, Math.PI * 2);
    ctx.ellipse(6, -e.h / 2 - 2, 4.6, 5.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#14181f";
    const look = player.x > e.x ? 1.6 : -1.6;
    ctx.beginPath();
    ctx.ellipse(-6 + look, -e.h / 2 - 2, 2.1, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(6 + look, -e.h / 2 - 2, 2.1, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawCat() {
  const cx = player.x + player.w / 2;
  const base = player.y + player.h;
  const runPhase = state.frames * 0.35;
  const moving = Math.abs(player.vx) > 0.4 && player.onGround;
  const dead = state.dying > 0;
  ctx.save();
  ctx.translate(cx, base);
  ctx.scale(player.face, 1);
  if (dead) ctx.rotate(state.dying * 0.16);
  // Đuôi
  ctx.strokeStyle = "#f4f6f8";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-10, -12);
  ctx.quadraticCurveTo(-20, -18 + Math.sin(state.frames * 0.12) * 3, -17, -27);
  ctx.stroke();
  ctx.lineWidth = 1;
  // Chân
  ctx.fillStyle = "#e8ecf1";
  const legA = moving ? Math.sin(runPhase) * 5 : 0;
  ctx.fillRect(-9 + legA, -7, 6, 7);
  ctx.fillRect(3 - legA, -7, 6, 7);
  // Thân
  ctx.fillStyle = "#fbfcfe";
  ctx.beginPath();
  ctx.ellipse(0, -15, 14, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#c7cfda";
  ctx.stroke();
  // Đầu
  ctx.beginPath();
  ctx.ellipse(3, -29, 11.5, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Tai
  ctx.beginPath();
  ctx.moveTo(-6, -36); ctx.lineTo(-4, -45); ctx.lineTo(1, -38); ctx.closePath();
  ctx.moveTo(6, -38); ctx.lineTo(11, -45); ctx.lineTo(12, -35); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffb3c1";
  ctx.beginPath();
  ctx.moveTo(-4.4, -37.4); ctx.lineTo(-3.6, -42); ctx.lineTo(-0.4, -37.8); ctx.closePath();
  ctx.moveTo(7.4, -37.8); ctx.lineTo(10.4, -42); ctx.lineTo(11, -36.6); ctx.closePath();
  ctx.fill();
  // Mắt & râu
  ctx.fillStyle = "#22304a";
  if (dead) {
    ctx.font = "800 8px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("×", 0, -26);
    ctx.fillText("×", 8, -26);
  } else {
    ctx.beginPath();
    ctx.ellipse(0, -29, 1.5, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(8, -29, 1.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#ff8fab";
  ctx.beginPath();
  ctx.ellipse(5, -24.4, 1.7, 1.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#9aa7ba";
  ctx.beginPath();
  ctx.moveTo(10, -25); ctx.lineTo(17, -26);
  ctx.moveTo(10, -23); ctx.lineTo(17, -21.6);
  ctx.stroke();
  ctx.restore();
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/* ---------------- HUD ---------------- */
function rageFace(deaths) {
  if (deaths >= 15) return "💀";
  if (deaths >= 10) return "🤬";
  if (deaths >= 6) return "😾";
  if (deaths >= 3) return "😼";
  return "😺";
}
function updateHUD() {
  const dc = document.getElementById("death-count");
  if (dc) dc.textContent = String(state.deaths);
  const rb = document.getElementById("rage-bar-fill");
  if (rb) rb.style.width = Math.min(100, state.deaths * 6) + "%";
  const rf = document.getElementById("rage-face");
  if (rf) rf.textContent = rageFace(state.deaths);
  const td = document.getElementById("time-display");
  if (td) td.textContent = fmtTime(state.runFrames);
  const tc = document.getElementById("trap-count");
  if (tc) tc.textContent = String(state.trapsHit);
}

/* ---------------- Vòng lặp chính ---------------- */
let lastTs = 0;
let accumulator = 0;
function loop(ts) {
  requestAnimationFrame(loop);
  if (!lastTs) lastTs = ts;
  let dt = (ts - lastTs) / 1000;
  lastTs = ts;
  if (dt > 0.25) dt = 0.25;
  accumulator += dt;
  let steps = 0;
  while (accumulator >= 1 / 60 && steps < 4) {
    step();
    accumulator -= 1 / 60;
    steps += 1;
  }
  render();
  if (state.frames % 20 === 0) updateHUD();
}

/* ---------------- Khởi động ---------------- */
function startGame() {
  Sound.ensure();
  world = buildWorld();
  resetPlayer();
  state.started = true;
  state.won = false;
  state.dying = 0;
  state.runFrames = 0;
  cam.x = 0;
  const startOverlay = document.getElementById("start-overlay");
  if (startOverlay) startOverlay.hidden = true;
  const winOverlay = document.getElementById("win-overlay");
  if (winOverlay) winOverlay.hidden = true;
  updateHUD();
}

function fullRestart() {
  state.deaths = 0;
  state.trapsHit = 0;
  startGame();
  const el = document.getElementById("death-message");
  if (el) el.innerHTML = '<span class="skull">🐱</span><span>Làm lại từ đầu. Lần này cẩn thận... chắc thế.</span>';
}

function init() {
  world = buildWorld();
  resetPlayer();

  window.addEventListener("keydown", (event) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(event.code)) event.preventDefault();
    keys[event.code] = true;
    if (event.code === "KeyR" && state.started && !state.won) {
      die("generic");
      const el = document.getElementById("death-message");
      if (el) el.innerHTML = '<span class="skull">💀</span><span>Tự bấm R cũng tính là chết nhé. Cay chưa?</span>';
    }
  });
  window.addEventListener("keyup", (event) => { keys[event.code] = false; });

  document.querySelectorAll(".touch-btn").forEach((btn) => {
    const code = btn.dataset.key;
    const on = (e) => { e.preventDefault(); keys[code] = true; };
    const off = (e) => { e.preventDefault(); keys[code] = false; };
    btn.addEventListener("pointerdown", on);
    btn.addEventListener("pointerup", off);
    btn.addEventListener("pointerleave", off);
    btn.addEventListener("pointercancel", off);
  });

  const bind = (id, event, handler) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(event, handler);
  };
  bind("start-btn", "click", startGame);
  bind("win-restart", "click", fullRestart);
  bind("restart-btn", "click", fullRestart);
  bind("sound-btn", "click", () => {
    Sound.ensure();
    Sound.muted = !Sound.muted;
    const btn = document.getElementById("sound-btn");
    if (btn) btn.textContent = Sound.muted ? "🔇 Tắt tiếng" : "🔊 Âm thanh";
  });
  window.addEventListener("pointerdown", () => Sound.ensure());

  updateHUD();
  startGame();
  requestAnimationFrame(loop);
}

document.addEventListener("DOMContentLoaded", init);

/* ---------------- API kiểm thử ---------------- */
window.__game = {
  player,
  getState: () => state,
  getWorld: () => world,
  tick: (n) => { const count = n || 1; for (let i = 0; i < count; i += 1) step(); },
  setKey: (code, down) => { keys[code] = Boolean(down); },
  warp: (tx, ty) => { player.x = tx * TILE; player.y = ty * TILE; player.vx = 0; player.vy = 0; },
  start: startGame,
  getDeaths: () => state.deaths
};
