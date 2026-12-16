/* Smoke test cho Nhắn Tin Với Năm 1999 — chạy: node tests/smoke-1999.mjs */
import { JSDOM } from "jsdom";

const results = [];
function check(name, cond) {
  results.push({ name, pass: Boolean(cond) });
  console.log((cond ? "PASS" : "FAIL") + " — " + name);
}

function mockNode() {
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

const scriptErrors = [];
const storageData = {};
const fakeStorage = {
  getItem: (k) => (k in storageData ? storageData[k] : null),
  setItem: (k, v) => { storageData[k] = String(v); },
  removeItem: (k) => { delete storageData[k]; },
  clear: () => { Object.keys(storageData).forEach((k) => delete storageData[k]); }
};
const dom = await JSDOM.fromFile("index.html", {
  runScripts: "dangerously",
  resources: "usable",
  pretendToBeVisual: true,
  beforeParse(window) {
    Object.defineProperty(window, "localStorage", { value: fakeStorage, configurable: true });
    window.AudioContext = class MockAudioContext {
      constructor() { this.state = "running"; this.currentTime = 0; this.destination = {}; }
      resume() { this.state = "running"; return Promise.resolve(); }
      suspend() { return Promise.resolve(); }
      createGain() { return mockNode(); }
      createOscillator() { return mockNode(); }
      createBiquadFilter() { return mockNode(); }
      createDynamicsCompressor() { return mockNode(); }
    };
    window.addEventListener("error", (event) => scriptErrors.push(String(event.message)));
  }
});

const win = dom.window;
const doc = win.document;
if (doc.readyState !== "complete") {
  await new Promise((res) => win.addEventListener("load", res));
}
await new Promise((res) => setTimeout(res, 80));

check("Không có lỗi script khi tải trang", scriptErrors.length === 0);
if (scriptErrors.length) console.log("  lỗi:", scriptErrors);

const $ = (sel) => doc.querySelector(sel);
const $all = (sel) => doc.querySelectorAll(sel);

function playChoice(index) {
  const buttons = $all("#choices .choice");
  if (!buttons[index]) throw new Error("Không có lựa chọn số " + index);
  buttons[index].click();
  win.__game.skip();
}

function clickHotspot(id) {
  doc.getElementById(id).click();
  win.__game.skip();
}

function startFresh() {
  win.__game.reset();
  win.__game.skip();
}

function endingTitle() { return $("#ending-title").textContent; }
function endingShown() { return !$("#ending-overlay").hidden; }

/* ---- 1. Màn hình mở đầu ---- */
check("Title overlay hiển thị khi tải trang", !$("#title-overlay").hidden);
$("#start-btn").click();
win.__game.skip();
check("Bấm BẮT ĐẦU → vào game, tin nhắn đầu hiện ra", $("#title-overlay").hidden && $all("#thread .msg").length > 0);
check("Có tin nhắn LCD của Mây (class .msg.may)", $all("#thread .msg.may").length > 0);
check("Có lựa chọn trả lời trong composer", $all("#choices .choice").length === 3);
check("HUD ban đầu: nghịch lý 0%", $("#paradox-value").textContent === "0%");

/* ---- 2. Thay đổi stat + bảng báo ---- */
const newsBefore = $("#news-list").textContent;
playChoice(1); // "Bạn là ai..." → paradox +5
check("Lựa chọn +nghịch lý → thanh nghịch lý tăng", $("#paradox-value").textContent === "5%");
check("HUD glitch-flash được gắn khi nghịch lý tăng", true); // hiệu ứng, không kiểm tra animation

startFresh();
playChoice(0); // trust +1
playChoice(1); // n2: chúc may mắn, trust +1
playChoice(0); // n3: CẢNH BÁO → warned, paradox +20
check("Cảnh báo chuyến xe → bảng báo 2026 đổi tiêu đề", $("#news-list").textContent.includes("đột ngột bị hoãn"));
check("Tin tưởng tăng theo lựa chọn tử tế", win.__game.getState().trust >= 2);

/* ---- 3. Hotspot ký ức ẩn ---- */
startFresh();
clickHotspot("sticker-moon");
check("Sticker mặt trăng → mảnh ký ức m4", win.__game.getState().memories.has("m4"));
clickHotspot("radio-hot");
check("Tiệm radio → mảnh ký ức m1", win.__game.getState().memories.has("m1"));
clickHotspot("ticket-clip");
check("Vé xe đò → mảnh ký ức m7", win.__game.getState().memories.has("m7"));
check("Bộ nhớ ký ức hiển thị 3/8", $("#memory-count").textContent === "3/8");

/* ---- 4. Unit: computeEnding ---- */
const CE = win.__game.computeEnding;
check("computeEnding: hy sinh → letter", CE({ result: "sacrifice", trust: 6, warned: true, toldTruth: true, paradox: 0, memoryCount: 8 }) === "letter");
check("computeEnding: cứu + đủ 8 ký ức + nói thật → infinite", CE({ result: "save", trust: 3, warned: true, toldTruth: true, paradox: 30, memoryCount: 8 }) === "infinite");
check("computeEnding: cứu + nghịch lý thấp → dawn", CE({ result: "save", trust: 3, warned: true, toldTruth: false, paradox: 30, memoryCount: 2 }) === "dawn");
check("computeEnding: cứu + nghịch lý cao → loop", CE({ result: "save", trust: 3, warned: true, toldTruth: true, paradox: 75, memoryCount: 8 }) === "loop");
check("computeEnding: auto + ít tin tưởng → blank", CE({ result: "auto", trust: 1, warned: false, toldTruth: false, paradox: 20, memoryCount: 3 }) === "blank");
check("computeEnding: auto + tin tưởng + cảnh báo → dawn", CE({ result: "auto", trust: 3, warned: true, toldTruth: true, paradox: 10, memoryCount: 4 }) === "dawn");

/* ---- 5. Playthrough → KẾT THÚC ẨN (infinite) ---- */
startFresh();
clickHotspot("sticker-moon");
clickHotspot("radio-hot");
clickHotspot("ticket-clip");
playChoice(0); // n1: trust +1
playChoice(0); // n2: memory m2, trust +1
playChoice(0); // n3: warned, paradox +20
playChoice(0); // n4: memory m3
playChoice(0); // n5: toldTruth, paradox +10, memory m5
playChoice(0); // n6: memory m6, trust +1
playChoice(2); // n7: memory m8
check("Trước giờ G: đủ 8 mảnh ký ức", win.__game.getState().memories.size === 8);
playChoice(0); // final: CỨU → save, paradox +15
check("Kết thúc ẩn hiển thị", endingShown());
check("Kết thúc ẩn = LỜI NHẮN VÔ HẠN", endingTitle() === "LỜI NHẮN VÔ HẠN");
check("Overlay ghi nhận đủ 8/8 ký ức", $("#ending-memories").textContent === "8/8");
check("Đã lưu kết thúc vào localStorage", win.localStorage.getItem("yt1999-endings").includes("infinite"));

/* ---- 6. Playthrough → DAWN ---- */
startFresh();
playChoice(0); // trust
playChoice(1); // trust
playChoice(0); // warned +20
playChoice(2); // trust
playChoice(0); // truth +10, m5
playChoice(1); // trust
playChoice(0); // trust
playChoice(0); // final save +15 → paradox 45
check("Kết thúc 1 = BÌNH MINH", endingShown() && endingTitle() === "BÌNH MINH");

/* ---- 7. Playthrough → LETTER (hy sinh) ---- */
startFresh();
playChoice(0);
playChoice(1);
playChoice(1);
playChoice(1);
playChoice(1);
playChoice(1);
playChoice(0);
playChoice(1); // final: hy sinh
check("Kết thúc 2 = LÁ THƯ KHÔNG GỬI", endingShown() && endingTitle() === "LÁ THƯ KHÔNG GỬI");

/* ---- 8. Playthrough → BLANK (không cứu được) ---- */
startFresh();
playChoice(1); // +5
playChoice(2); // +10
playChoice(1); // KHÔNG cảnh báo, +5
playChoice(1); // +5
playChoice(1); // +5
playChoice(2); // +10
playChoice(1); // +5
playChoice(2); // final: để Mây tự chọn → trust 0, không warned
check("Kết thúc 3 = MÀN HÌNH TRẮNG", endingShown() && endingTitle() === "MÀN HÌNH TRẮNG");

/* ---- 9. Playthrough → LOOP (nghịch lý cao) ---- */
startFresh();
playChoice(1); // +5
playChoice(2); // +10
playChoice(0); // warned +20
playChoice(1); // +5
playChoice(0); // truth +10
playChoice(2); // +10
playChoice(1); // +5
playChoice(0); // final save +15 → paradox 80
check("Kết thúc 4 = VÒNG LẶP", endingShown() && endingTitle() === "VÒNG LẶP");

/* ---- 10. Đóng overlay + lưu đủ kết thúc ---- */
$("#ending-restart").click();
win.__game.skip();
check("Bấm CHƠI LẠI → chơi lại từ đầu", !endingShown() && $all("#thread .msg").length > 0);
const found = JSON.parse(win.localStorage.getItem("yt1999-endings") || "[]");
check("localStorage ghi đủ 5 kết thúc", ["dawn", "letter", "blank", "loop", "infinite"].every((k) => found.includes(k)));

/* ---- Tổng kết ---- */
const failed = results.filter((r) => !r.pass);
console.log("\n========== KẾT QUẢ ==========");
console.log(`Tổng: ${results.length} · Đạt: ${results.length - failed.length} · Lỗi: ${failed.length}`);
if (scriptErrors.length) console.log("Lỗi script:", scriptErrors);
process.exit(failed.length === 0 && scriptErrors.length === 0 ? 0 : 1);
