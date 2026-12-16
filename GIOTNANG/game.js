/* ============================================================
   GIỌT NẮNG — Vụ Án Đêm Mưa
   Horror investigation game · Pure JavaScript
   ============================================================ */
"use strict";

/* ---------------- Helpers ---------------- */
function $(sel) { return document.querySelector(sel); }
function clamp(min, value, max) { return Math.max(min, Math.min(max, value)); }
function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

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
  tone(freq, dur, type, vol, delay, slideTo) {
    if (!this.ctx || this.muted) return;
    try {
      const t = this.ctx.currentTime + (delay || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    } catch (err) { /* âm thanh chỉ là phụ trợ */ }
  },
  noise(dur, vol, delay) {
    if (!this.ctx || this.muted) return;
    try {
      const ctx = this.ctx;
      const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      const t = ctx.currentTime + (delay || 0);
      src.buffer = buffer;
      gain.gain.setValueAtTime(vol || 0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(t);
      src.stop(t + dur + 0.03);
    } catch (err) { /* bỏ qua nếu trình duyệt không hỗ trợ */ }
  },
  play(name) {
    if (this.muted || !this.ensure()) return;
    if (name === "click") this.tone(620, 0.05, "triangle", 0.08);
    else if (name === "clue") { this.tone(523, 0.12, "sine", 0.1); this.tone(784, 0.16, "sine", 0.09, 0.08); }
    else if (name === "memory") { [392, 494, 587].forEach((f, i) => this.tone(f, 0.28, "sine", 0.08, i * 0.14)); }
    else if (name === "unlock") { this.tone(330, 0.14, "triangle", 0.1); this.tone(495, 0.2, "triangle", 0.09, 0.1); }
  },
  scare(kind) {
    if (this.muted || !this.ensure()) return;
    if (kind === "flash") {
      this.noise(0.14, 0.22);
      this.noise(0.42, 0.12, 0.08);
      this.tone(52, 0.82, "sawtooth", 0.18, 0, 28);
      this.tone(1180, 0.36, "sawtooth", 0.055, 0.04, 135);
      this.tone(78, 0.48, "triangle", 0.1, 0.12, 190);
    } else if (kind === "flicker") {
      this.tone(66, 0.58, "sine", 0.16, 0, 34);
      this.noise(0.24, 0.09, 0.06);
    } else {
      this.noise(0.65, 0.055);
      this.tone(1200, 0.5, "sine", 0.018, 0, 300);
    }
  },
  heartbeat() {
    if (this.muted || !this.ensure()) return;
    this.tone(52, 0.11, "sine", 0.2);
    this.tone(48, 0.1, "sine", 0.16, 0.17);
  }
};

/* ---------------- Speakers ---------------- */
const SPEAKERS = {
  mc: { name: "Minh Anh", role: "Em gái của Hạ · Nhà báo", portrait: "images/minh-anh.webp", color: "#a9c8ff" },
  ghost: { name: "Hạ", role: "Oán linh", portrait: "images/ghost.webp", color: "#ff707e", ghost: true },
  memory: { name: "Hạ", role: "Trong ký ức", portrait: "images/ha-alive.webp", color: "#ffc978" },
  narrator: { name: "Đêm mưa", role: "Hiện trường", portrait: "images/cafe.webp", color: "#9aa3b5" }
};

/* ---------------- Case data ---------------- */
const CLUES = {
  c1: {
    icon: "🎤", title: "Danh sách bài hát đêm cuối",
    text: "Tờ setlist ướt mưa được ép dưới chân micro. Bài cuối cùng bị gạch đi rồi viết lại bằng bút đỏ: “Mưa Trên Mái Ngói — hát cho Minh Anh nghe trước khi con bé vào đại học.”",
    key: "Hạ vẫn đang chuẩn bị cho tương lai. Cô ấy không có ý định biến mất đêm đó.",
    courage: 8,
    memory: {
      title: "KÝ ỨC · SÂN KHẤU GIỌT NẮNG",
      text: "“Bài này chị viết cho em,” Hạ cười dưới ánh đèn vàng. “Sau này dù trời mưa đến đâu, chỉ cần nghe nó là biết chị vẫn ở gần.”"
    }
  },
  c2: {
    icon: "🖼️", title: "Ảnh khai trương quán",
    text: "Bức ảnh chụp ngày Giọt Nắng mở cửa: Hạ đứng giữa những người thân nhất, tay cầm kéo cắt băng. Mặt sau ghi: “Ngày quán thành nhà. Mong sau này vẫn đủ mặt, không thiếu một ai.”",
    key: "Tất cả những người trong ảnh đều có chìa khóa hoặc quyền ra vào quán sau giờ đóng cửa.",
    courage: 5
  },
  c3: {
    icon: "📒", title: "Sổ thu chi bị xé trang",
    text: "Cuốn sổ ở quầy thu ngân mất toàn bộ trang của tháng 8/2016. Các khoản tiền mặt bị sửa bằng bút khác màu; số tổng cuối tháng không khớp với tiền gửi ngân hàng.",
    key: "Tài chính của quán đã bị can thiệp ngay trước vụ cháy.",
    courage: 5
  },
  c4: {
    icon: "✉️", title: "Mẩu giấy nhét dưới cửa",
    text: "Một mẩu giấy cháy xém: “Đừng hát bài đó nữa. Đêm mai sẽ không còn ai nghe đâu.” Chữ viết vội, mực nhòe vì nước mưa.",
    key: "Ít nhất một người biết đêm diễn cuối cùng quan trọng với Hạ — và muốn cô ấy im lặng.",
    courage: 4
  },
  c5: {
    icon: "📓", title: "Nhật ký của Hạ",
    text: "Trang 12/8/2016: “Em đã đối chiếu sổ phụ. Nếu anh ấy không dừng lại, em sẽ phải nói với cơ quan điều tra. Em đau lắm, vì người đó là người em tin nhất.” Trang sau bị xé mất.",
    key: "Hạ phát hiện hành vi sai trái của một người rất thân và định tố cáo trước đêm xảy ra vụ án.",
    courage: 8
  },
  c6: {
    icon: "🎁", title: "Hộp quà chưa kịp tặng",
    text: "Dưới gầm giường là hộp quà gói dở: một album chép tay “Mưa Trên Mái Ngói”, kèm thư: “Tặng Minh Anh tuổi 18. Chị không hứa sẽ hết mưa, chỉ hứa sẽ luôn che ô cho em.”",
    key: "Hạ biến mất trước sinh nhật em gái đúng hai ngày. Cô ấy còn quá nhiều điều chưa kịp làm.",
    courage: 12,
    memory: {
      title: "KÝ ỨC · CĂN PHÒNG NHỎ",
      text: "Hạ gói quà đến khuya, vừa gói vừa hát khẽ. “Con bé sắp lớn rồi,” cô nói với chiếc gương. “Mình phải ở đó khi nó cần.”"
    }
  },
  c7: {
    icon: "🛡️", title: "Hợp đồng bảo hiểm mới",
    text: "Hồ sơ bảo hiểm cháy nổ của quán được nâng hạn mức chỉ hai ngày trước vụ cháy. Phần người thụ hưởng và chữ ký phê duyệt thuộc về người cùng điều hành quán với Hạ.",
    key: "Vụ cháy mang lại lợi ích tài chính trực tiếp cho một người có quyền quản lý quán.",
    courage: 6
  },
  c8: {
    icon: "🧾", title: "Giấy nợ giấu trong hộp đàn",
    text: "Trong hộp guitar là giấy nhận nợ lãi cao, hạn thanh toán ngay sau tuần lễ xảy ra vụ cháy. Tài sản thế chấp được ghi là toàn bộ quán Giọt Nắng.",
    key: "Quán đang bị đặt lên bàn cân vì một khoản nợ mà Hạ không hề đồng ý gánh.",
    courage: 6
  },
  c9: {
    icon: "🔥", title: "Chiếc bật lửa khắc chữ",
    text: "Dưới sàn sân khấu cháy đen có một chiếc bật lửa kim loại bị nung cong. Hai chữ cái khắc tay vẫn còn đọc được, trùng với vật dụng cá nhân của một người trong hồ sơ.",
    key: "Điểm phát cháy đầu tiên nằm dưới sân khấu — không phải ở bảng điện như kết luận ban đầu.",
    courage: 7
  },
  c10: {
    icon: "🛢️", title: "Can nhựa trong kho bếp",
    text: "Chiếc can nhựa bị nóng chảy ở góc kho vẫn giữ hình dạng miệng rót. Báo cáo cũ ghi “không phát hiện chất dễ cháy”, nhưng vị trí cháy lan theo vệt dài từ sân khấu vào bếp.",
    key: "Ngọn lửa đã được dẫn đường. Đây không giống một vụ chập điện tự nhiên.",
    courage: 7
  },
  c11: {
    icon: "🧾", title: "Tập hồ sơ ngoại chứng",
    text: "Trong túi hồ sơ cũ có hóa đơn viện phí khuya 14/8/2016 và biên lai cây xăng ở một huyện cách quán hơn 30 km, kèm giờ in rõ ràng từ camera thu ngân.",
    key: "Hai người từng bị nghi ngờ đều có bằng chứng xuất hiện ở nơi khác trong thời điểm vụ cháy.",
    courage: 6
  },
  c12: {
    icon: "🩹", title: "Lời khai và vết sẹo cũ",
    text: "Biên bản bổ sung: một kỹ thuật viên bị bỏng nặng ở tay khi phá cửa sau cứu người. Nhân chứng còn nói đã thấy “một người đàn ông quen thuộc” quay lại quán lúc 23 giờ, tự mở cửa bằng chìa khóa riêng.",
    key: "Người phá cửa cứu nạn nhân không phải người quay lại quán trước khi lửa bùng lên.",
    courage: 8
  }
};

const SUSPECTS = [
  {
    id: "s1", name: "Hoàng Mỹ Lam", relation: "Bạn thân · Bạn hát đôi của Hạ", portrait: "images/suspect-s1.webp",
    facts: "Từng tranh cãi với Hạ vào chiều xảy ra vụ án vì lịch diễn và bài hát mới. Có tin nhắn nặng lời bị lưu trong hồ sơ.",
    note: "Cần đối chiếu thời gian biểu và bằng chứng ngoại phạm trước khi kết luận."
  },
  {
    id: "s2", name: "Vũ Đăng Khôi", relation: "Anh nuôi · Người cùng điều hành quán", portrait: "images/suspect-s2.webp",
    facts: "Giữ chìa khóa quán, phụ trách sổ sách, bảo hiểm và tiền mặt. Là người lo tang lễ và hỗ trợ gia đình Hạ suốt nhiều năm.",
    note: "Hồ sơ tài chính của quán có nhiều trang bị thiếu."
  },
  {
    id: "s3", name: "Trần Hoàng Bảo", relation: "Người yêu cũ của Hạ", portrait: "images/suspect-s3.webp",
    facts: "Từng nhiều lần tìm đến quán sau khi chia tay và gửi tin nhắn níu kéo. Có mặt gần khu vực trong ngày xảy ra vụ án.",
    note: "Cần kiểm tra lộ trình và các mốc thời gian từ hồ sơ ngoại chứng."
  },
  {
    id: "s4", name: "Lê Văn Tín", relation: "Chú kết nghĩa · Kỹ thuật âm thanh", portrait: "",
    facts: "Hiểu rõ hệ thống điện, giữ dụng cụ trong kho và từng nợ tiền vì cờ bạc. Là người bị bỏng khi phá cửa cứu người trong đêm cháy.",
    note: "Ảnh hồ sơ bị ẩm hỏng; lời khai của nhân chứng cần được đối chiếu."
  }
];

const CASE_TRUTH = "s2";
const REVEAL = {
  name: "Vũ Đăng Khôi",
  quote: "“Em gái của chị... chị chờ em lâu lắm rồi.”",
  text: "Những manh mối khớp lại: sổ sách bị làm giả, khoản nợ lấy quán làm thế chấp, hợp đồng bảo hiểm mới và chiếc bật lửa ở điểm phát cháy. Người Hạ định tố cáo là người cô tin nhất — anh nuôi và cũng là người cùng cô dựng nên Giọt Nắng. Đêm đó, hắn quay lại bằng chìa khóa riêng, gây án rồi phóng hỏa để xóa dấu vết và nhận tiền bảo hiểm."
};

const ROOMS = [
  {
    id: "cafe", name: "Quán Giọt Nắng", icon: "☕", image: "images/cafe.webp", blurb: "Sân khấu và những vị khách cuối cùng",
    hotspots: [
      { id: "stage", icon: "🎤", label: "Micro trên sân khấu", x: 35, y: 48, clue: "c1", scare: { kind: "flicker", text: "HÁT NỮA ĐI...", cost: 8 } },
      { id: "photo-wall", icon: "🖼️", label: "Tường ảnh cũ", x: 24, y: 38, clue: "c2" },
      { id: "cashbox", icon: "📒", label: "Quầy thu ngân", x: 18, y: 77, clue: "c3" },
      { id: "rain-window", icon: "🌧️", label: "Cửa kính mưa", x: 87, y: 39, clue: "c4", scare: { kind: "whisper", text: "ĐỪNG MỞ CỬA...", cost: 7 } },
      {
        id: "back-curtain", icon: "🚪", label: "Tấm rèm sau sân khấu", x: 61, y: 39,
        dialogue: [
          { girl: "ghost", text: "Cút khỏi nhà tao." },
          { girl: "mc", text: "Chị càng dọa, em càng không đi. Mười năm rồi... em không bỏ chị thêm lần nào nữa." }
        ],
        again: [{ girl: "mc", text: "Sau tấm rèm chỉ còn bụi và mùi khói cũ. Nhưng cảm giác bị nhìn thì không mất đi." }],
        scare: { kind: "flash", text: "TAO NÓI CÚT.", cost: 12 }
      }
    ]
  },
  {
    id: "room", name: "Phòng của Hạ", icon: "🕯️", image: "images/room-ha.webp", blurb: "Nhật ký, hộp quà và những điều chưa nói",
    hotspots: [
      { id: "desk-diary", icon: "📓", label: "Bàn học và nhật ký", x: 22, y: 72, clue: "c5" },
      { id: "gift-box", icon: "🎁", label: "Hộp quà dưới giường", x: 58, y: 84, clue: "c6" },
      { id: "photo-shelf", icon: "🗂️", label: "Kệ hồ sơ trên tường", x: 77, y: 34, clue: "c7" },
      { id: "guitar-case", icon: "🎸", label: "Hộp đàn guitar", x: 91, y: 70, clue: "c8" },
      {
        id: "mirror", icon: "🪞", label: "Chiếc gương nứt", x: 16, y: 36,
        dialogue: [
          { girl: "ghost", text: "Đừng nhìn vào tao." },
          { girl: "mc", text: "Em nhìn chị mỗi ngày trong ảnh rồi. Đêm nay em sẽ nhìn cho đến khi chị chịu nói chuyện với em." }
        ],
        again: [{ girl: "mc", text: "Trong gương chỉ có mình tôi — và một vệt nước mưa chảy ngược lên trên." }],
        scare: { kind: "flash", text: "ĐỪNG NHÌN.", cost: 14 }
      }
    ]
  },
  {
    id: "fire", name: "Kho bếp cháy đen", icon: "🔥", image: "images/fire-scene.webp", blurb: "Nơi kết luận cũ bắt đầu sụp đổ",
    hotspots: [
      { id: "stage-floor", icon: "🔥", label: "Sàn cháy dưới sân khấu", x: 42, y: 88, clue: "c9" },
      { id: "storage-shelf", icon: "🛢️", label: "Kệ kho bếp", x: 9, y: 57, clue: "c10" },
      { id: "evidence-bag", icon: "🧾", label: "Túi hồ sơ ướt mưa", x: 25, y: 84, clue: "c11" },
      { id: "back-door", icon: "🚪", label: "Cửa sau bị phá", x: 30, y: 45, clue: "c12" },
      {
        id: "power-panel", icon: "⚡", label: "Bảng điện cháy", x: 52, y: 47,
        dialogue: [
          { girl: "mc", text: "Nếu thật sự chập điện, vệt cháy phải bắt đầu từ đây. Nhưng tường quanh bảng điện lại là nơi ít cháy nhất." },
          { girl: "ghost", text: "Chúng nó nói dối. Chúng nó vẫn nói dối." }
        ],
        again: [{ girl: "mc", text: "Kết luận “chập điện” không còn đứng vững nữa." }],
        scare: { kind: "flicker", text: "NÓ VẪN Ở ĐÓ.", cost: 10 }
      }
    ]
  },
  {
    id: "trial", name: "Đối chiếu hồ sơ", icon: "⚖️", image: "images/cafe.webp", blurb: "Gọi tên người phải chịu trách nhiệm",
    hotspots: [
      {
        id: "case-board", icon: "🧩", label: "Bảng đối chiếu chứng cứ", x: 50, y: 50,
        dialogue: [
          { girl: "mc", text: "Mỗi manh mối tự nó đều nhỏ. Nhưng khi đặt cạnh nhau, chúng chỉ còn để lại một lối đi." },
          { girl: "ghost", text: "Nói tên nó ra. Nói thay tao." }
        ],
        again: [{ girl: "mc", text: "Hồ sơ đã đủ nặng để gọi một cái tên. Hãy chọn trong danh sách nghi phạm ở khung bên trái." }]
      }
    ]
  }
];

/* ---------------- State ---------------- */
const state = {
  started: false,
  finished: false,
  collapsed: false,
  room: "cafe",
  clues: new Set(),
  seen: new Set(),
  courage: 100,
  scaresOn: true,
  scareCount: 0,
  wrongAttempts: 0,
  beats: new Set()
};

let dialogueQueue = [];
let dialogueBusy = false;
let dialogueCurrent = null;
let pendingBeat = null;
let ambientTimer = null;
let scareTimer = null;

/* ---------------- Toast ---------------- */
let toastTimer = null;
function showToast(text) {
  const toast = $("#toast");
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ---------------- Dialogue ---------------- */
function queueDialogue(lines) {
  if (!lines || lines.length === 0) return;
  dialogueQueue.push({ lines });
  pumpDialogue();
}
function pumpDialogue() {
  if (dialogueBusy || dialogueQueue.length === 0) return;
  const job = dialogueQueue.shift();
  dialogueBusy = true;
  showDialogueLine(job.lines, 0);
}
function showDialogueLine(lines, index) {
  const line = lines[index];
  const speaker = SPEAKERS[line.girl] || SPEAKERS.mc;
  dialogueCurrent = { lines, index };
  const portrait = $("#dialogue-portrait");
  portrait.src = speaker.portrait;
  portrait.alt = speaker.name;
  const name = $("#dialogue-name");
  name.textContent = speaker.name + " · " + speaker.role;
  name.style.color = speaker.color;
  const text = $("#dialogue-text");
  text.textContent = line.text;
  text.classList.toggle("ghost-text", Boolean(speaker.ghost));
  $("#dialogue").hidden = false;
}
function advanceDialogue() {
  if (!dialogueCurrent) return;
  Sound.play("click");
  const { lines, index } = dialogueCurrent;
  if (index + 1 < lines.length) { showDialogueLine(lines, index + 1); return; }
  dialogueCurrent = null;
  $("#dialogue").hidden = true;
  dialogueBusy = false;
  pumpDialogue();
}
function hideDialogue() {
  dialogueCurrent = null;
  dialogueQueue = [];
  dialogueBusy = false;
  $("#dialogue").hidden = true;
}

/* ---------------- Courage & HUD ---------------- */
function changeCourage(delta) {
  state.courage = clamp(0, state.courage + delta, 100);
  renderHUD();
  if (state.courage <= 0 && state.started && !state.finished) collapseGame();
}
function renderHUD() {
  $("#courage-value").textContent = state.courage + "%";
  $("#courage-value").classList.toggle("courage-danger", state.courage <= 30);
  const flame = $("#candle-flame");
  flame.style.height = (5 + state.courage * 0.18) + "px";
  flame.style.opacity = state.courage <= 0 ? ".12" : "1";
  $("#clue-count").textContent = state.clues.size + "/12";
  const echo = $("#clue-count-echo");
  if (echo) echo.textContent = state.clues.size + "/12";
  const room = ROOMS.find((r) => r.id === state.room);
  $("#chapter-label").textContent = room ? room.name : "";
}
function renderJournal() {
  const grid = $("#journal-grid");
  grid.replaceChildren();
  Object.keys(CLUES).forEach((id) => {
    const clue = CLUES[id];
    const found = state.clues.has(id);
    const cell = document.createElement("div");
    cell.className = "clue-cell" + (found ? " found" : "");
    cell.title = found ? clue.title : "Chưa tìm thấy";
    cell.innerHTML = `<b>${found ? clue.icon : "?"}</b><small>${found ? clue.title : "Chưa rõ"}</small>`;
    grid.append(cell);
  });
  renderHUD();
}

/* ---------------- Rooms ---------------- */
function roomUnlocked(room) {
  if (room.id === "cafe") return true;
  if (room.id === "room") return state.clues.size >= 2;
  if (room.id === "fire") return state.clues.size >= 5;
  if (room.id === "trial") return state.clues.size >= 8;
  return false;
}
function requiredClues(room) {
  if (room.id === "room") return 2;
  if (room.id === "fire") return 5;
  if (room.id === "trial") return 8;
  return 0;
}
function renderRoomNav() {
  const nav = $("#room-nav");
  nav.replaceChildren();
  ROOMS.forEach((room) => {
    const unlocked = roomUnlocked(room);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "room-btn" + (state.room === room.id ? " active" : "") + (!unlocked ? " locked" : "");
    btn.innerHTML = `<span class="room-icon">${unlocked ? room.icon : "🔒"}</span><span><b>${room.name}</b><small>${unlocked ? room.blurb : "Cần " + requiredClues(room) + " manh mối"}</small></span>`;
    btn.addEventListener("click", () => {
      if (!roomUnlocked(room)) {
        Sound.play("click");
        showToast("Chưa đủ manh mối để mở khu vực này.");
        triggerScare("whisper", "CHƯA ĐƯỢC VÀO.", 5);
        return;
      }
      Sound.play("click");
      renderRoom(room.id);
    });
    nav.append(btn);
  });
}
function renderRoom(roomId) {
  const room = ROOMS.find((r) => r.id === roomId);
  if (!room || !roomUnlocked(room)) return;
  state.room = roomId;
  const img = $("#scene-img");
  img.src = room.image;
  img.alt = room.name;
  $("#scene-title").textContent = room.icon + " " + room.name;
  $("#scene").classList.toggle("lights-out", roomId === "trial");
  renderHotspots(room);
  renderRoomNav();
  updateObjective();
  renderHUD();
}
function renderHotspots(room) {
  const layer = $("#hotspot-layer");
  layer.replaceChildren();
  room.hotspots.forEach((hotspot) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hotspot";
    btn.dataset.id = hotspot.id;
    btn.dataset.label = hotspot.label;
    btn.style.left = hotspot.x + "%";
    btn.style.top = hotspot.y + "%";
    btn.innerHTML = `<span>${hotspot.icon}</span>`;
    btn.addEventListener("click", () => activateHotspot(hotspot));
    layer.append(btn);
  });
}
function updateObjective() {
  const el = $("#objective-text");
  if (state.finished) { el.textContent = "Vụ án đã có lời đáp. Hạ có thể yên nghỉ."; return; }
  if (state.clues.size < 2) el.textContent = "Tìm ít nhất 2 manh mối trong quán Giọt Nắng để mở lối vào phòng của Hạ.";
  else if (state.clues.size < 5) el.textContent = "Tiếp tục tìm trong phòng của Hạ — cần 5 manh mối để xuống kho bếp cháy đen.";
  else if (state.clues.size < 8) el.textContent = "Đối chiếu hiện trường vụ cháy — cần 8 manh mối để bắt đầu gọi tên nghi phạm.";
  else el.textContent = "Đã đủ chứng cứ. Vào “Đối chiếu hồ sơ”, xem từng nghi phạm và buộc tội người phải chịu trách nhiệm.";
}

/* ---------------- Hotspots, clues & beats ---------------- */
function activateHotspot(hotspot) {
  if (!state.started || state.finished || state.collapsed) return;
  hideDialogue();
  Sound.play("click");
  const firstTime = !state.seen.has(hotspot.id);
  if (firstTime) state.seen.add(hotspot.id);
  if (hotspot.scare && firstTime) triggerScare(hotspot.scare.kind, hotspot.scare.text, hotspot.scare.cost);
  if (hotspot.clue) {
    if (!state.clues.has(hotspot.clue)) collectClue(hotspot.clue);
    else openClue(hotspot.clue);
    return;
  }
  queueDialogue(firstTime ? hotspot.dialogue : (hotspot.again || hotspot.dialogue || []));
}
function collectClue(clueId) {
  state.clues.add(clueId);
  const clue = CLUES[clueId];
  renderJournal();
  renderRoomNav();
  updateObjective();
  Sound.play("clue");
  if (clue.memory) Sound.play("memory");
  changeCourage(clue.courage || 4);
  showToast("Đã ghi vào nhật ký: " + clue.title);
  queueBeatIfNeeded();
  openClue(clueId);
}
function queueBeatIfNeeded() {
  const count = state.clues.size;
  if (count >= 2 && !state.beats.has("beat2")) {
    state.beats.add("beat2");
    pendingBeat = [
      { girl: "ghost", text: "Mày cũng đến để cười tao à?" },
      { girl: "mc", text: "Không. Em đến để nghe chị nói hết câu chuyện mà mười năm trước không ai chịu nghe." }
    ];
  } else if (count >= 5 && !state.beats.has("beat5")) {
    state.beats.add("beat5");
    pendingBeat = [
      { girl: "ghost", text: "Minh... Anh?" },
      { girl: "mc", text: "Em đây. Em gái của chị đây. Chị dọa nữa đi — em vẫn đứng đây." }
    ];
  } else if (count >= 8 && !state.beats.has("beat8")) {
    state.beats.add("beat8");
    pendingBeat = [
      { girl: "ghost", text: "Đừng để nó đội lốt người thương nữa." },
      { girl: "mc", text: "Em sẽ gọi đúng tên. Trước mặt chị, và trước tất cả mọi người." }
    ];
  }
}
function clueBodyHtml(clue) {
  let html = `<div class="evidence-paper"><b>CHỨNG CỨ · ${clue.title}</b><p>${clue.text}</p><p class="evidence-key">${clue.key}</p></div>`;
  if (clue.memory) {
    html += `<div class="memory-box"><img src="images/ha-alive.webp" alt="Hạ trong ký ức"><div><b>${clue.memory.title}</b><p>${clue.memory.text}</p></div></div>`;
  }
  html += `<div class="insight-box">Minh Anh ghi vào nhật ký: “Mỗi thứ tìm được ở đây đều làm ngọn nến cháy vững hơn một chút.”</div>`;
  return html;
}
function openClue(clueId) {
  const clue = CLUES[clueId];
  if (!clue) return;
  $("#detail-title").textContent = clue.icon + " " + clue.title;
  $("#detail-body").innerHTML = clueBodyHtml(clue);
  $("#detail-modal").hidden = false;
}
function closeDetail() {
  $("#detail-modal").hidden = true;
  if (pendingBeat) {
    const beat = pendingBeat;
    pendingBeat = null;
    queueDialogue(beat);
  }
}

/* ---------------- Suspects & accusation ---------------- */
function renderSuspects() {
  const list = $("#suspect-list");
  list.replaceChildren();
  SUSPECTS.forEach((suspect) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "suspect-card";
    btn.dataset.id = suspect.id;
    const photo = suspect.portrait
      ? `<img src="${suspect.portrait}" alt="${suspect.name}">`
      : `<div class="suspect-placeholder">LVT</div>`;
    btn.innerHTML = `${photo}<span><b>${suspect.name}</b><small>${suspect.relation}</small></span>`;
    btn.addEventListener("click", () => openSuspect(suspect.id));
    list.append(btn);
  });
}
function openSuspect(id) {
  const suspect = SUSPECTS.find((s) => s.id === id);
  if (!suspect) return;
  hideDialogue();
  Sound.play("click");
  $("#detail-title").textContent = "Hồ sơ · " + suspect.name;
  const canAccuse = state.clues.size >= 8 && state.room === "trial" && !state.finished;
  const photo = suspect.portrait
    ? `<img class="dossier-photo" src="${suspect.portrait}" alt="${suspect.name}">`
    : `<div class="dossier-placeholder">ẢNH HỒ SƠ BỊ HỎNG</div>`;
  $("#detail-body").innerHTML = `
    ${photo}
    <div class="evidence-paper"><b>${suspect.name}</b><p><strong>Quan hệ với nạn nhân:</strong> ${suspect.relation}</p><p>${suspect.facts}</p><p class="evidence-key">${suspect.note}</p></div>
    <div class="modal-actions">
      ${canAccuse ? `<button type="button" class="btn-primary" id="accuse-btn">Buộc tội ${suspect.name}</button>` : `<button type="button" class="btn-ghost" id="not-ready-btn">${state.clues.size < 8 ? "Cần ít nhất 8 manh mối để buộc tội" : "Hãy vào khu vực Đối chiếu hồ sơ để buộc tội"}</button>`}
      <button type="button" class="btn-ghost" id="close-dossier-btn">Đóng hồ sơ</button>
    </div>`;
  $("#detail-modal").hidden = false;
  const accuseBtn = $("#accuse-btn");
  if (accuseBtn) accuseBtn.addEventListener("click", () => accuse(suspect.id));
  const notReady = $("#not-ready-btn");
  if (notReady) notReady.addEventListener("click", () => showToast("Chứng cứ chưa đủ nặng để gọi tên bất kỳ ai."));
  $("#close-dossier-btn").addEventListener("click", closeDetail);
}
function accuse(id) {
  closeDetail();
  hideDialogue();
  if (state.finished) return;
  if (id === CASE_TRUTH) {
    state.finished = true;
    stopAmbientScares();
    showEnding(true);
  } else {
    state.wrongAttempts += 1;
    triggerScare("flash", "SAI RỒI.", 15);
    showBadEnding();
  }
}
function showEnding(correct) {
  if (correct) {
    Sound.play("memory");
    $("#ending-kicker").textContent = "SỰ THẬT ĐƯỢC GỌI TÊN";
    $("#ending-title").textContent = "BÌNH MINH SAU CƠN MƯA";
    $("#ending-img").src = "images/ha-alive.webp";
    $("#ending-img").alt = "Hạ trong ký ức";
    $("#ending-text").textContent = REVEAL.text + " Minh Anh nộp toàn bộ nhật ký cho cơ quan điều tra. Vụ án được mở lại, và lần đầu tiên sau mười năm, tên của Hạ không còn nằm dưới hai chữ “tai nạn”.";
    $("#ending-quote").textContent = REVEAL.quote;
  }
  $("#ending-clues").textContent = state.clues.size + "/12";
  $("#ending-courage").textContent = state.courage + "%";
  $("#ending-scares").textContent = String(state.scareCount);
  $("#ending-overlay").hidden = false;
}
function showBadEnding() {
  Sound.scare("flash");
  $("#bad-clues").textContent = state.clues.size + "/12";
  $("#bad-attempts").textContent = String(state.wrongAttempts);
  $("#bad-overlay").hidden = false;
}

/* ---------------- Scares ---------------- */
function triggerScare(kind, text, cost) {
  if (!state.scaresOn || !state.started || state.finished || state.collapsed) return false;
  const safeKind = ["flash", "flicker", "whisper"].includes(kind) ? kind : "flash";
  state.scareCount += 1;
  Sound.scare(safeKind);
  const layer = $("#scare-layer");
  $("#scare-text").textContent = text || "ĐỪNG QUAY LẠI.";
  clearTimeout(scareTimer);
  layer.className = "scare-layer";
  layer.setAttribute("aria-hidden", "true");
  void layer.offsetWidth;
  layer.classList.add("show", "kind-" + safeKind);
  layer.setAttribute("aria-hidden", "false");
  const scene = $("#scene");
  scene.classList.remove("flicker", "scare-shake");
  if (safeKind !== "whisper") {
    void scene.offsetWidth;
    scene.classList.add(safeKind === "flicker" ? "flicker" : "scare-shake");
  }
  const duration = safeKind === "flash" ? 1250 : safeKind === "flicker" ? 820 : 1450;
  scareTimer = setTimeout(() => {
    layer.classList.remove("show", "kind-flash", "kind-flicker", "kind-whisper");
    layer.setAttribute("aria-hidden", "true");
  }, duration);
  changeCourage(-Math.abs(cost || 10));
  if (state.courage <= 35) Sound.heartbeat();
  return true;
}
function startAmbientScares() {
  stopAmbientScares();
  ambientTimer = setInterval(() => {
    if (!state.started || state.finished || state.collapsed || !state.scaresOn) return;
    if (!$("#detail-modal").hidden || !$("#ending-overlay").hidden) return;
    const kinds = [
      { kind: "whisper", text: pick(["MỞ CỬA...", "NÓ VẪN Ở ĐÓ.", "ĐỪNG NGỦ...", "MƯA CHƯA TẠT ĐÂU."]) , cost: 6 },
      { kind: "flicker", text: pick(["AI ĐÓ?", "SAU LƯNG KÌA.", "ĐỪNG NHÌN."]) , cost: 8 }
    ];
    const scare = pick(kinds);
    triggerScare(scare.kind, scare.text, scare.cost);
  }, 55000);
}
function stopAmbientScares() {
  if (ambientTimer) clearInterval(ambientTimer);
  ambientTimer = null;
}
function collapseGame() {
  if (state.collapsed || state.finished) return;
  if (!$("#bad-overlay").hidden) return;
  state.collapsed = true;
  hideDialogue();
  closeDetailOnly();
  Sound.scare("flash");
  $("#collapse-overlay").hidden = false;
}
function closeDetailOnly() { $("#detail-modal").hidden = true; }
function resumeFromCollapse() {
  state.collapsed = false;
  state.courage = 45;
  $("#collapse-overlay").hidden = true;
  renderHUD();
  queueDialogue([
    { girl: "mc", text: "Không. Em chưa đi được. Chị còn đang chờ ở trong kia." },
    { girl: "ghost", text: "...Vậy thì đứng dậy." }
  ]);
}

/* ---------------- Game flow ---------------- */
function startGame() {
  Sound.ensure();
  $("#title-overlay").hidden = true;
  state.started = true;
  renderRoom("cafe");
  queueDialogue([
    { girl: "mc", text: "Mười năm rồi. Người ta sắp phá bỏ nơi này... nhưng em vẫn chưa biết chị đã chết như thế nào." },
    { girl: "ghost", text: "Cút khỏi nhà tao." },
    { girl: "mc", text: "Chị dọa em cũng được. Đêm nay, dù chị hù thế nào... em vẫn ở lại tìm câu trả lời." }
  ]);
  startAmbientScares();
}
function resetGame() {
  stopAmbientScares();
  clearTimeout(scareTimer);
  $("#scare-layer").className = "scare-layer";
  $("#scare-layer").setAttribute("aria-hidden", "true");
  $("#scene").classList.remove("flicker", "scare-shake");
  state.started = false;
  state.finished = false;
  state.collapsed = false;
  state.room = "cafe";
  state.clues = new Set();
  state.seen = new Set();
  state.courage = 100;
  state.scareCount = 0;
  state.wrongAttempts = 0;
  state.beats = new Set();
  pendingBeat = null;
  hideDialogue();
  closeDetailOnly();
  $("#ending-overlay").hidden = true;
  $("#bad-overlay").hidden = true;
  $("#collapse-overlay").hidden = true;
  $("#title-overlay").hidden = true;
  renderJournal();
  renderRoomNav();
  renderSuspects();
  renderRoom("cafe");
  startGame();
}

/* ---------------- Init ---------------- */
function init() {
  renderJournal();
  renderRoomNav();
  renderSuspects();
  renderRoom("cafe");
  updateObjective();

  $("#start-btn").addEventListener("click", startGame);
  $("#dialogue").addEventListener("click", advanceDialogue);
  $("#detail-close").addEventListener("click", closeDetail);
  $("#detail-modal").addEventListener("click", (event) => { if (event.target === $("#detail-modal")) closeDetail(); });
  $("#collapse-retry").addEventListener("click", resumeFromCollapse);
  $("#ending-restart").addEventListener("click", resetGame);
  $("#bad-retry").addEventListener("click", () => { $("#bad-overlay").hidden = true; renderRoom("trial"); });
  $("#bad-restart").addEventListener("click", resetGame);
  $("#sound-btn").addEventListener("click", () => {
    Sound.ensure();
    Sound.muted = !Sound.muted;
    $("#sound-btn").textContent = Sound.muted ? "🔇 Tắt tiếng" : "🔊 Âm thanh";
    showToast(Sound.muted ? "Đã tắt âm thanh." : "Đã bật âm thanh.");
  });
  $("#scare-toggle").addEventListener("click", () => {
    state.scaresOn = !state.scaresOn;
    $("#scare-toggle").textContent = state.scaresOn ? "👁️ Hù dọa: Bật" : "👁️ Hù dọa: Tắt";
    showToast(state.scaresOn ? "Đã bật hiệu ứng hù dọa." : "Đã tắt hiệu ứng hù dọa.");
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeDetail();
    const tag = event.target.tagName;
    if ((event.key === " " || event.key === "Enter") && dialogueCurrent && tag !== "INPUT" && tag !== "TEXTAREA") {
      event.preventDefault();
      advanceDialogue();
    }
  });
}

document.addEventListener("DOMContentLoaded", init);

/* ---------------- Testing API ---------------- */
window.__game = {
  getState: () => state,
  triggerScare,
  setCourage: (value) => { state.courage = clamp(0, value, 100); renderHUD(); },
  setScares: (on) => { state.scaresOn = Boolean(on); },
  getTruthId: () => CASE_TRUTH,
  accuse,
  reset: resetGame
};
