/* Smoke test cho Mèo Troll (bản fullscreen, im lặng) — chạy: node tests/smoke-cat.mjs */
import { JSDOM } from "jsdom";

const results = [];
function check(name, cond) {
  results.push({ name, pass: Boolean(cond) });
  console.log((cond ? "PASS" : "FAIL") + " — " + name);
}

function mockAudioNode() {
  const node = {
    connect: () => node,
    disconnect: () => {},
    start: () => {},
    stop: () => {},
    gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} },
    frequency: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} },
    type: "sine",
    detune: { value: 0 }
  };
  return node;
}

class MockAudioContext {
  constructor() { this.state = "running"; this.currentTime = 0; this.destination = {}; this.sampleRate = 44100; }
  resume() { this.state = "running"; return Promise.resolve(); }
  suspend() { return Promise.resolve(); }
  createGain() { return mockAudioNode(); }
  createOscillator() { return mockAudioNode(); }
  createBiquadFilter() { return mockAudioNode(); }
  createDynamicsCompressor() { return mockAudioNode(); }
  createBuffer(ch, length) { return { getChannelData: () => new Float32Array(length) }; }
  createBufferSource() { return mockAudioNode(); }
}

function mockCanvasContext(canvasEl) {
  return {
    canvas: canvasEl,
    fillStyle: "", strokeStyle: "", font: "", textAlign: "", lineWidth: 1,
    clearRect() {}, fillRect() {}, strokeRect() {}, beginPath() {}, moveTo() {}, lineTo() {},
    closePath() {}, fill() {}, stroke() {}, ellipse() {}, arcTo() {}, save() {}, restore() {},
    translate() {}, scale() {}, rotate() {}, fillText() {}, quadraticCurveTo() {}, bezierCurveTo() {}, arc() {},
    createLinearGradient() { return { addColorStop() {} }; }
  };
}

const scriptErrors = [];
const dom = await JSDOM.fromFile("index.html", {
  runScripts: "dangerously",
  resources: "usable",
  pretendToBeVisual: true,
  beforeParse(window) {
    window.AudioContext = MockAudioContext;
    window.HTMLCanvasElement.prototype.getContext = function () { return mockCanvasContext(this); };
    window.addEventListener("error", (event) => scriptErrors.push(String(event.message)));
  }
});

const win = dom.window;
const doc = win.document;
if (doc.readyState !== "complete") {
  await new Promise((res) => win.addEventListener("load", res));
}
await new Promise((res) => setTimeout(res, 60));

const $ = (sel) => doc.querySelector(sel);
const G = () => win.__game;
const player = () => G().player;

check("Không có lỗi script khi tải trang", scriptErrors.length === 0);
if (scriptErrors.length) console.log("  lỗi:", scriptErrors);

/* ---- 1. Game tự chạy ngay, không màn hình chờ ---- */
check("Không còn HUD/hướng dẫn trên trang game", !$("#death-count") && !$("#death-message") && !$("#start-overlay"));
check("Game tự bắt đầu ngay khi tải trang", G().getState().started === true);
G().tick(30);
check("Mèo rơi xuống đất và đứng vững", player().onGround === true);

/* ---- 2. Di chuyển & nhảy ---- */
const x0 = player().x;
G().setKey("ArrowRight", true);
G().tick(25);
G().setKey("ArrowRight", false);
check("Giữ phím phải → mèo chạy sang phải", player().x > x0 + 20);

const yGround = player().y;
G().setKey("Space", true);
G().tick(3);
G().setKey("Space", false);
check("Nhấn nhảy → mèo rời mặt đất bay lên", player().y < yGround - 10 || player().vy < 0);
G().tick(90);
check("Mèo tiếp đất trở lại", player().onGround === true);

/* ---- 3. Khối ? troll ---- */
G().warp(8.1, 12.1);
G().tick(6);
G().setKey("Space", true);
G().tick(10);
G().setKey("Space", false);
G().tick(30);
check("Đội khối ? → khối bị dùng & địch rơi xuống", G().getWorld().qblocks.get("8,9").used === true);

/* ---- 4. Sàn giả NGẪU NHIÊN mỗi lần chơi ---- */
const w1 = G().getWorld();
const pitFakes = w1.fakeFloors.filter((f) => f.ty === 13 && f.tx >= 13 && f.tx <= 15);
check("Hố đầu: đúng 2 ô sàn giả trong 3 ô (ngẫu nhiên)", pitFakes.length === 2);
const bridgeFakes = w1.fakeFloors.filter((f) => f.ty === 10);
check("Cầu khối bay: đúng 1 khối giả (ngẫu nhiên)", bridgeFakes.length === 1 && [83, 85, 87].includes(bridgeFakes[0].tx));

/* ---- 5. Cờ checkpoint giả ---- */
G().warp(56, 12);
G().setKey("ArrowRight", true);
G().tick(16);
G().setKey("ArrowRight", false);
check("Chạy tới cờ → sàn sập", G().getWorld().checkpoint.sprung === true);
G().tick(90);

/* ---- 6. Đứng trên sàn giả → sập ---- */
const fakeNow = G().getWorld().fakeFloors.find((f) => f.ty === 13 && f.tx < 20);
G().warp(fakeNow.tx + 0.5, 11);
G().tick(35);
check("Đứng trên sàn giả → sàn rung/sập", fakeNow.state === "shaking" || fakeNow.state === "falling" || fakeNow.state === "gone");

/* ---- 7. Địch nhảy lên từ dưới hố ---- */
G().tick(90);
G().warp(27.5, 11);
G().setKey("ArrowRight", true);
G().tick(22);
G().setKey("ArrowRight", false);
check("Địch phục kích nhảy lên khi mèo bay qua hố", G().getWorld().leapers[0].state !== "wait");

/* ---- 8. Chạm địch → chết ---- */
G().tick(90);
const deathsBefore = G().getDeaths();
G().warp(9.2, 12);
G().tick(140);
check("Chạm địch đi bộ → tính là chết", G().getDeaths() > deathsBefore);

/* ---- 9. Cờ ★ đầu tiên là giả ---- */
const deathsBefore2 = G().getDeaths();
G().warp(89.2, 12);
G().setKey("ArrowRight", true);
G().tick(30);
G().setKey("ArrowRight", false);
check("Chạm cờ ★ giả → chết (không phải đích)", G().getDeaths() > deathsBefore2 && $("#win-overlay").hidden);

/* ---- 10. Về đích thật ---- */
G().tick(80); // chờ chết ở cờ giả respawn xong
G().warp(105.5, 12);
G().tick(45);
check("Chạm cờ đích thật → CLEAR", !$("#win-overlay").hidden);
check("Màn CLEAR ghi số lần chết", $("#win-deaths").textContent === String(G().getDeaths()));

/* ---- Tổng kết ---- */
const failed = results.filter((r) => !r.pass);
console.log("\n========== KẾT QUẢ ==========");
console.log(`Tổng: ${results.length} · Đạt: ${results.length - failed.length} · Lỗi: ${failed.length}`);
if (scriptErrors.length) console.log("Lỗi script:", scriptErrors);
process.exit(failed.length === 0 && scriptErrors.length === 0 ? 0 : 1);
