/* ============================================================
   NHẮN TIN VỚI NĂM 1999 — game giải đố tương tác
   Pure JavaScript · 5 kết thúc · 8 mảnh ký ức
   ============================================================ */
"use strict";

/* ---------------- Helpers ---------------- */
function $(sel) { return document.querySelector(sel); }
function $all(sel) { return document.querySelectorAll(sel); }
function clamp(min, value, max) { return Math.max(min, Math.min(max, value)); }

/* ---------------- Sound ---------------- */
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
  tone(freq, dur, type, vol, delay) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + (delay || 0);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol || 0.14, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  },
  play(name) {
    if (this.muted || !this.ensure()) return;
    if (name === "click") this.tone(760, 0.05, "triangle", 0.09);
    else if (name === "send") { this.tone(520, 0.07, "square", 0.07); this.tone(780, 0.08, "square", 0.06, 0.07); }
    else if (name === "receive") { this.tone(660, 0.09, "sine", 0.12); this.tone(880, 0.1, "sine", 0.1, 0.09); }
    else if (name === "glitch") { this.tone(180, 0.12, "sawtooth", 0.08); this.tone(90, 0.16, "sawtooth", 0.07, 0.06); }
    else if (name === "sparkle") { [880, 1174, 1568].forEach((f, i) => this.tone(f, 0.14, "sine", 0.11, i * 0.08)); }
    else if (name === "ending") { [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.3, "triangle", 0.13, i * 0.15)); }
  }
};

/* ---------------- State ---------------- */
const state = {
  node: null,
  paradox: 0,
  trust: 0,
  warned: false,
  toldTruth: false,
  result: null,
  memories: new Set(),
  started: false,
  finished: false
};

function snapshot() {
  return {
    result: state.result,
    trust: state.trust,
    warned: state.warned,
    toldTruth: state.toldTruth,
    paradox: state.paradox,
    memoryCount: state.memories.size
  };
}

/* ---------------- Ending logic (thuần — dễ kiểm thử) ---------------- */
function computeEnding(s) {
  if (s.result === "sacrifice") return "letter";
  const saved = s.result === "save" ? true : (s.trust >= 2 && s.warned);
  if (!saved) return "blank";
  if (s.memoryCount >= 8 && s.toldTruth && s.paradox <= 60) return "infinite";
  if (s.paradox <= 60) return "dawn";
  return "loop";
}

/* ---------------- Memories (8 mảnh ký ức) ---------------- */
const MEMORIES = {
  m1: { icon: "📻", name: "Tiệm radio Ba Mây", text: "Tiệm radio nhỏ ấm ánh đèn, nơi chiếc điện thoại kỳ lạ được sinh ra." },
  m2: { icon: "🌿", name: "Con dốc nhà em", text: "Con dốc đầy hoa dại nơi Mây ngồi đàn mỗi chiều." },
  m3: { icon: "🔧", name: "Sơ đồ chiếc điện thoại", text: "Bản vẽ nguệch ngoạc của ba Mây, với một bóng bán dẫn lạ không có trong sách." },
  m4: { icon: "🌙", name: "Lá thư nháp viết cho mẹ", text: "Mây viết dở lá thư cho mẹ, rồi gấp lại giấu dưới gối." },
  m5: { icon: "📰", name: "Ảnh chụp báo năm 2026", text: "Bức ảnh chụp bài báo về chuyến xe định mệnh — bằng chứng bạn đến từ tương lai." },
  m6: { icon: "🎶", name: "Bài 'Đêm Trôi Qua Đèo'", text: "Lời bài hát Mây tự viết cho phần dự thi — bạn là người đầu tiên nghe trọn vẹn." },
  m7: { icon: "🎫", name: "Vé xe đò 13/3/1999", text: "Tấm vé xe đò đã bấm lỗ — chuyến đi lẽ ra đã định đoạt tất cả." },
  m8: { icon: "🎙️", name: "Ghi âm giọng Mây", text: "Ghi âm giọng hát trong trẻo, kẹt trong chiếc điện thoại pin yếu." }
};

function addMemory(id) {
  if (state.memories.has(id)) return;
  state.memories.add(id);
  const item = MEMORIES[id];
  renderMemories();
  Sound.play("sparkle");
  showToast("✦ Mảnh ký ức: " + item.name + " (" + state.memories.size + "/8)");
}

/* ---------------- HUD ---------------- */
function renderHUD() {
  const bar = $("#paradox-bar");
  bar.style.width = state.paradox + "%";
  bar.parentElement.classList.toggle("danger", state.paradox >= 40);
  $("#paradox-value").textContent = state.paradox + "%";
  const dots = $("#trust-dots");
  dots.replaceChildren();
  for (let i = 0; i < 6; i += 1) {
    const dot = document.createElement("i");
    if (i < state.trust) dot.className = "on";
    dots.append(dot);
  }
  $("#memory-count").textContent = state.memories.size + "/8";
  const echo = $("#memory-count-echo");
  if (echo) echo.textContent = state.memories.size + "/8";
}

function renderMemories() {
  const grid = $("#memory-grid");
  grid.replaceChildren();
  Object.keys(MEMORIES).forEach((id) => {
    const item = MEMORIES[id];
    const found = state.memories.has(id);
    const cell = document.createElement("div");
    cell.className = "memory-cell" + (found ? " found" : "");
    cell.title = found ? item.text : "Chưa tìm thấy";
    cell.innerHTML = "<b>" + item.icon + "</b><span>" + (found ? item.name : "?????") + "</span>";
    grid.append(cell);
  });
  renderHUD();
}

/* ---------------- News panel (tương lai thay đổi theo lựa chọn) ---------------- */
function getNewsItems() {
  const items = [];
  items.push(state.warned
    ? {
        title: "Chuyến xe đêm 13/3/1999 đột ngột bị hoãn",
        text: "\"Tài xế tự nhiên báo hỏng xe, chúng tôi không hiểu vì sao\" — không có tai nạn nào được ghi nhận trên Đèo Bảo Lộc đêm đó. Đến nay vẫn là bí ẩn.",
        src: "BÁO ĐÊM · 15/12/2026 · VỪA CẬP NHẬT",
        glitch: false
      }
    : {
        title: "\"Nhìn lại 27 năm\" — Vụ tai nạn xe đò đêm 13/3/1999",
        text: "Đêm 13/3/1999, xe đò giường nằm xuất bến 0 giờ 30 đã gặp nạn trên Đèo Bảo Lộc lúc 2 giờ 15 sáng. 3 người thiệt mạng, 7 người bị thương.",
        src: "BÁO ĐÊM · 15/12/2026",
        glitch: false
      });
  if (state.toldTruth) {
    items.push({
      title: "Điện thoại \"nhắn về quá khứ\" được rao với giá 0 đồng",
      text: "Chiếc điện thoại lạ ở tiệm đồ cũ chỉ rung lên với đúng một người. Chủ tiệm: \"Nó tự chọn chủ nhân.\"",
      src: "NGOISAO.SAIGON · 15/12/2026",
      glitch: false
    });
  }
  if (state.paradox >= 40) {
    items.push({
      title: "BÀI VIẾT NÀY KHÔNG CÒN TỒN TẠI",
      text: "▚▓ 13/03/19?? · KHÔNG GHI NHẬN · DÒNG THỜI GIAN KHÔNG ỔN ĐỊNH ▓▚",
      src: "▓▓▓▓ · ▓▓▓▓",
      glitch: true
    });
  }
  return items;
}

function renderNews() {
  const list = $("#news-list");
  list.replaceChildren();
  getNewsItems().forEach((item) => {
    const clip = document.createElement("article");
    clip.className = "clipping" + (item.glitch ? " glitched" : "");
    clip.innerHTML =
      "<b>" + item.title + "</b><p>" + item.text + "</p><span class=\"src\">" + item.src + "</span>";
    list.append(clip);
  });
}

/* ---------------- Effects ---------------- */
function applyFx(fx) {
  if (!fx) return;
  if (fx.paradox) {
    state.paradox = clamp(0, state.paradox + fx.paradox, 100);
    flashGlitch();
  }
  if (fx.trust) state.trust = clamp(0, state.trust + fx.trust, 6);
  if (fx.warned) state.warned = true;
  if (fx.toldTruth) state.toldTruth = true;
  if (fx.result) {
    if (fx.result === "auto") {
      state.result = (state.trust >= 2 && state.warned) ? "save" : "auto";
    } else {
      state.result = fx.result;
    }
  }
  if (fx.memory) addMemory(fx.memory);
  renderNews();
  renderHUD();
}

function flashGlitch() {
  Sound.play("glitch");
  const hud = $("#hud");
  hud.classList.remove("glitch-flash");
  void hud.offsetWidth;
  hud.classList.add("glitch-flash");
}

/* ---------------- Messenger (hàng đợi tin nhắn, hỗ trợ tức thời) ---------------- */
let seqQueue = [];
let pendingTimer = null;
let typingTimer = 0;
let skipping = false;

function setTyping(on) {
  const status = $("#chat-status");
  status.classList.toggle("typing", on);
  status.textContent = on ? "Mây đang gõ" : "Đang kết nối sóng...";
}

function appendMessage(msg) {
  const thread = $("#thread");
  const el = document.createElement("div");
  el.className = "msg " + (msg.from === "may" ? "may" : msg.from === "me" ? "me" : "sys") + (msg.glitch ? " glitch" : "");
  el.innerHTML =
    "<div class=\"bubble\">" + msg.text + "</div>" +
    (msg.stamp ? "<span class=\"stamp\">" + msg.stamp + "</span>" : "");
  thread.append(el);
  thread.scrollTop = thread.scrollHeight;
  if (msg.from === "may") Sound.play("receive");
  if (msg.from === "me") Sound.play("send");
}

function playSequence(list, done) {
  seqQueue.push({ list: list, index: 0, done: done || null });
  stepSequence();
}

function stepSequence() {
  if (skipping || pendingTimer !== null) return;
  const job = seqQueue[0];
  if (!job) {
    setTyping(false);
    $("#skip-btn").classList.add("hide");
    return;
  }
  if (job.index >= job.list.length) {
    seqQueue.shift();
    const done = job.done;
    if (done) done();
    stepSequence();
    return;
  }
  const msg = job.list[job.index];
  job.index += 1;
  if (msg.from === "may") setTyping(true);
  $("#skip-btn").classList.remove("hide");
  const delay = 520 + Math.random() * 380;
  pendingTimer = setTimeout(() => {
    pendingTimer = null;
    setTyping(false);
    appendMessage(msg);
    stepSequence();
  }, msg.from === "sys" ? Math.min(delay, 420) : delay);
}

function skipSequence() {
  skipping = true;
  if (pendingTimer !== null) { clearTimeout(pendingTimer); pendingTimer = null; }
  clearTimeout(typingTimer);
  setTyping(false);
  while (seqQueue.length > 0) {
    const job = seqQueue[0];
    while (job.index < job.list.length) appendMessage(job.list[job.index++]);
    seqQueue.shift();
    if (job.done) job.done();
  }
  skipping = false;
  $("#skip-btn").classList.add("hide");
}

/* ---------------- Toast ---------------- */
let toastTimer = 0;
function showToast(text) {
  const toast = $("#toast");
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ---------------- Cốt truyện ---------------- */
const START_NODE = "n1";

const STORY = {
  n1: {
    stamp: "23:47 · 12/03/1999",
    msgs: [
      { from: "sys", text: "— TÍN HIỆU LẠ · 23:47 · 12/03/1999 —" },
      { from: "may", text: "Alo...? Có ai ở đầu dây bên kia không?" },
      { from: "may", text: "Mình là Mây. Chiếc điện thoại ba mình tự lắp bỗng sáng lên lúc nửa đêm." },
      { from: "may", text: "Nó hiện ra số của bạn đầu tiên. Xin lỗi nếu làm phiền... chỉ là đêm nay mình không ngủ được." }
    ],
    choice: {
      options: [
        { label: "Chào Mây, mình nghe rõ đây.", next: "n1a", fx: { trust: 1 } },
        { label: "Bạn là ai, và sao bạn có số của mình?", next: "n1b", fx: { paradox: 5 } },
        { label: "Nửa đêm rồi mà... có chuyện gì à?", next: "n1c", fx: { trust: 1 } }
      ]
    }
  },
  n1a: {
    stamp: "23:52 · 12/03/1999",
    msgs: [{ from: "may", text: "Cảm ơn bạn... thật đấy. Mình tưởng chiếc điện thoại hỏng đến nơi rồi." }],
    then: "n2"
  },
  n1b: {
    stamp: "23:52 · 12/03/1999",
    msgs: [
      { from: "may", text: "Mình cũng không biết... ba mình bảo nó \"bắt được sóng của những người chưa sinh\"." },
      { from: "may", text: "Nhưng bạn trả lời thật rồi. Kinh chưa!" }
    ],
    then: "n2"
  },
  n1c: {
    stamp: "23:52 · 12/03/1999",
    msgs: [{ from: "may", text: "Có... và không. Ngày mai mình đi Sài Gòn. Tim mình đập nhanh quá." }],
    then: "n2"
  },

  n2: {
    stamp: "00:02 · 13/03/1999",
    msgs: [
      { from: "may", text: "Mình được nhận suất dự thi vào Nhạc viện. Mình chơi guitar từ năm 9 tuổi." },
      { from: "may", text: "Đây là cơ hội duy nhất trong đời mình." },
      { from: "may", text: "Xe đò chạy lúc 0 giờ 30. Vali soạn xong từ chiều rồi." }
    ],
    choice: {
      options: [
        { label: "Kể cho anh nghe về quê em đi.", next: "n2a", fx: { memory: "m2", trust: 1 } },
        { label: "Chúc em thi thật tốt nhé!", next: "n2b", fx: { trust: 1 } },
        { label: "Khoan... hôm nay là ngày mấy?", next: "n2c", fx: { paradox: 10 } }
      ]
    }
  },
  n2a: {
    stamp: "00:05 · 13/03/1999",
    msgs: [
      { from: "may", text: "Quê mình có con dốc dài, chiều nào cũng đầy hoa dại..." },
      { from: "may", text: "Mình hay ngồi đó đàn đến khi trời tối. Giá mà bạn nghe được." }
    ],
    then: "n3"
  },
  n2b: {
    stamp: "00:05 · 13/03/1999",
    msgs: [{ from: "may", text: "Bạn thật tử tế... Mình sẽ thi thật tốt. Để còn về kể cho bạn nghe." }],
    then: "n3"
  },
  n2c: {
    stamp: "00:05 · 13/03/1999",
    msgs: [
      { from: "may", text: "Hôm nay 12/3... à không, đồng hồ nhà mình vừa điểm 0 giờ. Đã là 13/3 rồi." },
      { from: "may", text: "Sao bạn hỏi vậy? Trông bạn biết trước gì rồi thì phải..." }
    ],
    then: "n3"
  },

  n3: {
    stamp: "00:15 · 13/03/1999",
    msgs: [
      { from: "sys", text: "— ĐIỆN THOẠI CỦA BẠN · 00:15 · 15/12/2026 · BÁO ĐÊM VỪA CẬP NHẬT —" },
      { from: "may", text: "Này bạn... mình sợ chuyến xe này. Từ chiều lòng mình cứ nóng bừng." }
    ],
    choice: {
      options: [
        { label: "Mây, nghe này. ĐỪNG lên chuyến xe đó.", next: "n3a", fx: { warned: true, paradox: 20 } },
        { label: "Em có tin vào linh cảm không?", next: "n3b", fx: { paradox: 5 } },
        { label: "Anh ở đây mà. Kể anh nghe đi.", next: "n3c", fx: { trust: 1 } }
      ]
    }
  },
  n3a: {
    stamp: "00:19 · 13/03/1999",
    msgs: [
      { from: "may", text: "Bạn... làm sao bạn biết về chuyến xe?" },
      { from: "may", text: "Người mình gai lên... nhưng mình sẽ nghe lời bạn. Mình không lên xe đó." }
    ],
    then: "n4"
  },
  n3b: {
    stamp: "00:19 · 13/03/1999",
    msgs: [{ from: "may", text: "Có. Và linh cảm bảo mình đừng hỏi thêm điều gì nữa." }],
    then: "n4"
  },
  n3c: {
    stamp: "00:19 · 13/03/1999",
    msgs: [{ from: "may", text: "Tim mình đập chậm lại rồi... Cảm ơn anh. Tự nhiên gọi bằng 'anh' rồi đấy." }],
    then: "n4"
  },

  n4: {
    stamp: "00:31 · 13/03/1999",
    msgs: [
      { from: "may", text: "Ba mình là thợ sửa radio. Ông lắp chiếc điện thoại này từ đồ bỏ đi." },
      { from: "may", text: "Ông bảo nó \"bắt được sóng của những người chưa sinh\". Nghe điên nhỉ?" }
    ],
    choice: {
      options: [
        { label: "Nhìn sơ đồ ba em vẽ được không?", next: "n4a", fx: { memory: "m3" } },
        { label: "\"Những người chưa sinh\"... ý ba em là gì?", next: "n4b", fx: { paradox: 5 } },
        { label: "Nghe như cổ tích. Nhưng anh tin.", next: "n4c", fx: { trust: 1 } }
      ]
    }
  },
  n4a: {
    stamp: "00:36 · 13/03/1999",
    msgs: [
      { from: "may", text: "Đây nhé, ông vẽ nguệch ngoạc lắm... [Mây gửi ảnh sơ đồ]" },
      { from: "may", text: "Mảnh ghép lạ nhất là cái bóng bán dẫn không có trong sách nào của ông." }
    ],
    then: "n5"
  },
  n4b: {
    stamp: "00:36 · 13/03/1999",
    msgs: [
      { from: "may", text: "Ba bảo: \"Có những người chưa sinh nhưng đã sống rồi.\"" },
      { from: "may", text: "Nghe xong mình không ngủ được cả tuần." }
    ],
    then: "n5"
  },
  n4c: {
    stamp: "00:36 · 13/03/1999",
    msgs: [{ from: "may", text: "Cổ tích mà thành thật thì sao nhỉ... Giống như anh vậy đó." }],
    then: "n5"
  },

  n5: {
    stamp: "00:44 · 13/03/1999",
    msgs: [{ from: "may", text: "Anh ơi... anh là ai, thật sự? Đêm nay mình dũng cảm lắm, hỏi gì cũng dám." }],
    choice: {
      options: [
        {
          label: "Anh ở năm 2026. Anh đọc về chuyến xe ấy trên báo.",
          next: "n5a",
          fx: { toldTruth: true, trust: 2, paradox: 10, memory: "m5" }
        },
        { label: "Anh là một người bạn... từ rất xa.", next: "n5b", fx: { paradox: 5 } },
        { label: "Điều quan trọng là em phải tin anh.", next: "n5c", fx: { trust: 1 } }
      ]
    }
  },
  n5a: {
    stamp: "00:48 · 13/03/1999",
    msgs: [
      { from: "may", text: "..." },
      { from: "may", text: "Mình đã nghi mà. Tin nhắn của anh chẳng giống ai ở thời mình cả." },
      { from: "may", text: "2026... vậy lúc đó mình bao nhiêu tuổi rồi anh?" }
    ],
    then: "n6"
  },
  n5b: {
    stamp: "00:48 · 13/03/1999",
    msgs: [
      { from: "may", text: "Bạn bè không ai nhắn lúc nửa đêm mà kỳ lạ thế này đâu." },
      { from: "may", text: "Nhưng thôi... mình tin anh. Chọn tin vậy cho dễ ngủ." }
    ],
    then: "n6"
  },
  n5c: {
    stamp: "00:48 · 13/03/1999",
    msgs: [{ from: "may", text: "Mình tin. Dù không hiểu gì cả. Đêm nay lạ thật đấy..." }],
    then: "n6"
  },

  n6: {
    stamp: "00:52 · 13/03/1999",
    msgs: [
      { from: "may", text: "Tin vui: chuyến xe bị hoãn! Tài xế báo hỏng." },
      { from: "may", text: "Nhưng mình vẫn bất an... Nếu không phải chiếc xe, thì là gì đây?" }
    ],
    choice: {
      options: [
        { label: "Hát cho anh nghe bài em dự thi đi.", next: "n6a", fx: { memory: "m6", trust: 1 } },
        { label: "Không có gì đâu. Bình minh sẽ đến mà.", next: "n6b", fx: { trust: 1 } },
        { label: "Mọi thứ đang thay đổi vì anh... anh sợ lắm.", next: "n6c", fx: { paradox: 10 } }
      ]
    }
  },
  n6a: {
    stamp: "00:58 · 13/03/1999",
    msgs: [
      { from: "may", text: "[ghi âm 0:47] Bài \"Đêm Trôi Qua Đèo\" — em tự viết lời đấy." },
      { from: "may", text: "Anh là người đầu tiên nghe trọn vẹn nó." }
    ],
    then: "n7"
  },
  n6b: {
    stamp: "00:58 · 13/03/1999",
    msgs: [{ from: "may", text: "Bình minh... nghe đẹp nhỉ. Anh nói thế mình yên tâm hẳn." }],
    then: "n7"
  },
  n6c: {
    stamp: "00:58 · 13/03/1999",
    msgs: [{ from: "may", text: "Đừng sợ. Dù có chuyện gì xảy ra... tối nay mình thật vui vì gặp anh." }],
    then: "n7"
  },

  n7: {
    stamp: "01:12 · 13/03/1999",
    msgs: [
      { from: "may", text: "Màn hình điện thoại chập chờn rồi. Pin yếu lắm rồi..." },
      { from: "may", text: "Mình cảm thấy... nếu tin nhắn ngừng, mình sẽ mất anh." }
    ],
    choice: {
      options: [
        { label: "Anh sẽ không để mất em. Tin anh.", next: "n7a", fx: { trust: 1 } },
        { label: "Anh sợ mình đang làm hỏng mọi thứ.", next: "n7b", fx: { paradox: 5 } },
        { label: "Mây này... anh muốn nghe em hát lần nữa.", next: "n7c", fx: { memory: "m8" } }
      ]
    }
  },
  n7a: {
    stamp: "01:18 · 13/03/1999",
    msgs: [{ from: "may", text: "Anh nói rồi nhé. Giữ lời đấy!" }],
    then: "n8"
  },
  n7b: {
    stamp: "01:18 · 13/03/1999",
    msgs: [{ from: "may", text: "Đừng nghĩ vậy mà. Đêm nay là đêm đẹp nhất năm nay của mình." }],
    then: "n8"
  },
  n7c: {
    stamp: "01:18 · 13/03/1999",
    msgs: [
      { from: "may", text: "[ghi âm ngắn] ...♪..." },
      { from: "may", text: "Hát xong thì pin yếu thật rồi. Hẹn anh lần sau nhé." }
    ],
    then: "n8"
  },

  n8: {
    stamp: "01:26 · 13/03/1999",
    msgs: [
      { from: "sys", text: "— SÓNG YẾU · 01:26 · 13/03/1999 —" },
      { from: "may", text: "Xe chạy bù chuyến cuối rồi anh ạ. Người ta gọi ầm ĩ ngoài cổng." },
      { from: "may", text: "Nói cho em biết phải làm gì. Lần cuối thôi... em hứa." }
    ],
    choice: {
      options: [
        {
          label: "ĐỪNG LÊN XE. Anh biết điều gì sẽ xảy ra... anh không thể mất em.",
          next: "final_route",
          fx: { result: "save", toldTruth: true, paradox: 15 }
        },
        {
          label: "Hãy lên xe đi. Nhưng quên anh đi — anh để mọi thứ đúng như vốn có.",
          next: "final_route",
          fx: { result: "sacrifice" }
        },
        {
          label: "Em hãy tự chọn đi, Mây. Dù em chọn gì... anh vẫn ở đây.",
          next: "final_route",
          fx: { result: "auto" }
        }
      ]
    }
  },

  final_route: { route: true },

  /* ---------------- 5 kết thúc ---------------- */
  end_dawn: {
    stamp: "07:00 · 15/12/2026",
    ending: "dawn",
    msgs: [
      { from: "may", text: "Mình không lên xe." },
      { from: "may", text: "Mình sẽ đi chuyến sáng. Và mình sẽ tìm anh — hai mươi bảy năm nữa, nhất định." },
      { from: "sys", text: "— 07:00 · 15/12/2026 · Một người phụ nữ mở cửa tiệm cà phê nhỏ, tay cầm chiếc điện thoại xanh. —" },
      { from: "may", text: "Cuối cùng... mình cũng được nghe giọng anh ngoài đời thật." }
    ]
  },
  end_letter: {
    stamp: "02:15 · 13/03/1999",
    ending: "letter",
    msgs: [
      { from: "may", text: "Em lên xe rồi. Nhưng em sẽ sống thật tốt, anh nhé." },
      { from: "may", text: "Cảm ơn người lạ của đêm 12/3. Hẹn gặp — nếu chúng ta có duyên." },
      { from: "sys", text: "— Tin nhắn cuối cùng không bao giờ được gửi. —" }
    ]
  },
  end_blank: {
    stamp: "??:?? · ??/??/????",
    ending: "blank",
    msgs: [
      { from: "may", text: "Anh ơi... em thấy mọi thứ nhòe đi...", glitch: true },
      { from: "sys", text: "— ▚ TÍN HIỆU MẤT · DÒNG THỜI GIAN KHÔNG ỔN ĐỊNH ▚ —", glitch: true },
      { from: "sys", text: "— Tin nhắn này không bao giờ được gửi. —" }
    ]
  },
  end_loop: {
    stamp: "23:47 · 12/03/1999",
    ending: "loop",
    msgs: [
      { from: "may", text: "Mình vẫn ở đây... Đêm 12/3 lại bắt đầu." },
      { from: "may", text: "Nhưng tin nhắn của anh thì mới mỗi ngày. Anh vẫn ở đó chứ?" },
      { from: "sys", text: "— 23:47 · 12/03/1999 · LẦN THỨ ? —" }
    ]
  },
  end_infinite: {
    stamp: "∞",
    ending: "infinite",
    msgs: [
      { from: "may", text: "Anh ơi, nghe này... chiếc điện thoại tự rung lên." },
      { from: "may", text: "Nó gửi đi một tin nhắn mà em chưa hề viết: \"Gửi người bạn năm 2026 — nếu anh nhận được tin này...\"" },
      { from: "sys", text: "— ...nghĩa là em đã gửi nó từ rất lâu rồi. Và anh sẽ lại gửi cho em. Vô hạn. —" }
    ]
  }
};

const ENDINGS = {
  dawn: {
    icon: "🌅",
    no: "KẾT THÚC 1 / 5",
    title: "BÌNH MINH",
    cls: "ending-dawn",
    text: "Mây đã không lên chuyến xe định mệnh. Hai mươi bảy năm sau, dưới ánh nắng đầu ngày, hai người cuối cùng cũng gặp nhau — không còn ô cửa kính thời gian nào ngăn cách nữa.",
    quote: "Mình sẽ tìm anh — hai mươi bảy năm nữa, nhất định."
  },
  letter: {
    icon: "💌",
    no: "KẾT THÚC 2 / 5",
    title: "LÁ THƯ KHÔNG GỬI",
    cls: "ending-letter",
    text: "Bạn chọn để mọi thứ đúng như vốn có, đánh đổi bằng ký ức về chính mình. Mây sống trọn một đời, còn bạn giữ mãi một cái tên mà không ai biết tồn tại.",
    quote: "Cảm ơn người lạ của đêm 12/3."
  },
  blank: {
    icon: "⏳",
    no: "KẾT THÚC 3 / 5",
    title: "MÀN HÌNH TRẮNG",
    cls: "ending-blank",
    text: "Nghịch lý chồng chất đã phá vỡ dòng thời gian. Chuyến xe, tiệm radio, con dốc hoa dại... và cả Mây — tất cả chưa từng tồn tại.",
    quote: "Tin nhắn này không bao giờ được gửi."
  },
  loop: {
    icon: "🔁",
    no: "KẾT THÚC 4 / 5",
    title: "VÒNG LẶP",
    cls: "ending-loop",
    text: "Mây được cứu, nhưng cái giá là một đêm lặp lại vô hạn. May mắn thay, những tin nhắn của bạn thì luôn mới — mỗi ngày một khác.",
    quote: "Anh vẫn ở đó chứ?"
  },
  infinite: {
    icon: "🌟",
    no: "KẾT THÚC 5 / 5 · ẨN",
    title: "LỜI NHẮN VÔ HẠN",
    cls: "ending-infinite",
    text: "Bạn tìm thấy sự thật cuối cùng: chính Mây là người để lại chiếc điện thoại trong tương lai cho bạn. Hai người gửi nó qua lại cho nhau — một vòng lặp vô hạn của những lời nhắn chưa bao giờ bắt đầu.",
    quote: "Nghĩa là em đã gửi nó từ rất lâu rồi."
  }
};

/* ---------------- Điều phối truyện ---------------- */
function goNode(id) {
  const node = STORY[id];
  if (!node) return;
  state.node = id;
  if (node.route) {
    const key = computeEnding(snapshot());
    goNode("end_" + key);
    return;
  }
  playSequence(node.msgs, () => {
    if (node.ending) { showEnding(node.ending); return; }
    if (node.choice) { renderComposer(node.choice); return; }
    if (node.then) goNode(node.then);
  });
}

function renderComposer(choice) {
  const wrap = $("#choices");
  wrap.replaceChildren();
  choice.options.forEach((opt, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice";
    btn.innerHTML = "<i>" + String.fromCharCode(65 + index) + "</i><span>" + opt.label + "</span>";
    btn.addEventListener("click", () => chooseOption(index));
    wrap.append(btn);
  });
  $("#composer-waiting").classList.add("hide");
  $("#composer-label").textContent = "CHỌN CÂU TRẢ LỜI CỦA BẠN";
  $("#chat-status").textContent = "Đang chờ bạn trả lời";
}

function clearComposer() {
  $("#choices").replaceChildren();
  $("#composer-waiting").classList.remove("hide");
  $("#composer-label").textContent = "TÍN HIỆU ĐANG TRUYỀN...";
}

function chooseOption(index) {
  const node = STORY[state.node];
  if (!node || !node.choice) return;
  const opt = node.choice.options[index];
  if (!opt) return;
  Sound.play("send");
  appendMessage({ from: "me", text: opt.label, stamp: "00:xx · 2026" });
  applyFx(opt.fx);
  clearComposer();
  goNode(opt.next);
}

function recordEnding(key) {
  try {
    const found = JSON.parse(localStorage.getItem("yt1999-endings") || "[]");
    if (!found.includes(key)) {
      found.push(key);
      localStorage.setItem("yt1999-endings", JSON.stringify(found));
    }
  } catch (err) { /* localStorage có thể bị chặn — bỏ qua */ }
}

function showEnding(key) {
  state.finished = true;
  recordEnding(key);
  Sound.play("ending");
  const data = ENDINGS[key];
  const card = $("#ending-card");
  card.className = "ending-card " + data.cls;
  $("#ending-badge").textContent = data.icon;
  $("#ending-no").textContent = data.no;
  $("#ending-title").textContent = data.title;
  $("#ending-text").textContent = data.text;
  $("#ending-quote").textContent = "\"" + data.quote + "\"";
  $("#ending-paradox").textContent = state.paradox + "%";
  $("#ending-trust").textContent = state.trust + "/6";
  $("#ending-memories").textContent = state.memories.size + "/8";
  $("#ending-overlay").hidden = false;
}

/* ---------------- Khởi động / chơi lại ---------------- */
function startGame() {
  Sound.ensure();
  $("#title-overlay").hidden = true;
  state.started = true;
  renderNews();
  goNode(START_NODE);
}

function resetGame() {
  seqQueue = [];
  if (pendingTimer !== null) { clearTimeout(pendingTimer); pendingTimer = null; }
  state.node = null;
  state.paradox = 0;
  state.trust = 0;
  state.warned = false;
  state.toldTruth = false;
  state.result = null;
  state.memories = new Set();
  state.finished = false;
  state.started = true;
  $("#ending-overlay").hidden = true;
  $("#thread").replaceChildren();
  clearComposer();
  renderMemories();
  renderNews();
  renderHUD();
  goNode(START_NODE);
}

/* ---------------- Hotspot khám phá (3 mảnh ký ức ẩn) ---------------- */
const HOTSPOT_MEMORIES = [
  { id: "sticker-moon", memory: "m4" },
  { id: "radio-hot", memory: "m1" },
  { id: "ticket-clip", memory: "m7" }
];

function bindHotspots() {
  HOTSPOT_MEMORIES.forEach((spot) => {
    const el = $("#" + spot.id);
    if (!el) return;
    el.addEventListener("click", () => {
      Sound.play("click");
      if (state.memories.has(spot.memory)) {
        showToast("Bạn đã khám phá manh mối này rồi.");
        return;
      }
      addMemory(spot.memory);
      el.classList.add("found");
    });
  });
}

/* ---------------- Init ---------------- */
function init() {
  renderMemories();
  renderNews();
  renderHUD();
  clearComposer();
  bindHotspots();

  $("#start-btn").addEventListener("click", startGame);
  $("#ending-restart").addEventListener("click", resetGame);
  $("#sound-btn").addEventListener("click", () => {
    Sound.ensure();
    Sound.muted = !Sound.muted;
    $("#sound-btn").textContent = Sound.muted ? "🔇 Tắt tiếng" : "🔊 Âm thanh";
    showToast(Sound.muted ? "Đã tắt âm thanh." : "Đã bật âm thanh.");
  });
  $("#skip-btn").addEventListener("click", () => {
    Sound.play("click");
    skipSequence();
    $("#skip-btn").classList.add("hide");
  });
  $("#thread").addEventListener("scroll", () => {
    const thread = $("#thread");
    const nearBottom = thread.scrollHeight - thread.scrollTop - thread.clientHeight < 120;
    if (nearBottom) $("#skip-btn").classList.add("hide");
    else if (seqQueue.length > 0) $("#skip-btn").classList.remove("hide");
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !$("#ending-overlay").hidden) {
      $("#ending-overlay").hidden = true;
    }
  });
}

document.addEventListener("DOMContentLoaded", init);

/* ---------------- API kiểm thử ---------------- */
window.__game = {
  getState: () => state,
  computeEnding: computeEnding,
  skip: skipSequence,
  reset: resetGame,
  choose: chooseOption,
  goNode: goNode
};
