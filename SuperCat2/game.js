/* ============================================================
   SYOBON ACTION — Cat Mario Recreation
   Pure JavaScript + Canvas · Không framework · Chạy offline
   ============================================================ */
"use strict";

/* ================= Canvas & hằng số ================= */
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const TILE = 36;
const ROWS = 15;
const VIEW_W = 960;
const VIEW_H = 540;
const GRAV = 0.62;
const MAXFALL = 14.5;
const MAXSPEED = 4.3;
const JUMP_VEL = -14.2;

/* ================= Âm thanh ================= */
const Sound = {
  ctx: null,
  muted: false,
  ensure() {
    if (!this.ctx) {
      const Engine = window.AudioContext || window.webkitAudioContext;
      if (!Engine) return null;
      try { this.ctx = new Engine(); } catch (e) { return null; }
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  },
  tone(freq, dur, type, vol, delay, slideTo) {
    if (!this.ctx || this.muted) return;
    try {
      const t = this.ctx.currentTime + (delay || 0);
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type || "square";
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.07, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.ctx.destination);
      o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { /* bỏ qua */ }
  },
  noise(dur, vol) {
    if (!this.ctx || this.muted) return;
    try {
      const c = this.ctx;
      const len = Math.max(1, Math.floor(c.sampleRate * dur));
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource();
      const g = c.createGain();
      src.buffer = buf;
      g.gain.setValueAtTime(vol || 0.08, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
      src.connect(g); g.connect(c.destination);
      src.start(); src.stop(c.currentTime + dur + 0.03);
    } catch (e) { /* bỏ qua */ }
  },
  play(name) {
    if (this.muted || !this.ensure()) return;
    if (name === "jump") this.tone(300, 0.16, "square", 0.055, 0, 720);
    else if (name === "bump") this.tone(150, 0.07, "square", 0.07);
    else if (name === "trap") { this.tone(920, 0.14, "sawtooth", 0.05, 0, 180); this.noise(0.1, 0.04); }
    else if (name === "stomp") this.tone(420, 0.1, "square", 0.07, 0, 110);
    else if (name === "spring") this.tone(180, 0.22, "square", 0.06, 0, 980);
    else if (name === "death") {
      this.tone(620, 0.5, "square", 0.075, 0, 60);
      this.tone(310, 0.42, "triangle", 0.06, 0.08, 50);
      this.noise(0.25, 0.05);
    }
    else if (name === "clear") [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.15, "square", 0.065, i * 0.1));
    else if (name === "win") [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => this.tone(f, 0.22, "square", 0.065, i * 0.13));
  }
};

/* Nhạc nền chiptune: vui nhộn nhưng hơi... ám */
const Music = {
  timer: null,
  step: 0,
  playing: false,
  melody: [
    659, 0, 659, 0, 659, 0, 523, 659, 784, 0, 392, 0, 523, 0, 392, 0,
    440, 0, 440, 494, 494, 466, 440, 0, 392, 659, 784, 880, 698, 784, 659, 0,
    523, 587, 494, 0, 523, 0, 392, 0, 440, 0, 440, 494, 494, 466, 440, 0,
    392, 659, 784, 880, 698, 784, 659, 587, 523, 0, 587, 494, 523, 0, 0, 0
  ],
  bass: [
    131, 0, 196, 0, 131, 0, 196, 0, 110, 0, 165, 0, 110, 0, 165, 0,
    175, 0, 131, 0, 196, 0, 131, 0, 196, 0, 147, 0, 196, 0, 0, 0
  ],
  start() {
    if (this.timer || Sound.muted) return;
    Sound.ensure();
    this.playing = true;
    this.timer = setInterval(() => {
      if (Sound.muted || !Sound.ctx) return;
      const i = this.step % this.melody.length;
      const f = this.melody[i];
      if (f) Sound.tone(f, 0.13, "square", 0.032);
      if (this.step % 2 === 0) {
        const b = this.bass[(this.step / 2) % this.bass.length];
        if (b) Sound.tone(b, 0.16, "triangle", 0.045);
      }
      this.step += 1;
    }, 138);
  },
  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.playing = false;
  }
};

/* ================= Sprites (pixel art) ================= */
const PAL = { "#": "#232733", "W": "#ffffff", "P": "#ff9fb2" };
const CAT_BODY = [
  ".#..........#.",
  "#WW#......#WW#",
  "#WWW#....#WWW#",
  "#WWWW####WWWW#",
  "#WWWWWWWWWWWW#",
  "#WW#WWWWWW#WW#",
  "#WWWWWWWWWWWW#",
  ".#WWWWPPWWWW#.",
  "..#WWWWWWWW#..",
  "...WWWWWWWW...",
  "...WWWWWWWW...",
  "...WWWWWWWW..."
];
const CAT_LEGS_IDLE = [
  "..WWWW....WWWW",
  "..WWWW....WWWW",
  "..WWWW....WWWW",
  "..####....####"
];
const CAT_LEGS_RUN1 = [
  "..WWWW...WWWW.",
  "..WWWW....WWWW",
  ".WWWW......WWW",
  ".###........##"
];
const CAT_LEGS_RUN2 = [
  "....WWWWWWWW..",
  ".....WWWWWW...",
  ".....WW..WW...",
  "....###...###."
];
const CAT_LEGS_JUMP = [
  "...WWWWWWWW...",
  "....WWWWWW....",
  ".....######...",
  ".............."
];
const CAT_IDLE = CAT_BODY.concat(CAT_LEGS_IDLE);
const CAT_RUN1 = CAT_BODY.concat(CAT_LEGS_RUN1);
const CAT_RUN2 = CAT_BODY.concat(CAT_LEGS_RUN2);
const CAT_JUMP = CAT_BODY.concat(CAT_LEGS_JUMP);

const BLOB = [
  "...######...",
  ".#WWWWWWWW#.",
  "#WWWWWWWWWW#",
  "#WW##WW##WW#",
  "#WWWWWWWWWW#",
  "#WWWWPPWWWW#",
  ".#WWWWWWWW#.",
  "..########..",
  "...##..##..."
];
const CLOUD = [
  ".....######.....",
  "...##WWWWWW##...",
  ".#WWWWWWWWWWWW#.",
  "#WW#WWWWWWWW#WW#",
  "#WWWWWWWWWWWWWW#",
  ".#WWWWWWWWWWWW#.",
  "..############.."
];

function drawSprite(map, x, y, scale, flip) {
  const s = scale || 3;
  ctx.save();
  if (flip) {
    ctx.translate(x + map[0].length * s, y);
    ctx.scale(-1, 1);
    x = 0; y = 0;
  }
  for (let r = 0; r < map.length; r++) {
    const row = map[r];
    for (let c = 0; c < row.length; c++) {
      const col = PAL[row[c]];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x + c * s, y + r * s, s, s);
    }
  }
  ctx.restore();
}

<<<<<<< HEAD
/* ================= Trạng thái & input ================= */
const game = {
  screen: "title", // title | playing | paused | levelclear | allclear
  level: 1,
=======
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
>>>>>>> 4adfef69d4f9d41d59495a8f36d239d7cc40afc6
  deaths: 0,
  frames: 0,
  runFrames: 0,
  dying: 0,
  clearTimer: 0,
  started: false
};
const player = { x: 0, y: 0, w: 24, h: 32, vx: 0, vy: 0, face: 1, onGround: false, jumpHeld: false, coyote: 0 };
const cam = { x: 0 };
const keys = {};
let world = null;

function setKey(code, down) { keys[code] = Boolean(down); }
window.addEventListener("keydown", (e) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) e.preventDefault();
  if (e.code === "KeyM") { toggleMute(); return; }
  if (e.code === "Escape" && (game.screen === "playing" || game.screen === "paused")) { togglePause(); return; }
  if (e.code === "KeyR" && game.screen === "playing") { respawnLevel(false); return; }
  if ((e.code === "Space" || e.code === "Enter") && game.dying > 14) game.dying = Math.min(game.dying, 3);
  keys[e.code] = true;
});
window.addEventListener("keyup", (e) => { keys[e.code] = false; });

/* ================= Xây dựng màn chơi ================= */
function baseWorld(theme, width) {
  return {
    theme, width,
    solids: new Set(), kind: new Map(), qblocks: new Map(),
    fakeFloors: [], vanish: [], dropBlocks: [], stalactites: [],
    riseSpikes: [], thorn: new Set(), lava: new Set(), springs: [],
    hidden: new Map(), fakeSpikeTiles: new Set(), enemies: [],
    crumbles: [], rainZones: [], platforms: [], fakeFlags: [], balls: [],
    goal: null, spawn: { x: 2 * TILE, y: 10 * TILE }
  };
}
function makeHelpers(w) {
  const K = (x, y) => x + "," + y;
  const H = {
    K,
    S(x, y, ww, hh, kind) {
      for (let i = 0; i < (ww || 1); i++) for (let j = 0; j < (hh || 1); j++) {
        w.solids.add(K(x + i, y + j));
        w.kind.set(K(x + i, y + j), kind || "ground");
      }
    },
    G(x1, x2) { H.S(x1, 13, x2 - x1 + 1, 2, "ground"); },
    Q(x, y) { w.qblocks.set(K(x, y), { used: false }); w.solids.add(K(x, y)); w.kind.set(K(x, y), "q"); },
    BRICK(x, y) { H.S(x, y, 1, 1, "brick"); },
    HARD(x, y, ww) { H.S(x, y, ww || 1, 1, "hard"); },
    PIPE(x, hgt) {
      const top = 13 - hgt;
      H.S(x, top, 2, 1, "pipeRim");
      H.S(x, top + 1, 2, hgt - 1, "pipe");
      return top;
    },
    FF(tx, ty, delay) { w.fakeFloors.push({ tx, ty, state: "idle", timer: 0, vy: 0, dy: 0, delay: delay || 9 }); },
    ENEMY(kind, tx, opts) {
      const e = Object.assign({
        kind, x: tx * TILE + 5, y: 11 * TILE, w: 26, h: 26,
        vx: kind === "walker" ? -0.7 : -0.5, vy: 0,
        alive: true, jumped: false, squash: 0, state: "idle", timer: 0, dir: -1
      }, opts || {});
      w.enemies.push(e);
      return e;
    }
  };
  return H;
}

function buildLevel(n) {
  if (n === 1) return buildLevel1();
  if (n === 2) return buildLevel2();
  if (n === 3) return buildLevel3();
  return buildLevel4();
}

function buildLevel1() {
  const w = baseWorld("sky", 100);
  const H = makeHelpers(w);
  H.G(0, 14);
  H.Q(8, 9);
  H.ENEMY("walker", 11);
  H.FF(16, 13); H.FF(17, 13);
  w.hidden.set("15,9", { tx: 15, ty: 9, revealed: false });
  H.G(19, 30);
  H.BRICK(22, 9); H.Q(23, 9); H.BRICK(24, 9);
  H.ENEMY("jumper", 26);
  H.HARD(31, 10);
  w.vanish.push({ tx: 33, ty: 10, gone: false });
  H.S(33, 10, 1, 1, "hard");
  H.G(36, 47);
  w.thorn.add("38,12"); w.thorn.add("39,12");
  H.PIPE(41, 3);
  w.enemies.push({ kind: "popper", pipeTx: 41, x: 41 * TILE + 23, y: 10 * TILE, w: 26, h: 26, vx: 0, vy: 0, alive: true, state: "hide", timer: 0, squash: 0 });
  w.riseSpikes.push({ tx: 44, progress: 0, risen: false });
  w.dropBlocks.push({ x: 45 * TILE, y: 4 * TILE, w: TILE, h: TILE, vy: 0, state: "hang" });
  w.crumbles.push({ started: false, tiles: [48, 49, 50, 51].map((tx, i) => ({ tx, ty: 13, state: "idle", timer: i * 7, vy: 0, dy: 0 })) });
  H.G(52, 63);
  w.enemies.push({ kind: "sleeper", x: 56 * TILE, y: 5 * TILE, w: 30, h: 26, vx: 0, vy: 0, alive: true, state: "sleep", squash: 0 });
  w.enemies.push({ kind: "rocket", x: 62 * TILE, y: 12 * TILE, w: 26, h: 26, vx: 0, vy: 0, alive: true, state: "idle", dir: -1, squash: 0 });
  H.S(64, 12, 1, 1, "hard");
  H.S(65, 11, 1, 2, "hard");
  H.S(66, 10, 1, 3, "hard");
  H.S(67, 9, 1, 4, "hard");
  H.S(68, 9, 5, 1, "hard");
  w.fakeSpikeTiles.add("70,9");
  H.G(73, 96);
  H.Q(76, 9);
  H.ENEMY("walker", 78);
  w.thorn.add("80,12");
  w.goal = { tx: 92, x: 92 * TILE, kind: "balls", state: "ready", timer: 0 };
  return w;
}

function buildLevel2() {
  const w = baseWorld("sky", 124);
  const H = makeHelpers(w);
  H.G(0, 12);
  H.Q(6, 9);
  H.ENEMY("walker", 10);
  H.S(14, 13, 1, 1, "hard");
  w.springs.push({ tx: 14, ty: 12 });
  H.S(16, 7, 7, 1, "hard");
  w.fakeSpikeTiles.add("19,7");
  H.G(23, 34);
  H.PIPE(28, 3);
  w.enemies.push({ kind: "popper", pipeTx: 28, x: 28 * TILE + 23, y: 10 * TILE, w: 26, h: 26, vx: 0, vy: 0, alive: true, state: "hide", timer: 0, squash: 0 });
  H.ENEMY("jumper", 31);
  H.HARD(36, 10);
  w.vanish.push({ tx: 38, ty: 10, gone: false });
  H.S(38, 10, 1, 1, "hard");
  H.HARD(40, 10);
  H.G(43, 58);
  w.rainZones.push({ x1: 44 * TILE, x2: 52 * TILE, timer: 0 });
  w.thorn.add("47,12");
  H.ENEMY("jumper", 50);
  w.fakeFlags.push({ tx: 56, x: 56 * TILE, y: 10 * TILE, w: TILE, h: 3 * TILE, touched: false });
  w.crumbles.push({ started: false, tiles: [59, 60, 61, 62].map((tx, i) => ({ tx, ty: 13, state: "idle", timer: i * 7, vy: 0, dy: 0 })) });
  H.G(63, 70);
  w.enemies.push({ kind: "rocket", x: 65 * TILE, y: 12 * TILE, w: 26, h: 26, vx: 0, vy: 0, alive: true, state: "idle", dir: -1, squash: 0 });
  w.enemies.push({ kind: "sleeper", x: 67 * TILE, y: 5 * TILE, w: 30, h: 26, vx: 0, vy: 0, alive: true, state: "sleep", squash: 0 });
  w.hidden.set("72,9", { tx: 72, ty: 9, revealed: false });
  H.G(74, 88);
  H.S(78, 12, 1, 1, "hard");
  H.S(79, 11, 1, 2, "hard");
  H.S(80, 10, 1, 3, "hard");
  H.S(81, 9, 1, 4, "hard");
  H.S(82, 8, 7, 1, "hard");
  w.dropBlocks.push({ x: 85 * TILE, y: 4 * TILE, w: TILE, h: TILE, vy: 0, state: "hang" });
  H.G(89, 122);
  H.ENEMY("walker", 93);
  H.Q(95, 9);
  H.ENEMY("walker", 98);
  w.riseSpikes.push({ tx: 100, progress: 0, risen: false });
  H.S(105, 12, 1, 1, "hard");
  H.S(106, 11, 1, 2, "hard");
  H.S(107, 10, 1, 3, "hard");
  H.S(108, 9, 1, 4, "hard");
  w.goal = { tx: 111, x: 111 * TILE, kind: "pit", state: "ready", timer: 0 };
  return w;
}

function buildLevel3() {
  const w = baseWorld("castle", 96);
  const H = makeHelpers(w);
  H.G(0, 12);
  H.ENEMY("walker", 9);
  for (let tx = 13; tx <= 17; tx++) { w.lava.add(tx + ",13"); w.lava.add(tx + ",14"); }
  H.G(18, 28);
  w.swords = [{ x: 23 * TILE + 18, y: 8 * TILE, len: 138, speed: 0.045, phase: 0 }];
  w.crumbles.push({ started: false, tiles: [29, 30, 31, 32, 33, 34].map((tx, i) => ({ tx, ty: 11, state: "idle", timer: i * 6, vy: 0, dy: 0 })) });
  for (let tx = 29; tx <= 34; tx++) { w.lava.add(tx + ",13"); w.lava.add(tx + ",14"); }
  H.G(35, 46);
  w.stalactites.push({ x: 38 * TILE + 6, y: 3 * TILE, w: 24, h: 34, vy: 0, state: "hang" });
  w.stalactites.push({ x: 41 * TILE + 6, y: 3 * TILE, w: 24, h: 34, vy: 0, state: "hang" });
  w.riseSpikes.push({ tx: 44, progress: 0, risen: false });
  H.HARD(47, 10);
  w.vanish.push({ tx: 49, ty: 10, gone: false });
  H.S(49, 10, 1, 1, "hard");
  H.G(52, 62);
  w.enemies.push({ kind: "sleeper", x: 55 * TILE, y: 5 * TILE, w: 30, h: 26, vx: 0, vy: 0, alive: true, state: "sleep", squash: 0 });
  w.swords.push({ x: 58 * TILE + 18, y: 8 * TILE, len: 138, speed: 0.055, phase: 2 });
  w.enemies.push({ kind: "rocket", x: 61 * TILE, y: 12 * TILE, w: 26, h: 26, vx: 0, vy: 0, alive: true, state: "idle", dir: -1, squash: 0 });
  for (let tx = 63; tx <= 67; tx++) { w.lava.add(tx + ",13"); w.lava.add(tx + ",14"); }
  w.platforms.push({ x: 63 * TILE, y: 10 * TILE, w: 3 * TILE, h: 14, vy: 0, state: "wait", endX: 66 * TILE });
  H.G(68, 95);
  H.Q(72, 9);
  w.thorn.add("74,12"); w.thorn.add("75,12");
  H.S(81, 12, 1, 1, "hard");
  H.S(82, 11, 1, 2, "hard");
  H.S(83, 10, 1, 3, "hard");
  w.fakeFlags.push({ tx: 85, x: 85 * TILE, y: 10 * TILE, w: TILE, h: 3 * TILE, touched: false });
  w.goal = { tx: 89, x: 89 * TILE, kind: "plain", state: "ready", timer: 0 };
  return w;
}

function buildLevel4() {
  const w = baseWorld("sky", 132);
  const H = makeHelpers(w);
  H.G(0, 12);
  H.Q(6, 9);
  H.ENEMY("jumper", 10);
  H.FF(14, 13); H.FF(15, 13);
  w.hidden.set("14,9", { tx: 14, ty: 9, revealed: false });
  H.G(17, 28);
  H.BRICK(20, 9); H.Q(21, 9); H.BRICK(22, 9);
  w.enemies.push({ kind: "rocket", x: 26 * TILE, y: 12 * TILE, w: 26, h: 26, vx: 0, vy: 0, alive: true, state: "idle", dir: -1, squash: 0 });
  w.vanish.push({ tx: 30, ty: 10, gone: false });
  H.S(30, 10, 1, 1, "hard");
  H.HARD(32, 10);
  H.G(34, 46);
  w.rainZones.push({ x1: 36 * TILE, x2: 44 * TILE, timer: 0 });
  w.thorn.add("39,12");
  w.enemies.push({ kind: "sleeper", x: 40 * TILE, y: 5 * TILE, w: 30, h: 26, vx: 0, vy: 0, alive: true, state: "sleep", squash: 0 });
  w.dropBlocks.push({ x: 42 * TILE, y: 4 * TILE, w: TILE, h: TILE, vy: 0, state: "hang" });
  H.S(48, 13, 1, 1, "hard");
  w.springs.push({ tx: 48, ty: 12 });
  H.S(50, 7, 7, 1, "hard");
  w.fakeSpikeTiles.add("53,7");
  H.G(57, 68);
  w.fakeFlags.push({ tx: 60, x: 60 * TILE, y: 10 * TILE, w: TILE, h: 3 * TILE, touched: false });
  w.crumbles.push({ started: false, tiles: [69, 70, 71, 72].map((tx, i) => ({ tx, ty: 13, state: "idle", timer: i * 7, vy: 0, dy: 0 })) });
  H.G(73, 82);
  H.PIPE(76, 3);
  w.enemies.push({ kind: "popper", pipeTx: 76, x: 76 * TILE + 23, y: 10 * TILE, w: 26, h: 26, vx: 0, vy: 0, alive: true, state: "hide", timer: 0, squash: 0 });
  w.enemies.push({ kind: "cloud", x: 79 * TILE, y: 5 * TILE, w: 40, h: 24, vx: 0, vy: 0, alive: true, state: "sleep", squash: 0 });
  w.hidden.set("84,9", { tx: 84, ty: 9, revealed: false });
  H.G(86, 98);
  H.S(89, 12, 1, 1, "hard");
  H.S(90, 11, 1, 2, "hard");
  H.S(91, 10, 1, 3, "hard");
  H.S(92, 9, 1, 4, "hard");
  H.S(93, 9, 6, 1, "hard");
  w.fakeSpikeTiles.add("96,9");
  H.G(99, 131);
  w.enemies.push({ kind: "rocket", x: 102 * TILE, y: 12 * TILE, w: 26, h: 26, vx: 0, vy: 0, alive: true, state: "idle", dir: -1, squash: 0 });
  H.ENEMY("walker", 106);
  w.riseSpikes.push({ tx: 108, progress: 0, risen: false });
  w.riseSpikes.push({ tx: 112, progress: 0, risen: false });
  w.enemies.push({ kind: "rocket", x: 110 * TILE, y: 12 * TILE, w: 26, h: 26, vx: 0, vy: 0, alive: true, state: "idle", dir: -1, squash: 0 });
  H.S(115, 12, 1, 1, "hard");
  H.S(116, 11, 1, 2, "hard");
  H.S(117, 10, 1, 3, "hard");
  H.S(118, 9, 1, 4, "hard");
  w.goal = { tx: 124, x: 124 * TILE, kind: "balls", state: "ready", timer: 0 };
  return w;
}

/* ================= Vật lý & va chạm ================= */
function tileSolid(tx, ty) {
  if (tx < 0) return true;
  if (ty < 0 || ty >= ROWS) return false;
  const k = tx + "," + ty;
  if (world.solids.has(k)) {
    for (const v of world.vanish) if (v.tx === tx && v.ty === ty && v.gone) return false;
    return true;
  }
  const hid = world.hidden.get(k);
  if (hid && hid.revealed) return true;
  for (const f of world.fakeFloors) if (f.tx === tx && f.ty === ty) return f.state !== "falling" && f.state !== "gone";
  for (const g of world.crumbles) for (const t of g.tiles) if (t.tx === tx && t.ty === ty) return t.state !== "falling" && t.state !== "gone";
  return false;
}
function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
function resetPlayer() {
  player.x = world.spawn.x;
  player.y = world.spawn.y;
  player.vx = 0; player.vy = 0;
  player.face = 1; player.onGround = false; player.jumpHeld = false;
}
function respawnLevel(countDeath) {
  if (countDeath) game.deaths += 1;
  world = buildLevel(game.level);
  resetPlayer();
  cam.x = 0;
  game.dying = 0;
  hideEl("screen-gameover");
  updateHUD();
}
function die(cause) {
  if (game.dying > 0 || game.screen !== "playing") return;
  game.deaths += 1;
  game.dying = 48;
  player.vy = -10.5;
  player.vx = 0;
  Sound.play("death");
  showEl("screen-gameover");
  updateHUD();
}
function winLevel() {
  if (game.screen !== "playing") return;
  game.screen = "levelclear";
  game.clearTimer = 100;
  Sound.play("clear");
  showEl("screen-levelclear");
}
function completeGame() {
  game.screen = "allclear";
  Sound.play("win");
  Music.stop();
  document.getElementById("final-stats").innerHTML =
    "<div>TỔNG SỐ LẦN CHẾT: <b>" + game.deaths + "</b></div>" +
    "<div>THỜI GIAN: <b>" + fmtTime(game.runFrames) + "</b></div>";
  showEl("screen-allclear");
}
function fmtTime(frames) {
  const s = Math.floor(frames / 60);
  return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}

function step() {
  if (game.screen !== "playing") return;
  game.frames += 1;
  if (game.dying > 0) {
    game.dying -= 1;
    player.y += player.vy;
    player.vy += 0.5;
    if (game.dying === 0) respawnLevel(false);
    return;
  }
  game.runFrames += 1;
  stepPlayer();
  stepEnemies();
  stepTraps();
  stepGoal();

  if (player.y > ROWS * TILE + 80) die("pit");
  cam.x = Math.max(0, Math.min(world.width * TILE - VIEW_W, player.x + player.w / 2 - 320));
}

function stepPlayer() {
  const left = keys.ArrowLeft || keys.KeyA;
  const right = keys.ArrowRight || keys.KeyD;
  const jump = keys.Space || keys.KeyZ || keys.ArrowUp || keys.KeyW;

  if (left) { player.vx = Math.max(player.vx - (player.onGround ? 0.55 : 0.34), -MAXSPEED); player.face = -1; }
  if (right) { player.vx = Math.min(player.vx + (player.onGround ? 0.55 : 0.34), MAXSPEED); player.face = 1; }
  if (!left && !right && player.onGround) {
    player.vx *= 0.78; // trơn trượt kiểu Syobon
    if (Math.abs(player.vx) < 0.06) player.vx = 0;
  }
  if (player.onGround) player.coyote = 3; else if (player.coyote > 0) player.coyote -= 1;

  if (jump && !player.jumpHeld && player.coyote > 0) {
    player.vy = JUMP_VEL;
    player.onGround = false;
    player.coyote = 0;
    Sound.play("jump");
  }
  if (!jump && player.jumpHeld && player.vy < -5) player.vy = -5;
  player.jumpHeld = Boolean(jump);

  player.vy = Math.min(player.vy + GRAV, MAXFALL);

  // X
  player.x += player.vx;
  if (player.vx > 0) {
    const tx = Math.floor((player.x + player.w) / TILE);
    for (let ty = Math.floor(player.y / TILE); ty <= Math.floor((player.y + player.h - 1) / TILE); ty++) {
      if (tileSolid(tx, ty)) { player.x = tx * TILE - player.w - 0.01; player.vx = 0; break; }
    }
  } else if (player.vx < 0) {
    const tx = Math.floor(player.x / TILE);
    for (let ty = Math.floor(player.y / TILE); ty <= Math.floor((player.y + player.h - 1) / TILE); ty++) {
      if (tileSolid(tx, ty)) { player.x = (tx + 1) * TILE + 0.01; player.vx = 0; break; }
    }
  }
  if (player.x < 0) player.x = 0;

  // Y
  player.onGround = false;
  player.y += player.vy;
  const x1 = Math.floor((player.x + 2) / TILE);
  const x2 = Math.floor((player.x + player.w - 2) / TILE);
  if (player.vy > 0) {
    const ty = Math.floor((player.y + player.h) / TILE);
    for (let tx = x1; tx <= x2; tx++) {
      if (tileSolid(tx, ty)) {
        player.y = ty * TILE - player.h;
        player.vy = 0;
        player.onGround = true;
        onLand(tx, ty);
        break;
      }
    }
  } else if (player.vy < 0) {
    const ty = Math.floor(player.y / TILE);
    for (let tx = x1; tx <= x2; tx++) {
      const hid = world.hidden.get(tx + "," + ty);
      if (hid && !hid.revealed) {
        hid.revealed = true;
        player.y = (ty + 1) * TILE + 0.01;
        player.vy = 0;
        Sound.play("bump");
        break;
      }
      if (tileSolid(tx, ty)) {
        player.y = (ty + 1) * TILE + 0.01;
        player.vy = 0;
        onHeadBump(tx, ty);
        break;
      }
    }
  }
  // Khối đá đã rơi xuống đất
  for (const b of world.dropBlocks) {
    if (b.state !== "landed") continue;
    if (player.vy >= 0 && overlap(player, b)) { player.y = b.y - player.h; player.vy = 0; player.onGround = true; }
  }
  // Sàn di động
  player.onPlatform = false;
  for (const p of world.platforms) {
    if (player.vy >= 0 && player.y + player.h >= p.y && player.y + player.h <= p.y + 20 && player.x + player.w > p.x && player.x < p.x + p.w) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.onGround = true;
      player.onPlatform = true;
      player.platformRef = p;
    }
  }
  // Lava
  const feetTy = Math.floor((player.y + player.h - 4) / TILE);
  for (let tx = x1; tx <= x2; tx++) if (world.lava.has(tx + "," + feetTy)) { die("lava"); return; }
  // Gai trang trí
  for (const k of world.thorn) {
    const [tx, ty] = k.split(",").map(Number);
    if (overlap(player, { x: tx * TILE + 4, y: ty * TILE + 14, w: TILE - 8, h: TILE - 14 })) { die("spikes"); return; }
  }
}
function onLand(tx, ty) {
  const k = tx + "," + ty;
  if (world.fakeSpikeTiles.has(k)) { die("fakespike"); return; }
  for (const f of world.fakeFloors) if (f.tx === tx && f.ty === ty && f.state === "idle") { f.state = "shaking"; f.timer = f.delay; }
  for (const g of world.crumbles) {
    if (g.started) continue;
    for (const t of g.tiles) if (t.tx === tx && t.ty === ty) { g.started = true; Sound.play("trap"); }
  }
}
function onHeadBump(tx, ty) {
  const k = tx + "," + ty;
  const q = world.qblocks.get(k);
  if (q && !q.used) {
    q.used = true;
    Sound.play("trap");
    const e = { kind: "walker", x: tx * TILE + 5, y: (ty - 2) * TILE, w: 26, h: 26, vx: -0.7, vy: -2, alive: true, jumped: false, squash: 0, state: "idle", timer: 0, dir: -1 };
    world.enemies.push(e);
    return;
  }
  const hid = world.hidden.get(k);
  if (hid && !hid.revealed) {
    hid.revealed = true;
    Sound.play("bump");
    return;
  }
  Sound.play("bump");
}

/* ================= Kẻ địch ================= */
function stepEnemies() {
  for (const e of world.enemies) {
    if (!e.alive) continue;
    if (e.squash > 0) { e.squash -= 1; if (e.squash === 0) e.alive = false; continue; }

    if (e.kind === "walker" || e.kind === "jumper") {
      if (e.kind === "jumper" && !e.jumped && Math.abs(player.x - e.x) < 3.2 * TILE && e.vy === 0 && game.dying === 0) {
        e.vy = -16; e.jumped = true;
        e.vx = player.x > e.x ? 1.5 : -1.5;
        Sound.play("trap");
      }
      e.vy = Math.min(e.vy + GRAV, MAXFALL);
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
      if (game.dying === 0 && overlap(player, e)) {
        const stomping = player.vy > 0.5 && (player.y + player.h) - e.y < 18;
        if (stomping) { e.squash = 12; player.vy = -8.5; Sound.play("stomp"); }
        else die("enemy");
      }
    } else if (e.kind === "rocket") {
      if (e.state === "idle") {
        const dx = (e.x - player.x) * e.dir * -1; // khoảng cách theo hướng rocket nhìn
        const ahead = e.dir < 0 ? (e.x - (player.x + player.w)) : (player.x - (e.x + e.w));
        if (ahead > 0 && ahead < 7 * TILE && game.dying === 0) {
          e.state = "fly";
          e.vx = e.dir * 9.2;
          Sound.play("trap");
        }
      } else {
        e.x += e.vx;
        if (e.x < -80 || e.x > world.width * TILE + 80) { e.alive = false; continue; }
        if (game.dying === 0 && overlap(player, e)) {
          const stomping = player.vy > 0.5 && (player.y + player.h) - e.y < 16;
          if (stomping) { e.squash = 12; player.vy = -8.5; Sound.play("stomp"); }
          else { die("rocket"); return; }
        }
      }
    } else if (e.kind === "sleeper") {
      if (e.state === "sleep") {
        if (player.x + player.w > e.x - 12 && player.x < e.x + e.w + 12 && player.y > e.y) {
          e.state = "fall";
          Sound.play("trap");
        }
      } else if (e.state === "fall") {
        e.vy = Math.min(e.vy + GRAV, MAXFALL);
        e.y += e.vy;
        const feetTy = Math.floor((e.y + e.h) / TILE);
        const cx = Math.floor((e.x + e.w / 2) / TILE);
        if (tileSolid(cx, feetTy)) { e.y = feetTy * TILE - e.h; e.vy = 0; e.state = "down"; }
        if (game.dying === 0 && overlap(player, e)) { die("sleeper"); return; }
      } else if (e.state === "down") {
        if (game.dying === 0 && overlap(player, e)) { die("sleeper"); return; }
      }
    } else if (e.kind === "cloud") {
      if (e.state === "sleep") {
        if (player.x > e.x - 30 && game.dying === 0) { e.state = "chase"; Sound.play("trap"); }
      } else {
        const pcx = player.x + player.w / 2;
        const ecx = e.x + e.w / 2;
        e.x += Math.sign(pcx - ecx) * 2.1;
        const pcy = player.y + player.h / 2;
        e.y += Math.max(-1.1, Math.min(1.1, (pcy - (e.y + e.h / 2)) * 0.03));
        if (game.dying === 0 && overlap(player, e)) { die("cloud"); return; }
      }
    } else if (e.kind === "popper") {
      const near = Math.abs((player.x + player.w / 2) - (e.x + e.w / 2)) < 2.6 * TILE;
      if (e.state === "hide") {
        e.y = 10 * TILE;
        if (near && game.dying === 0) { e.state = "up"; e.timer = 46; Sound.play("trap"); }
      } else if (e.state === "up") {
        e.y = Math.max(10 * TILE - 34, e.y - 3.4);
        e.timer -= 1;
        if (game.dying === 0 && overlap(player, e)) { die("popper"); return; }
        if (e.timer <= 0) e.state = "down";
      } else {
        e.y = Math.min(10 * TILE, e.y + 3.4);
        if (game.dying === 0 && e.y < 10 * TILE - 6 && overlap(player, e)) { die("popper"); return; }
        if (e.y >= 10 * TILE) e.state = "hide";
      }
    }
  }
}

/* ================= Bẫy ================= */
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
  // Cầu sập theo chuỗi
  for (const g of world.crumbles) {
    for (const t of g.tiles) {
      if (t.state === "idle" && g.started) { t.state = "shaking"; }
      else if (t.state === "shaking") {
        t.timer -= 1;
        if (t.timer <= 0) { t.state = "falling"; t.vy = 0; }
      } else if (t.state === "falling") {
        t.vy = Math.min(t.vy + 0.8, 11);
        t.dy += t.vy;
        if (t.dy > 240) t.state = "gone";
      }
    }
  }
  // Khối biến mất khi sắp tiếp đất
  for (const v of world.vanish) {
    if (v.gone) continue;
    const bx = v.tx * TILE, by = v.ty * TILE;
    if (player.vy > 0 && player.x + player.w > bx - 4 && player.x < bx + TILE + 4 &&
        player.y + player.h < by + 8 && player.y + player.h > by - 46) {
      v.gone = true;
      Sound.play("trap");
    }
  }
  // Khối đá / thạch nhũ rơi
  const fallers = world.dropBlocks.concat(world.stalactites);
  for (const b of fallers) {
    const isStal = world.stalactites.includes(b);
    if (b.state === "hang") {
      const pcx = player.x + player.w / 2;
      if (pcx > b.x - 8 && pcx < b.x + b.w + 8) { b.state = "falling"; Sound.play("trap"); }
    } else if (b.state === "falling") {
      b.vy = Math.min(b.vy + 0.7, 13);
      b.y += b.vy;
      if (game.dying === 0 && b.vy > 3 && overlap(player, b)) { die(isStal ? "stalactite" : "dropblock"); return; }
      const floorY = 13 * TILE - b.h;
      if (b.y >= floorY) { b.y = floorY; b.state = (isStal || b.temp) ? "gone" : "landed"; }
    }
  }
  // Lò xo
  for (const s of world.springs) {
    const rect = { x: s.tx * TILE, y: s.ty * TILE + 16, w: TILE, h: 20 };
    if (player.vy >= 0 && overlap(player, rect)) {
      player.vy = -17.5;
      player.onGround = false;
      Sound.play("spring");
    }
  }
  // Gai trồi
  for (const s of world.riseSpikes) {
    if (!s.risen && Math.abs((player.x + player.w / 2) - (s.tx * TILE + TILE / 2)) < 2.3 * TILE) {
      s.risen = true;
      Sound.play("trap");
    }
    if (s.risen && s.progress < 1) s.progress = Math.min(1, s.progress + 0.07);
    if (s.progress > 0.45 && game.dying === 0) {
      const rect = { x: s.tx * TILE + 5, y: 13 * TILE - 30 * s.progress, w: TILE - 10, h: 30 * s.progress };
      if (overlap(player, rect)) { die("spikes"); return; }
    }
  }
  // Khu vực mưa đá (theo thời gian)
  for (const z of world.rainZones) {
    const pcx = player.x + player.w / 2;
    if (pcx > z.x1 && pcx < z.x2 && game.dying === 0) {
      z.timer -= 1;
      if (z.timer <= 0) {
        z.timer = 78;
        const bx = Math.max(z.x1, Math.min(z.x2 - TILE, player.x + (Math.random() * 170 - 70)));
        world.dropBlocks.push({ x: bx, y: -TILE, w: TILE, h: TILE, vy: 0, state: "falling", temp: true });
        Sound.play("trap");
      }
    }
  }
  // Kiếm chém (level 3)
  for (const sw of world.swords || []) {
    const ang = Math.sin(game.frames * sw.speed + sw.phase) * 0.85;
    const ex = sw.x + Math.sin(ang) * sw.len;
    const ey = sw.y + Math.cos(ang) * sw.len;
    if (game.dying === 0 && distToSegment(player.x + player.w / 2, player.y + player.h / 2, sw.x, sw.y, ex, ey) < 19) {
      die("sword");
      return;
    }
  }
  // Sàn di động trên lava
  for (const p of world.platforms) {
    if (p.state === "wait") {
      if (player.onPlatform && player.platformRef === p) p.state = "move";
    } else if (p.state === "move") {
      const oldX = p.x;
      p.x += 1.15;
      if (player.onPlatform && player.platformRef === p) player.x += p.x - oldX;
      if (p.x >= p.endX) { p.state = "drop"; Sound.play("trap"); }
    } else if (p.state === "drop") {
      p.vy = Math.min(p.vy + 0.55, 10);
      p.y += p.vy;
    }
  }
  // Bóng gai rơi (bẫy ở cờ)
  for (const b of world.balls) {
    if (b.state === "fall") {
      b.vy = Math.min(b.vy + 0.6, 12);
      b.y += b.vy;
      if (game.dying === 0 && overlap(player, { x: b.x - b.r, y: b.y - b.r, w: b.r * 2, h: b.r * 2 })) { die("balls"); return; }
      if (b.y + b.r >= 13 * TILE) { b.y = 13 * TILE - b.r; b.state = "landed"; b.timer = 170; }
    } else if (b.state === "landed") {
      b.timer -= 1;
      if (game.dying === 0 && overlap(player, { x: b.x - b.r + 3, y: b.y - b.r + 3, w: b.r * 2 - 6, h: b.r * 2 - 3 })) { die("balls"); return; }
      if (b.timer <= 0) b.state = "gone";
    }
  }
}
function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const lenSq = dx * dx + dy * dy || 1;
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + t * dx, cy = y1 + t * dy;
  return Math.hypot(px - cx, py - cy);
}

/* ================= Cờ đích & bẫy cuối màn ================= */
function stepGoal() {
  const g = world.goal;
  if (!g) return;
  const pole = { x: g.x + 8, y: 10 * TILE, w: 22, h: 3 * TILE };
  // Cờ giả
  for (const f of world.fakeFlags) {
    if (!f.touched && overlap(player, f)) {
      f.touched = true;
      die("fakegoal");
      return;
    }
  }
  if (g.state === "raining") {
    g.timer -= 1;
    if (g.timer <= 0) g.state = "clear";
    return;
  }
  if (!overlap(player, pole) || game.dying > 0) return;
  if (g.kind === "plain" || g.state === "clear" || g.state === "moved") { winLevel(); return; }
  if (g.kind === "balls" && g.state === "ready") {
    g.state = "raining";
    g.timer = 210;
    Sound.play("trap");
    for (let i = 0; i < 6; i++) {
      world.balls.push({ x: g.x - 60 + i * 34 + Math.random() * 14, y: -30 - i * 64, vy: 0, r: 11, state: "fall", timer: 0 });
    }
    return;
  }
  if (g.kind === "pit" && g.state === "ready") {
    if (player.onGround) {
      for (let tx = g.tx - 1; tx <= g.tx + 1; tx++) {
        world.solids.delete(tx + ",13");
        world.solids.delete(tx + ",14");
      }
      g.x += 8 * TILE;
      g.tx += 8;
      g.state = "moved";
      Sound.play("trap");
    } else {
      winLevel();
    }
  }
}

<<<<<<< HEAD
/* ================= Vẽ ================= */
=======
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
>>>>>>> 4adfef69d4f9d41d59495a8f36d239d7cc40afc6
function render() {
  const w = world;
  // Nền
  if (w.theme === "castle") {
    ctx.fillStyle = "#14141f";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = "#1d1d2c";
    for (let i = 0; i < 9; i++) {
      const bx = ((i * 190 - cam.x * 0.4) % (VIEW_W + 160) + VIEW_W + 160) % (VIEW_W + 160) - 80;
      ctx.fillRect(bx, 60 + (i % 4) * 40, 90, 130);
    }
  } else {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    skyGrad.addColorStop(0, "#5c94fc");
    skyGrad.addColorStop(1, "#9cc8fc");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Mây
    for (let i = 0; i < 8; i++) {
      const cx = ((i * 300 - cam.x * 0.35) % (VIEW_W + 260) + VIEW_W + 260) % (VIEW_W + 260) - 130;
      drawCloudShape(cx, 46 + (i % 4) * 30, false);
    }
    // Đồi
    ctx.fillStyle = "#00a800";
    ctx.beginPath();
    ctx.moveTo(0, VIEW_H);
    for (let x = 0; x <= VIEW_W; x += 30) {
      const wx = x + cam.x * 0.6;
      ctx.lineTo(x, 468 - Math.abs(Math.sin(wx * 0.004)) * 60);
    }
    ctx.lineTo(VIEW_W, VIEW_H);
    ctx.closePath();
    ctx.fill();
  }

  ctx.save();
  ctx.translate(-Math.round(cam.x), 0);
  drawTiles();
  drawGoalAndFlags();
  drawSprings();
  drawPlatforms();
  drawBalls();
  drawEnemies();
  drawSwords();
  drawCat();
  ctx.restore();
}
function drawCloudShape(x, y, angry) {
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(x, y, 46, 17, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 28, y + 5, 27, 12, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 29, y + 5, 29, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#232733";
  ctx.fillRect(x - 12, y - 3, 3, 5);
  ctx.fillRect(x + 10, y - 3, 3, 5);
  if (angry) {
    ctx.strokeStyle = "#232733";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 17, y - 10); ctx.lineTo(x - 6, y - 5);
    ctx.moveTo(x + 17, y - 10); ctx.lineTo(x + 6, y - 5);
    ctx.stroke();
    ctx.lineWidth = 1;
  }
}
function hash2(x, y) { return Math.abs(((x * 73856093) ^ (y * 19349663)) % 100); }

function drawTiles() {
  const w = world;
  const startTx = Math.max(0, Math.floor(cam.x / TILE) - 1);
  const endTx = Math.min(w.width - 1, Math.ceil((cam.x + VIEW_W) / TILE) + 1);
  for (let tx = startTx; tx <= endTx; tx++) {
    for (let ty = 0; ty < ROWS; ty++) {
      const k = tx + "," + ty;
      // Lava
      if (w.lava.has(k)) {
        if (ty === 13) {
          ctx.fillStyle = "#f83800";
          ctx.fillRect(tx * TILE, ty * TILE + 6 + Math.sin(game.frames * 0.11 + tx) * 2, TILE, TILE - 6);
          ctx.fillStyle = "#f8b800";
          ctx.fillRect(tx * TILE, ty * TILE + 6 + Math.sin(game.frames * 0.11 + tx) * 2, TILE, 4);
        } else {
          ctx.fillStyle = "#c02808";
          ctx.fillRect(tx * TILE, ty * TILE, TILE, TILE);
        }
        continue;
      }
      if (!w.solids.has(k)) continue;
      if (w.vanish.some((v) => v.tx === tx && v.ty === ty && v.gone)) continue;
      drawTile(tx, ty, w.kind.get(k) || "ground");
    }
  }
  // Khối ẩn đã lộ
  world.hidden.forEach((h) => {
    if (!h.revealed) return;
    ctx.fillStyle = "#9a6a3d";
    ctx.fillRect(h.tx * TILE + 2, h.ty * TILE + 2, TILE - 4, TILE - 4);
    ctx.fillStyle = "rgba(0,0,0,.25)";
    ctx.fillRect(h.tx * TILE + 8, h.ty * TILE + 15, TILE - 16, 4);
  });
  // Sàn giả & cầu sập
  const drawFake = (tx, ty, dy, shaking) => {
    const x = tx * TILE + (shaking ? (game.frames % 2 ? 1 : -1) : 0);
    const y = ty * TILE + dy;
    if (world.theme === "castle") { ctx.fillStyle = "#7d838f"; ctx.fillRect(x, y, TILE, TILE); ctx.fillStyle = "#9aa1ad"; ctx.fillRect(x, y, TILE, 8); }
    else { ctx.fillStyle = "#b5621f"; ctx.fillRect(x, y, TILE, TILE); ctx.fillStyle = "#3fae4a"; ctx.fillRect(x, y, TILE, 10); }
  };
  for (const f of world.fakeFloors) if (f.state !== "gone") drawFake(f.tx, f.ty, f.dy, f.state === "shaking");
  for (const g of world.crumbles) for (const t of g.tiles) if (t.state !== "gone") drawFake(t.tx, t.ty, t.dy, t.state === "shaking");
  // Gai trang trí
  for (const k of world.thorn) {
    const [tx, ty] = k.split(",").map(Number);
    drawThorn(tx * TILE, (ty + 1) * TILE);
  }
  // Gai trồi
  for (const s of world.riseSpikes) if (s.progress > 0) drawMetalSpikes(s.tx * TILE, 13 * TILE, s.progress);
  // Khối rơi & thạch nhũ
  for (const b of world.dropBlocks) {
    if (b.state === "gone") continue;
    ctx.fillStyle = "#7d8595";
    ctx.fillRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
    ctx.strokeStyle = "rgba(0,0,0,.35)";
    ctx.strokeRect(b.x + 7, b.y + 7, b.w - 14, b.h - 14);
  }
  for (const b of world.stalactites) {
    if (b.state === "gone") continue;
    ctx.fillStyle = "#aeb6c4";
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x + b.w, b.y);
    ctx.lineTo(b.x + b.w / 2, b.y + b.h);
    ctx.closePath();
    ctx.fill();
  }
}
function drawTile(tx, ty, kind) {
  const x = tx * TILE, y = ty * TILE;
  const castle = world.theme === "castle";
  if (kind === "q") {
    const q = world.qblocks.get(tx + "," + ty);
    if (q && q.used) {
      ctx.fillStyle = "#9a6a3d";
      ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
      ctx.fillStyle = "rgba(0,0,0,.22)";
      ctx.fillRect(x + 8, y + 15, TILE - 16, 4);
    } else {
      ctx.fillStyle = "#d8c95a";
      ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
      ctx.strokeStyle = "#8a7a20";
      ctx.strokeRect(x + 3.5, y + 3.5, TILE - 7, TILE - 7);
      ctx.fillStyle = "#6a5a10";
      ctx.font = "900 21px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillText("?", x + TILE / 2, y + 26);
    }
    return;
  }
  if (kind === "brick") {
    ctx.fillStyle = "#b5502a";
    ctx.fillRect(x, y, TILE, TILE);
    ctx.strokeStyle = "rgba(60,20,0,.55)";
    ctx.beginPath();
    ctx.moveTo(x, y + 12); ctx.lineTo(x + TILE, y + 12);
    ctx.moveTo(x, y + 24); ctx.lineTo(x + TILE, y + 24);
    ctx.moveTo(x + 18, y); ctx.lineTo(x + 18, y + 12);
    ctx.moveTo(x + 9, y + 12); ctx.lineTo(x + 9, y + 24);
    ctx.moveTo(x + 27, y + 12); ctx.lineTo(x + 27, y + 24);
    ctx.moveTo(x + 18, y + 24); ctx.lineTo(x + 18, y + TILE);
    ctx.stroke();
    return;
  }
  if (kind === "hard") {
    ctx.fillStyle = castle ? "#8a8f98" : "#a05a28";
    ctx.fillRect(x, y, TILE, TILE);
    ctx.strokeStyle = castle ? "rgba(20,20,30,.6)" : "rgba(70,35,0,.6)";
    ctx.strokeRect(x + 2.5, y + 2.5, TILE - 5, TILE - 5);
    ctx.beginPath();
    ctx.moveTo(x + 3, y + 3); ctx.lineTo(x + TILE - 3, y + TILE - 3);
    ctx.moveTo(x + TILE - 3, y + 3); ctx.lineTo(x + 3, y + TILE - 3);
    ctx.stroke();
    return;
  }
  if (kind === "pipe" || kind === "pipeRim") {
    ctx.fillStyle = kind === "pipeRim" ? "#3ee03e" : "#28b428";
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "rgba(255,255,255,.28)";
    ctx.fillRect(x + 5, y, 7, TILE);
    ctx.fillStyle = "rgba(0,0,0,.22)";
    ctx.fillRect(x + TILE - 9, y, 6, TILE);
    return;
  }
  // ground
  if (castle) {
    ctx.fillStyle = "#767c88";
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#8f96a3";
    ctx.fillRect(x, y, TILE, 9);
    ctx.fillStyle = "rgba(15,15,25,.35)";
    const hsh = hash2(tx, ty);
    ctx.fillRect(x + (hsh % 22), y + 14 + (hsh % 12), 9, 3);
  } else {
    ctx.fillStyle = "#b5621f";
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "#cf7a2e";
    ctx.fillRect(x, y, TILE, 9);
    ctx.fillStyle = "rgba(70,35,0,.4)";
    const hsh = hash2(tx, ty);
    ctx.fillRect(x + (hsh % 20), y + 15 + (hsh % 10), 8, 4);
    ctx.fillRect(x + ((hsh * 3) % 24), y + 24 + (hsh % 8), 6, 3);
  }
}
function drawThorn(x, groundY) {
  ctx.fillStyle = "#18b418";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 12, groundY);
    ctx.lineTo(x + i * 12 + 6, groundY - 24);
    ctx.lineTo(x + i * 12 + 12, groundY);
    ctx.closePath();
    ctx.fill();
  }
}
function drawMetalSpikes(x, groundY, scale) {
  const h = 28 * scale;
  ctx.fillStyle = "#cfd6e4";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 12, groundY);
    ctx.lineTo(x + i * 12 + 6, groundY - h);
    ctx.lineTo(x + i * 12 + 12, groundY);
    ctx.closePath();
    ctx.fill();
  }
}
function drawSprings() {
  for (const s of world.springs) {
    const x = s.tx * TILE, y = s.ty * TILE;
    ctx.fillStyle = "#f83800";
    ctx.fillRect(x + 2, y + 22, TILE - 4, 12);
    ctx.strokeStyle = "#232733";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 24); ctx.lineTo(x + 26, y + 15); ctx.lineTo(x + 8, y + 7);
    ctx.stroke();
    ctx.lineWidth = 1;
  }
}
function drawPlatforms() {
  for (const p of world.platforms) {
    ctx.fillStyle = "#8a8f98";
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = "#aab1bd";
    ctx.fillRect(p.x, p.y, p.w, 5);
  }
}
function drawBalls() {
  for (const b of world.balls) {
    if (b.state === "gone") continue;
    ctx.fillStyle = "#3a3f4a";
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#cfd6e4";
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(b.x + Math.cos(a) * b.r, b.y + Math.sin(a) * b.r);
      ctx.lineTo(b.x + Math.cos(a) * (b.r + 6), b.y + Math.sin(a) * (b.r + 6));
      ctx.lineTo(b.x + Math.cos(a + 0.4) * b.r, b.y + Math.sin(a + 0.4) * b.r);
      ctx.closePath();
      ctx.fill();
    }
  }
}
function drawGoalAndFlags() {
  const drawFlag = (fx, baseTopY, fallen) => {
    ctx.save();
    if (fallen) {
      ctx.translate(fx + 17, baseTopY + 3 * TILE);
      ctx.rotate(1.3);
      ctx.translate(-(fx + 17), -(baseTopY + 3 * TILE));
    }
    ctx.fillStyle = "#e8eef7";
    ctx.fillRect(fx + 15, baseTopY, 5, 3 * TILE);
    ctx.fillStyle = fallen ? "#9aa3b5" : "#38d838";
    ctx.beginPath();
    ctx.moveTo(fx + 20, baseTopY + 4);
    ctx.lineTo(fx + 52, baseTopY + 15);
    ctx.lineTo(fx + 20, baseTopY + 27);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#0a5c0a";
    ctx.font = "13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("★", fx + 30, baseTopY + 18);
    ctx.restore();
  };
  for (const f of world.fakeFlags) drawFlag(f.x, 10 * TILE, f.touched);
  if (world.goal) drawFlag(world.goal.x, 10 * TILE, false);
}
function drawEnemies() {
  for (const e of world.enemies) {
    if (!e.alive) continue;
    if (e.kind === "cloud") {
      drawCloudShape(e.x + e.w / 2, e.y + e.h / 2, e.state === "chase");
      continue;
    }
    if (e.kind === "popper" && e.state === "hide") continue;
    if (e.kind === "sleeper") {
      drawSprite(BLOB, e.x + e.w / 2 - 18, e.y + e.h - 27, 3, false);
      if (e.state === "sleep") {
        ctx.fillStyle = "#fff";
        ctx.font = "900 13px 'Courier New', monospace";
        ctx.textAlign = "left";
        const bob = Math.sin(game.frames * 0.06) * 3;
        ctx.fillText("Zzz", e.x + e.w - 2, e.y - 6 + bob);
      }
      continue;
    }
    // blob các loại còn lại
    const flip = e.kind === "rocket" ? e.dir > 0 : e.vx > 0;
    drawSprite(BLOB, e.x + e.w / 2 - 18, e.y + e.h - 27, 3, flip);
    if (e.squash > 0) {
      // vẽ dẹt khi bị dẫm — sprite đã trừ hao, bỏ qua chi tiết
    }
  }
}
function drawSwords() {
  for (const sw of world.swords || []) {
    const ang = Math.sin(game.frames * sw.speed + sw.phase) * 0.85;
    ctx.strokeStyle = "rgba(200,205,220,.5)";
    ctx.beginPath();
    ctx.moveTo(sw.x, 0);
    ctx.lineTo(sw.x, sw.y);
    ctx.stroke();
    ctx.save();
    ctx.translate(sw.x, sw.y);
    ctx.rotate(ang);
    ctx.fillStyle = "#5a3a20";
    ctx.fillRect(-5, -12, 10, 16);
    const grad = ctx.createLinearGradient(0, 0, 0, sw.len);
    grad.addColorStop(0, "#e8eef7");
    grad.addColorStop(1, "#9aa7ba");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-6, 4);
    ctx.lineTo(6, 4);
    ctx.lineTo(0, sw.len);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#cfd6e4";
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}
function drawCat() {
  const dead = game.dying > 0;
  let map = CAT_IDLE;
  if (!player.onGround && !dead) map = CAT_JUMP;
  else if (Math.abs(player.vx) > 0.4 && player.onGround) map = (Math.floor(game.frames / 7) % 2 === 0) ? CAT_RUN1 : CAT_RUN2;
  const sx = player.x + player.w / 2 - 21;
  const sy = player.y + player.h - 48;
  ctx.save();
  if (dead) {
    ctx.translate(player.x + player.w / 2, player.y + player.h / 2);
    ctx.rotate(game.dying * 0.22);
    ctx.translate(-(player.x + player.w / 2), -(player.y + player.h / 2));
  }
  drawSprite(map, Math.round(sx), Math.round(sy), 3, player.face < 0);
  if (dead) {
    ctx.strokeStyle = "#232733";
    ctx.lineWidth = 2;
    const ex = player.x + player.w / 2, ey = player.y + 12;
    ctx.beginPath();
    ctx.moveTo(ex - 9, ey - 4); ctx.lineTo(ex - 3, ey + 2);
    ctx.moveTo(ex - 3, ey - 4); ctx.lineTo(ex - 9, ey + 2);
    ctx.moveTo(ex + 4, ey - 4); ctx.lineTo(ex + 10, ey + 2);
    ctx.moveTo(ex + 10, ey - 4); ctx.lineTo(ex + 4, ey + 2);
    ctx.stroke();
    ctx.lineWidth = 1;
  }
  ctx.restore();
}

/* ================= UI & trạng thái ================= */
function showEl(id) { document.getElementById(id).hidden = false; }
function hideEl(id) { document.getElementById(id).hidden = true; }
function updateHUD() {
  document.getElementById("hud-deaths").textContent = "DEATHS: " + game.deaths;
  document.getElementById("hud-level").textContent = "LEVEL " + game.level;
  document.getElementById("btn-sound").textContent = Sound.muted ? "🔇" : "🔊";
}
function toggleMute() {
  Sound.ensure();
  Sound.muted = !Sound.muted;
  if (Sound.muted) Music.stop();
  else if (game.started) Music.start();
  updateHUD();
}
function togglePause() {
  if (game.screen === "playing") {
    game.screen = "paused";
    showEl("screen-pause");
  } else if (game.screen === "paused") {
    game.screen = "playing";
    hideEl("screen-pause");
  }
}
function startLevel(n, keepDeaths) {
  game.level = n;
  if (!keepDeaths) game.deaths = 0;
  world = buildLevel(n);
  resetPlayer();
  cam.x = 0;
  game.dying = 0;
  game.screen = "playing";
  hideEl("screen-gameover");
  hideEl("screen-levelclear");
  updateHUD();
}

/* ================= Vòng lặp ================= */
let lastTs = 0, accumulator = 0;
function loop(ts) {
  requestAnimationFrame(loop);
  if (!lastTs) lastTs = ts;
  let dt = (ts - lastTs) / 1000;
  lastTs = ts;
  if (dt > 0.25) dt = 0.25;
  accumulator += dt;
  let steps = 0;
  while (accumulator >= 1 / 60 && steps < 4) {
    if (game.screen === "levelclear") {
      game.clearTimer -= 1;
      if (game.clearTimer === 0) {
        hideEl("screen-levelclear");
        if (game.level >= 4) completeGame();
        else startLevel(game.level + 1, true);
      }
    } else {
      step();
    }
    accumulator -= 1 / 60;
    steps += 1;
  }
  if (world) render();
}

/* ================= Khởi động ================= */
function init() {
  world = buildLevel(1);
  resetPlayer();
  updateHUD();

  document.getElementById("btn-start").addEventListener("click", () => {
    Sound.ensure();
    hideEl("screen-title");
    game.started = true;
    game.runFrames = 0;
    startLevel(1, false);
    Music.start();
  });
  document.getElementById("btn-resume").addEventListener("click", togglePause);
  document.getElementById("btn-restart-level").addEventListener("click", () => {
    hideEl("screen-pause");
    game.screen = "playing";
    respawnLevel(false);
  });
  document.getElementById("btn-again").addEventListener("click", () => {
    hideEl("screen-allclear");
    game.runFrames = 0;
    startLevel(1, false);
    Music.start();
  });
  document.getElementById("btn-sound").addEventListener("click", toggleMute);

  document.querySelectorAll(".tbtn").forEach((btn) => {
    const code = btn.dataset.key;
    const on = (e) => { e.preventDefault(); setKey(code, true); };
    const off = (e) => { e.preventDefault(); setKey(code, false); };
    btn.addEventListener("pointerdown", on);
    btn.addEventListener("pointerup", off);
    btn.addEventListener("pointerleave", off);
    btn.addEventListener("pointercancel", off);
  });

  requestAnimationFrame(loop);
}
document.addEventListener("DOMContentLoaded", init);

/* ================= API kiểm thử ================= */
window.__game = {
  game,
  player,
  getWorld: () => world,
  tick: (n) => {
    const count = n || 1;
    for (let i = 0; i < count; i++) {
      if (game.screen === "levelclear") {
        game.clearTimer -= 1;
        if (game.clearTimer === 0) {
          hideEl("screen-levelclear");
          if (game.level >= 4) completeGame();
          else startLevel(game.level + 1, true);
        }
      } else {
        step();
      }
    }
  },
  setKey,
  warp: (tx, ty) => { player.x = tx * TILE; player.y = ty * TILE; player.vx = 0; player.vy = 0; },
  start: () => {
    hideEl("screen-title");
    game.started = true;
    startLevel(1, false);
  },
  startLevel: (n) => startLevel(n, true),
  getDeaths: () => game.deaths
};
