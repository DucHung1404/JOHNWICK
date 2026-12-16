/* Smoke test cho Giọt Nắng — Vụ Án Đêm Mưa — chạy: node tests/smoke-horror.mjs */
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

class MockAudioContext {
  constructor() { this.state = "running"; this.currentTime = 0; this.destination = {}; this.sampleRate = 44100; }
  resume() { this.state = "running"; return Promise.resolve(); }
  suspend() { return Promise.resolve(); }
  createGain() { return mockNode(); }
  createOscillator() { return mockNode(); }
  createBiquadFilter() { return mockNode(); }
  createDynamicsCompressor() { return mockNode(); }
  createBuffer(channels, length) {
    return { getChannelData: () => new Float32Array(length) };
  }
  createBufferSource() { return mockNode(); }
}

const scriptErrors = [];
const dom = await JSDOM.fromFile("index.html", {
  runScripts: "dangerously",
  resources: "usable",
  pretendToBeVisual: true,
  beforeParse(window) {
    window.AudioContext = MockAudioContext;
    window.addEventListener("error", (event) => scriptErrors.push(String(event.message)));
  }
});

const win = dom.window;
const doc = win.document;
if (doc.readyState !== "complete") {
  await new Promise((res) => win.addEventListener("load", res));
}
await new Promise((res) => setTimeout(res, 80));

const $ = (sel) => doc.querySelector(sel);
const $$ = (sel) => doc.querySelectorAll(sel);

function clickThroughDialogue(max = 14) {
  let n = 0;
  while (!$("#dialogue").hidden && n < max) {
    $("#dialogue").click();
    n += 1;
  }
  return n;
}
function closeDetailIfOpen() {
  if (!$("#detail-modal").hidden) $("#detail-close").click();
}
function clickHotspot(id) {
  doc.querySelector('.hotspot[data-id="' + id + '"]').click();
}
function navTo(index) {
  $$("#room-nav .room-btn")[index].click();
}

check("Không có lỗi script khi tải trang", scriptErrors.length === 0);
if (scriptErrors.length) console.log("  lỗi:", scriptErrors);

/* ---- 1. Mở đầu ---- */
check("Title overlay hiển thị khi tải trang", !$("#title-overlay").hidden);
$("#start-btn").click();
check("Bấm BƯỚC VÀO QUÁN → vào game", $("#title-overlay").hidden);
check("Hội thoại mở đầu của Minh Anh hiện ra", !$("#dialogue").hidden && $("#dialogue-text").textContent.length > 0);
clickThroughDialogue();
check("Hội thoại đóng sau khi đọc hết", $("#dialogue").hidden);

win.__game.setScares(false);

/* ---- 2. Manh mối mở NGAY khi bấm hotspot ---- */
clickHotspot("stage");
check("Bấm micro → mở thẻ chứng cứ ngay", !$("#detail-modal").hidden);
check("Chứng cứ có nội dung bằng chứng", $("#detail-body").textContent.includes("Mưa Trên Mái Ngói"));
closeDetailIfOpen();
check("Nhật ký ghi 1/12 manh mối", $("#clue-count").textContent === "1/12");

clickHotspot("photo-wall");
closeDetailIfOpen();
clickThroughDialogue(); // đoạn đối thoại mốc 2 manh mối
check("Đủ 2 manh mối → mở khóa Phòng của Hạ", !$$("#room-nav .room-btn")[1].classList.contains("locked"));

/* ---- 3. Phòng của Hạ ---- */
navTo(1);
check("Chuyển sang Phòng của Hạ", $("#scene-img").src.includes("room-ha"));
clickHotspot("desk-diary");
closeDetailIfOpen();
clickHotspot("gift-box");
closeDetailIfOpen();
clickHotspot("photo-shelf");
closeDetailIfOpen();
clickThroughDialogue(); // mốc 5 manh mối
check("Đủ 5 manh mối → mở khóa Kho bếp", !$$("#room-nav .room-btn")[2].classList.contains("locked"));

/* ---- 4. Hiện trường cháy ---- */
navTo(2);
check("Chuyển sang Kho bếp cháy đen", $("#scene-img").src.includes("fire-scene"));
clickHotspot("stage-floor");
closeDetailIfOpen();
clickHotspot("storage-shelf");
closeDetailIfOpen();
clickHotspot("evidence-bag");
closeDetailIfOpen();
clickThroughDialogue(); // mốc 8 manh mối
check("Đủ 8 manh mối → mở vòng Đối chiếu hồ sơ", !$$("#room-nav .room-btn")[3].classList.contains("locked"));

/* ---- 5. Buộc tội SAI → làm lại ---- */
navTo(3);
const truthId = win.__game.getTruthId();
const wrongSuspect = Array.from($$("#suspect-list .suspect-card")).find((c) => c.dataset.id !== truthId);
wrongSuspect.click();
check("Mở hồ sơ nghi phạm → có nút Buộc tội", !!$("#accuse-btn"));
$("#accuse-btn").click();
check("Buộc tội sai → hiện màn hình buộc tội sai", !$("#bad-overlay").hidden);
$("#bad-retry").click();
check("Xem lại chứng cứ → đóng màn hình sai", $("#bad-overlay").hidden);

/* ---- 6. Buộc tội ĐÚNG → kết thúc thật ---- */
doc.querySelector('.suspect-card[data-id="' + truthId + '"]').click();
$("#accuse-btn").click();
check("Buộc tội đúng → hiện kết thúc thật", !$("#ending-overlay").hidden);
check("Tiêu đề kết thúc thật", $("#ending-title").textContent === "BÌNH MINH SAU CƠN MƯA");

/* ---- 7. Chơi lại + hiệu ứng hù dọa ---- */
win.__game.reset();
clickThroughDialogue();
check("Chơi lại → dũng khí trở về 100%", $("#courage-value").textContent === "100%");

win.__game.setScares(true);
win.__game.setCourage(50);
check("Hù dọa flash được kích hoạt", win.__game.triggerScare("flash", "ĐỪNG QUAY LẠI.", 12) === true);
check("Dũng khí giảm sau khi bị hù", win.__game.getState().courage === 38);
check("Lớp jumpscare hiện, báo trạng thái truy cập và làm rung cảnh", $("#scare-layer").classList.contains("show") && $("#scare-layer").classList.contains("kind-flash") && $("#scare-layer").getAttribute("aria-hidden") === "false" && $("#scene").classList.contains("scare-shake"));

win.__game.setScares(false);
check("Tắt hù dọa → triggerScare bị chặn", win.__game.triggerScare("flash", "X", 12) === false);
check("Dũng khí không đổi khi đã tắt hù dọa", win.__game.getState().courage === 38);
win.__game.reset();
check("Chơi lại → lớp jumpscare được dọn sạch", !$("#scare-layer").classList.contains("show") && $("#scare-layer").getAttribute("aria-hidden") === "true" && !$("#scene").classList.contains("scare-shake"));

/* ---- 8. Ngọn nến tắt → đứng dậy đi tiếp ---- */
win.__game.setScares(true);
win.__game.setCourage(5);
win.__game.triggerScare("flash", "SAI RỒI.", 10);
check("Dũng khí về 0 → hiện màn hình ngã quỵ", !$("#collapse-overlay").hidden);
$("#collapse-retry").click();
check("Đứng dậy → dũng khí hồi 45%", win.__game.getState().courage === 45);
check("Màn hình ngã quỵ đóng", $("#collapse-overlay").hidden);

/* ---- Tổng kết ---- */
const failed = results.filter((r) => !r.pass);
console.log("\n========== KẾT QUẢ ==========");
console.log(`Tổng: ${results.length} · Đạt: ${results.length - failed.length} · Lỗi: ${failed.length}`);
if (scriptErrors.length) console.log("Lỗi script:", scriptErrors);
process.exit(failed.length === 0 && scriptErrors.length === 0 ? 0 : 1);
