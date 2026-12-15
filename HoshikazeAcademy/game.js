/* ============================================================
   HOSHIKAZE ACADEMY — Bí Mật Đêm Trăng
   Escape room game logic — pure JavaScript, no frameworks
   ============================================================ */
"use strict";

/* ---------------- Helpers ---------------- */
function $(selector) {
  return document.querySelector(selector);
}

function fmtTime(totalSeconds) {
  const s = Math.max(0, totalSeconds);
  const minutes = Math.floor(s / 60);
  const seconds = s % 60;
  return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* ---------------- Sound (Web Audio, optional) ---------------- */
const Sound = {
  ctx: null,
  muted: false,
  ensure() {
    if (!this.ctx) {
      const Engine = window.AudioContext || window.webkitAudioContext;
      if (!Engine) return null;
      try {
        this.ctx = new Engine();
      } catch (err) {
        return null;
      }
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  },
  tone(freq, dur, type, vol, delay) {
    const ctx = this.ctx;
    if (!ctx || this.muted) return;
    const t = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol || 0.16, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  },
  play(name) {
    if (this.muted) return;
    if (!this.ensure()) return;
    if (name === "click") {
      this.tone(660, 0.05, "triangle", 0.1);
    } else if (name === "success") {
      [523, 659, 784, 1046].forEach((freq, i) => this.tone(freq, 0.16, "triangle", 0.15, i * 0.09));
    } else if (name === "error") {
      this.tone(155, 0.18, "sawtooth", 0.1);
      this.tone(118, 0.22, "sawtooth", 0.08, 0.12);
    } else if (name === "unlock") {
      [392, 523, 659].forEach((freq, i) => this.tone(freq, 0.2, "sine", 0.14, i * 0.12));
    } else if (name === "win") {
      [523, 659, 784, 1046, 1318, 1568].forEach((freq, i) => this.tone(freq, 0.32, "triangle", 0.15, i * 0.16));
    } else if (name === "lose") {
      [330, 262, 196, 147].forEach((freq, i) => this.tone(freq, 0.34, "sine", 0.13, i * 0.24));
    }
  },
  note(index) {
    if (!this.ensure() || this.muted) return;
    const freq = 261.63 * Math.pow(2, index / 12);
    this.tone(freq, 0.28, "triangle", 0.2);
  }
};

/* ---------------- Content data ---------------- */
const GIRLS = {
  akari: { name: "Akari Tsukimori", role: "Hội trưởng CLB Bầu trời Sao", portrait: "images/akari.png", color: "#c5aef7" },
  yuki: { name: "Yuki Amamiya", role: "Thủ thư của câu lạc bộ", portrait: "images/yuki.png", color: "#8fc7f5" },
  sakura: { name: "Sakura Hanabishi", role: "Trưởng nhóm âm nhạc", portrait: "images/sakura.png", color: "#f7a8c3" }
};

const ITEMS = {
  flashlight: { name: "Đèn pin", icon: "🔦", desc: "Chiếc đèn pin còn dùng được — soi được cả những góc tối nhất." },
  note_akari: { name: "Ghi chú của Akari", icon: "📝", desc: "'Chiếc đồng hồ đã hỏng... nhưng thời gian nó ngừng lại thì không.'" },
  key_library: { name: "Chìa khóa thư viện", icon: "🗝️", desc: "Chìa khóa mở cửa Thư viện trường Hoshikaze." },
  diary_yuki: { name: "Nhật ký của Yuki", icon: "📕", desc: "'Chỉ những cuốn sách màu xanh dương mới nói thật. Ghép số trên gáy chúng từ trái sang phải.'" },
  key_music: { name: "Khóa phòng nhạc", icon: "🎵", desc: "Chiếc khóa đồng hình nốt nhạc — mở cửa Phòng Âm nhạc." },
  photo: { name: "Ảnh CLB Sao", icon: "🖼️", desc: "Bức ảnh ba cô gái cười dưới ánh trăng — Yuki, Akari và Sakura." },
  letter: { name: "Thư tạm biệt", icon: "✉️", desc: "'Cảm ơn bạn vì đêm nay. Hẹn gặp lại dưới ánh bình minh! — Từ ba chúng mình.'" },
  fragment1: { name: "Mảnh Sao 1", icon: "✦", desc: "Mảnh sao đầu tiên — ấm áp như ánh đèn trong lớp học vắng.", fragment: true },
  fragment2: { name: "Mảnh Sao 2", icon: "✦", desc: "Mảnh sao thứ hai — mát lành như mùi sách cũ.", fragment: true },
  fragment3: { name: "Mảnh Sao 3", icon: "✦", desc: "Mảnh sao thứ ba — trong trẻo như một giai điệu.", fragment: true }
};

const LOCKER_CODE = "345";
const BOOK_CODE = "248";
const MELODY = [0, 0, 4, 4, 5, 5, 4];
const PIANO_LABELS = ["Đô", "Rê", "Mi", "Fa", "Sol", "La", "Si", "Đô"];

const ROOMS = [
  {
    id: "classroom",
    name: "Lớp học 2-B",
    icon: "🏫",
    girl: "akari",
    image: "images/room-classroom.png",
    blurb: "Nơi Akari để lại mật mã",
    hotspots: [
      {
        id: "blackboard", icon: "✏️", label: "Bảng đen", x: 48, y: 42,
        clue: "blackboard"
      },
      {
        id: "clock", icon: "🕐", label: "Đồng hồ tường", x: 69, y: 23,
        clue: "clock"
      },
      {
        id: "lockers", icon: "🗄️", label: "Tủ đồ", x: 10, y: 52,
        puzzle: "locker",
        dialogue: [{ girl: "akari", text: "Đây rồi — chiếc tủ đồ số 17 của mình. Mật mã gồm 3 chữ số... và bạn đã biết nó ở đâu rồi đấy." }],
        again: [{ girl: "akari", text: "Tủ đồ vẫn đang chờ mật mã. Nhìn chiếc đồng hồ thêm lần nữa đi!" }]
      },
      {
        id: "desk", icon: "💡", label: "Bàn học", x: 33, y: 68,
        give: ["flashlight"],
        dialogue: [
          { girl: "yuki", text: "Dưới ngăn bàn có một chiếc đèn pin... Thư viện của mình tối lắm, bạn sẽ cần đến nó đấy." }
        ],
        again: [{ girl: "yuki", text: "Chiếc đèn pin đã ở trong túi bạn rồi. Hãy mang nó đến những nơi tối tăm nhé." }]
      },
      {
        id: "window", icon: "🌙", label: "Cửa sổ", x: 88, y: 36,
        dialogue: [
          { girl: "akari", text: "Trăng đêm nay tròn thật... Theo truyền thuyết của trường, chỉ khi trăng tròn thì Cổng Trăng trên sân thượng mới mở." },
          { girl: "akari", text: "Và bình minh sẽ không chờ ai đâu. Hãy nhanh lên — mình tin ở bạn." }
        ],
        again: [{ girl: "akari", text: "Bầu trời vẫn đẹp như vậy... nhưng thời gian thì vẫn đang trôi đấy nhé." }]
      }
    ]
  },
  {
    id: "library",
    name: "Thư viện Hoshikaze",
    icon: "📚",
    girl: "yuki",
    image: "images/room-library.png",
    blurb: "Câu đố sách của Yuki",
    hotspots: [
      {
        id: "bookshelf", icon: "📖", label: "Kệ sách", x: 30, y: 45,
        puzzle: "bookshelf",
        dialogue: [{ girl: "yuki", text: "Kệ sách này cất giấu mật mã đấy... Nhưng cẩn thận — không phải cuốn sách nào cũng nói thật đâu." }],
        again: [{ girl: "yuki", text: "Những cuốn sách đang chờ bạn đọc... nhớ quy tắc trong nhật ký của mình nhé." }]
      },
      {
        id: "lamp-desk", icon: "🕯️", label: "Bàn đọc sách", x: 66, y: 64,
        give: ["diary_yuki"],
        clue: "diary"
      },
      {
        id: "dark-corner", icon: "🔦", label: "Góc tối", x: 11, y: 42,
        requires: "flashlight",
        give: ["photo"],
        clue: "photo",
        blocked: [{ girl: "yuki", text: "Góc đó tối quá... mình không nhìn thấy gì cả. Nơi khác trong trường có thứ gì phát sáng thì sao nhỉ?" }]
      },
      {
        id: "library-window", icon: "✨", label: "Cửa sổ vòm", x: 87, y: 38,
        dialogue: [
          { girl: "yuki", text: "Từ ô cửa này nhìn lên, bạn có thấy chòm sao Đại Hùng không? Bọn mình thường nhận ra nhau qua những chòm sao..." },
          { girl: "sakura", text: "Còn mình thì nhận ra qua tiếng đàn! Phòng nhạc ở gần đây lắm, tìm nốt đi nào~" }
        ],
        again: [{ girl: "yuki", text: "Sao đêm vẫn vậy... chỉ có thời gian là không ngừng trôi thôi." }]
      }
    ]
  },
  {
    id: "music",
    name: "Phòng Âm nhạc",
    icon: "🎹",
    girl: "sakura",
    image: "images/room-music.png",
    blurb: "Giai điệu của Sakura",
    hotspots: [
      {
        id: "piano", icon: "🎹", label: "Đại dương cầm", x: 72, y: 52,
        puzzle: "piano",
        dialogue: [{ girl: "sakura", text: "Chiếc dương cầm của mình đây rồi~ Hãy chơi đúng giai điệu mình để lại, bí mật sẽ mở ra ♪" }],
        again: [{ girl: "sakura", text: "Phím đàn vẫn chờ bạn đó~ Giai điệu của mình được viết ngay trên bản nhạc kìa!" }]
      },
      {
        id: "sheet-stand", icon: "🎼", label: "Kệ bản nhạc", x: 37, y: 58,
        clue: "sheet"
      },
      {
        id: "violin-case", icon: "🎻", label: "Hộp đàn", x: 8, y: 62,
        dialogue: [
          { girl: "sakura", text: "Chiếc hộp violon cũ này là của chị gái mình... mỗi lần mở ra là nhớ về những buổi hòa nhạc ở trường." },
          { girl: "sakura", text: "Mình tin rằng âm nhạc là cách con người nói chuyện với nhau mà không cần lời. Bạn có thấy vậy không?" }
        ],
        again: [{ girl: "sakura", text: "Hộp đàn chỉ có mùi gỗ cũ và một chút ký ức thôi~ Không còn gì mới nữa đâu!" }]
      },
      {
        id: "music-window", icon: "🌙", label: "Cửa sổ", x: 88, y: 25,
        dialogue: [
          { girl: "sakura", text: "Ánh trăng chiếu qua ô cửa này lúc mình đàn... cứ như sân khấu riêng của cả căn phòng vậy đó!" },
          { girl: "akari", text: "Đừng mải ngắm trăng quá nhé. Sân thượng đang chờ — và Mảnh Sao cuối cùng cũng đang chờ bạn." }
        ],
        again: [{ girl: "sakura", text: "Trăng vẫn sáng, đàn vẫn đó... chỉ thiếu mỗi bạn trên sân thượng thôi~" }]
      }
    ]
  },
  {
    id: "rooftop",
    name: "Sân thượng",
    icon: "⛩️",
    girl: "akari",
    image: "images/room-rooftop.png",
    blurb: "Cổng Trăng — lối về nhà",
    hotspots: [
      {
        id: "moongate", icon: "⛩️", label: "Cổng Trăng", x: 50, y: 42,
        puzzle: "moongate",
        dialogue: [{ girl: "akari", text: "Cổng Trăng... nó cần đủ 3 Mảnh Sao để thức tỉnh. Hãy kiểm tra túi đồ của bạn đã đủ chưa nhé." }],
        again: [{ girl: "akari", text: "Cổng vẫn đang chờ 3 Mảnh Sao hợp lại. Đừng bỏ cuộc — bình minh gần lắm rồi!" }]
      },
      {
        id: "fence", icon: "🌃", label: "Hàng rào", x: 80, y: 55,
        dialogue: [
          { girl: "yuki", text: "Từ đây nhìn được cả thành phố... Đêm nay phố lên đèn đẹp thật. Cảm ơn bạn đã ở đây cùng bọn mình." },
          { girl: "sakura", text: "Lần sau nhất định sẽ quay lại vào ban ngày, kéo cả nhóm đi ăn kem nhé~!" }
        ],
        again: [{ girl: "yuki", text: "Thành phố vẫn thức... và bọn mình vẫn ở đây, ngắm cùng bạn." }]
      },
      {
        id: "petals", icon: "🌸", label: "Cánh hoa rơi", x: 30, y: 85,
        give: ["letter"],
        clue: "letter"
      }
    ]
  }
];

/* ---------------- Game state ---------------- */
const state = {
  started: false,
  finished: false,
  timeLeft: 30 * 60,
  hintsUsed: 0,
  room: "classroom",
  unlocked: { classroom: true, library: false, music: false, rooftop: false },
  inventory: [],
  solved: new Set(),
  seen: new Set(),
  pianoProgress: [],
  booksRevealed: new Set()
};

let timerId = 0;
let dialogueQueue = [];
let dialogueBusy = false;
let dialogueCurrent = null;

/* ---------------- Inventory & progress ---------------- */
function owns(itemId) {
  return state.inventory.includes(itemId);
}

function addItem(itemId) {
  if (owns(itemId)) return false;
  state.inventory.push(itemId);
  renderInventory();
  showToast("Đã nhận: " + ITEMS[itemId].icon + " " + ITEMS[itemId].name);
  return true;
}

function addItems(itemIds) {
  itemIds.forEach(addItem);
}

function renderInventory() {
  const grid = $("#inventory-grid");
  grid.replaceChildren();
  if (state.inventory.length === 0) {
    const empty = document.createElement("p");
    empty.className = "inventory-empty";
    empty.textContent = "Túi đồ trống. Hãy khám phá các điểm quan sát trong phòng!";
    grid.append(empty);
    return;
  }
  state.inventory.forEach((itemId) => {
    const item = ITEMS[itemId];
    const card = document.createElement("div");
    card.className = "item-card" + (item.fragment ? " fragment" : "");
    card.title = item.desc;
    card.innerHTML = `<span>${item.icon}</span><small>${item.name}</small>`;
    grid.append(card);
  });
}

function countFragments() {
  return ["fragment1", "fragment2", "fragment3"].filter(owns).length;
}

function renderFragments() {
  const slots = document.querySelectorAll(".fragment-slot");
  slots.forEach((slot, index) => {
    slot.classList.toggle("filled", owns("fragment" + (index + 1)));
  });
}

function unlockRoom(roomId) {
  if (state.unlocked[roomId]) return;
  state.unlocked[roomId] = true;
  renderRoomNav();
  const room = ROOMS.find((r) => r.id === roomId);
  Sound.play("unlock");
  showToast("Đã mở khóa khu vực: " + room.icon + " " + room.name);
}

/* ---------------- Objectives & hints ---------------- */
function getObjective() {
  if (!state.solved.has("locker")) {
    return "Tìm mật mã 3 chữ số để mở tủ đồ trong Lớp học 2-B.";
  }
  if (!state.solved.has("bookshelf")) {
    return "Đến Thư viện, tìm ghi chú của Yuki và giải câu đố kệ sách.";
  }
  if (!state.solved.has("piano")) {
    return "Đến Phòng Âm nhạc và chơi đúng giai điệu của Sakura trên đàn dương cầm.";
  }
  return "Đặt 3 Mảnh Sao vào Cổng Trăng trên sân thượng trước khi bình minh!";
}

function updateObjective() {
  $("#objective-text").textContent = getObjective();
  renderFragments();
}

function getHint() {
  if (!state.solved.has("locker")) {
    if (!state.seen.has("clock")) {
      return { girl: "akari", text: "Chiếc đồng hồ trên tường lớp học ấy... nó đã hỏng, nhưng kim của nó thì không vô dụng đâu. Hãy bấm vào nó!" };
    }
    return { girl: "akari", text: "Mã tủ đồ chính là con số chiếc đồng hồ chỉ: đọc GIỜ trước, PHÚT sau, ghép lại thành 3 chữ số." };
  }
  if (!state.solved.has("bookshelf")) {
    if (!owns("diary_yuki")) {
      return { girl: "yuki", text: "Trên bàn đọc sách dưới ánh đèn có nhật ký của mình... mở nó ra trước đã nhé." };
    }
    return { girl: "yuki", text: "Nhắc lại đây: chỉ sách màu xanh dương nói thật. Ghép con số trên gáy chúng từ trái sang phải!" };
  }
  if (!state.solved.has("piano")) {
    return { girl: "sakura", text: "Giai điệu của mình nằm ngay trên bản nhạc: 1 – 1 – 5 – 5 – 6 – 6 – 5. Bấm lần lượt các phím trắng theo số đó nhé~♪" };
  }
  if (countFragments() >= 3) {
    return { girl: "akari", text: "Đủ 3 Mảnh Sao rồi! Đặt chúng vào Cổng Trăng ở sân thượng đi — bình minh không đợi ai đâu!" };
  }
  return { girl: "akari", text: "Bạn đang có " + countFragments() + " Mảnh Sao. Hãy tìm đủ 3 mảnh rồi hãy đến Cổng Trăng nhé." };
}

/* ---------------- Dialogue system ---------------- */
/* ---------------- Dialogue system (chỉ mang tính minh hoạ —
   không bao giờ chặn luồng chơi hay câu đố) ---------------- */
function queueDialogue(lines) {
  if (!lines || lines.length === 0) return;
  dialogueQueue.push({ lines: lines });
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
  const girl = GIRLS[line.girl];
  dialogueCurrent = { lines: lines, index: index };
  const bar = $("#dialogue");
  const portrait = $("#dialogue-portrait");
  portrait.src = girl.portrait;
  portrait.alt = girl.name;
  $("#dialogue-name").textContent = girl.name + " · " + girl.role;
  $("#dialogue-name").style.color = girl.color;
  $("#dialogue-text").textContent = line.text;
  bar.hidden = false;
}

function advanceDialogue() {
  if (!dialogueCurrent) return;
  Sound.play("click");
  const { lines, index } = dialogueCurrent;
  if (index + 1 < lines.length) {
    showDialogueLine(lines, index + 1);
    return;
  }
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

/* ---------------- Toast ---------------- */
let toastTimer = 0;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ---------------- Rooms & hotspots ---------------- */
function renderRoomNav() {
  const nav = $("#room-nav");
  nav.replaceChildren();
  ROOMS.forEach((room) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "room-btn";
    if (state.room === room.id) btn.classList.add("active");
    if (!state.unlocked[room.id]) btn.classList.add("locked");
    btn.innerHTML =
      `<span class="room-icon">${state.unlocked[room.id] ? room.icon : "🔒"}</span>` +
      `<span><b>${room.name}</b><small>${state.unlocked[room.id] ? room.blurb : "Chưa mở khóa"}</small></span>`;
    btn.addEventListener("click", () => {
      if (!state.unlocked[room.id]) {
        showToast("Khu vực này đang khóa — hãy tìm chìa khóa trước!");
        Sound.play("error");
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
  if (!room) return;
  state.room = roomId;
  const img = $("#scene-img");
  img.src = room.image;
  img.alt = room.name;
  $("#scene-title").textContent = room.icon + " " + room.name;
  renderHotspots(room);
  renderRoomNav();
  updateObjective();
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

function activateHotspot(hotspot) {
  if (state.finished) return;
  hideDialogue();
  Sound.play("click");
  if (hotspot.requires && !owns(hotspot.requires)) {
    const blocked = hotspot.blocked || [{ girl: ROOMS.find((r) => r.id === state.room).girl, text: "Ở đây tối quá... cần một công cụ nào đó để nhìn rõ hơn." }];
    queueDialogue(blocked);
    return;
  }
  const firstTime = !state.seen.has(hotspot.id);
  if (firstTime) {
    state.seen.add(hotspot.id);
    if (hotspot.give) addItems(hotspot.give);
    if (hotspot.unlock) unlockRoom(hotspot.unlock);
  }
  if (hotspot.clue) {
    openClue(hotspot.clue);
    return;
  }
  if (hotspot.puzzle) {
    openPuzzle(hotspot.puzzle);
    return;
  }
  queueDialogue(firstTime ? hotspot.dialogue : (hotspot.again || hotspot.dialogue || []));
}

/* ---------------- Clue viewer (xem chi tiết bằng chứng) ---------------- */
function quoteHtml(girlId, text) {
  const girl = GIRLS[girlId];
  return (
    `<div class="clue-quote">` +
    `<img src="${girl.portrait}" alt="${girl.name}">` +
    `<p><b>${girl.name}</b><em>${text}</em></p>` +
    `</div>`
  );
}

const CLUES = {
  blackboard: {
    title: "✏️ Bảng đen lớp 2-B",
    html:
      `<div class="clue-view"><div class="chalkboard">
        <p>Đêm nay, thời gian là mật mã.</p>
        <p>Giờ đứng trước — phút đứng sau.</p>
        <p class="chalk-star">☆ Hãy nhìn vào chiếc đồng hồ đã ngừng lại ☆</p>
        <p style="text-align:right">— A.T.</p>
      </div></div>` +
      quoteHtml("akari", "Những dòng phấn cuối cùng mình viết trước khi ngôi trường ngủ... 'Giờ trước, phút sau' — ghép lại là ra mã số tủ đồ của mình.")
  },
  clock: {
    title: "🕐 Chiếc đồng hồ đã ngừng lại",
    html:
      `<div class="clue-view">
        <svg viewBox="0 0 220 220" class="clock-face" role="img" aria-label="Đồng hồ chỉ 3 giờ 45 phút">
          <circle cx="110" cy="110" r="100" fill="#f6f1e4" stroke="#8d7952" stroke-width="8"/>
          <circle cx="110" cy="110" r="92" fill="none" stroke="#b7a67f" stroke-width="2"/>
          <g stroke="#8d7952" stroke-width="4" stroke-linecap="round">
            <line x1="110" y1="18" x2="110" y2="28"/>
            <line x1="156" y1="30.3" x2="151" y2="39"/>
            <line x1="189.7" y1="64" x2="181" y2="69"/>
            <line x1="202" y1="110" x2="192" y2="110"/>
            <line x1="189.7" y1="156" x2="181" y2="151"/>
            <line x1="156" y1="189.7" x2="151" y2="181"/>
            <line x1="110" y1="202" x2="110" y2="192"/>
            <line x1="64" y1="189.7" x2="69" y2="181"/>
            <line x1="30.3" y1="156" x2="39" y2="151"/>
            <line x1="18" y1="110" x2="28" y2="110"/>
            <line x1="30.3" y1="64" x2="39" y2="69"/>
            <line x1="64" y1="30.3" x2="69" y2="39"/>
          </g>
          <text x="110" y="52" text-anchor="middle" class="clock-num">12</text>
          <text x="174" y="117" text-anchor="middle" class="clock-num">3</text>
          <text x="110" y="182" text-anchor="middle" class="clock-num">6</text>
          <text x="46" y="117" text-anchor="middle" class="clock-num">9</text>
          <line x1="110" y1="110" x2="154" y2="128" stroke="#2e2a22" stroke-width="9" stroke-linecap="round"/>
          <line x1="110" y1="110" x2="45" y2="110" stroke="#2e2a22" stroke-width="6" stroke-linecap="round"/>
          <circle cx="110" cy="110" r="7" fill="#8d7952"/>
        </svg>
        <div class="clock-readout"><b>3 : 45</b><small>GIỜ : PHÚT</small></div>
      </div>` +
      quoteHtml("akari", "Khoảnh khắc chiếc đồng hồ ngừng lại chính là con số bạn cần — kim giờ chỉ 3, kim phút chỉ 45.") +
      quoteHtml("sakura", "Hí hí~ Nếu là mình, mình sẽ đọc thành 'giờ-phút' rồi ghép lại đó!")
  },
  diary: {
    title: "📕 Nhật ký của Yuki — trang cuối",
    html:
      `<div class="clue-view"><div class="book-page">
        <b>Nhật ký của Yuki — trang cuối</b>
        <p>Hôm nay mình giấu mật mã của kệ sách vào một quy luật nhỏ. Chỉ sợ có ai đó đến mà không đọc được nó...</p>
        <p class="book-rule">"Chỉ những cuốn sách <b>màu xanh dương</b> mới nói thật. Ghép con số trên gáy chúng, từ trái sang phải."</p>
      </div></div>` +
      quoteHtml("yuki", "Trang cuối ấy là chìa khóa cho kệ sách đó. Mình tin bạn đọc hiểu mà!")
  },
  sheet: {
    title: "🎼 Bản nhạc của Sakura",
    html:
      `<div class="clue-view"><div class="sheet-card">
        <div class="sheet-title">♪ Giai điệu của Sakura ♪</div>
        <div class="sheet-notes">1 · 1 · 5 · 5 · 6 · 6 · 5</div>
        <div class="sheet-hint">Các phím trắng trên đàn, đếm từ trái sang phải:<br>Đô = 1 · Rê = 2 · Mi = 3 · Fa = 4 · Sol = 5 · La = 6 · Si = 7</div>
      </div></div>` +
      quoteHtml("sakura", "Nhớ giai điệu chưa~? Bấm lần lượt các con số trên dương cầm nhé — sai là phải chơi lại từ đầu đó!")
  },
  photo: {
    title: "🖼️ Bức ảnh câu lạc bộ",
    html:
      `<div class="clue-view"><figure class="photo-frame">
        <img src="images/hero.png" alt="Ba cô gái dưới ánh trăng">
        <figcaption>CLB Bầu trời Sao — đêm trăng tròn năm ngoái ☆</figcaption>
      </figure></div>` +
      quoteHtml("yuki", "Yuki, Akari và Sakura... Ba đứa mình từng ước sẽ cùng ngắm bình minh từ sân thượng. Đêm nay, bạn giúp bọn mình nhé?")
  },
  letter: {
    title: "✉️ Phong thư dưới cánh hoa",
    html:
      `<div class="clue-view"><div class="paper-note letter-note">
        <p>Gửi người bạn của đêm trăng,</p>
        <p>Cảm ơn bạn vì đã không bỏ cuộc trong đêm nay. Nếu bạn đọc được bức thư này, nghĩa là bạn đã tìm thấy tất cả những gì bọn mình cất giấu...</p>
        <p>Hẹn gặp lại dưới ánh bình minh!</p>
        <p class="letter-sign">— Yuki, Sakura &amp; Akari</p>
      </div></div>` +
      quoteHtml("akari", "Bọn mình viết sẵn phong thư này, phòng khi bạn tìm đủ 3 Mảnh Sao... cảm ơn bạn, một lần nữa.")
  }
};

function openClue(clueId) {
  const clue = CLUES[clueId];
  if (!clue) return;
  const body = $("#puzzle-body");
  $("#puzzle-title").textContent = clue.title;
  body.innerHTML = clue.html;
  setFeedback("", "");
  $("#puzzle-modal").hidden = false;
}

/* ---------------- Puzzles ---------------- */
function openPuzzle(puzzleId) {
  const modal = $("#puzzle-modal");
  const title = $("#puzzle-title");
  const body = $("#puzzle-body");
  const feedback = $("#puzzle-feedback");
  feedback.textContent = "";
  feedback.className = "puzzle-feedback";
  body.replaceChildren();

  if (puzzleId === "locker") {
    title.textContent = "🔒 Tủ đồ số 17 của Akari";
    body.innerHTML = `
      <p class="modal-desc">Một chiếc khóa số 3 chữ số. Mật mã chính là thời khắc chiếc đồng hồ trong lớp ngừng lại — ghép GIỜ và PHÚT.</p>
      <div class="code-row">
        <input class="code-input" id="code-input" type="text" inputmode="numeric" maxlength="3" placeholder="• • •" autocomplete="off">
        <button class="btn-primary" id="code-submit">Thử mã</button>
      </div>`;
    bindCodeSubmit("code-input", "code-submit", LOCKER_CODE, solveLocker, "3 chữ số thôi nhé!");
  } else if (puzzleId === "bookshelf") {
    title.textContent = "📚 Kệ sách biết nói của Yuki";
    body.innerHTML = `
      <p class="modal-desc">Năm cuốn sách đứng trên kệ. Chạm vào từng cuốn để xem số trên gáy. Quy tắc: <b>chỉ sách màu xanh dương nói thật</b> — ghép số của chúng từ trái sang phải.</p>
      <div class="books" id="books"></div>
      <div class="code-row">
        <input class="code-input" id="code-input" type="text" inputmode="numeric" maxlength="3" placeholder="• • •" autocomplete="off">
        <button class="btn-primary" id="code-submit">Thử mật mã</button>
      </div>`;
    renderBooks();
    bindCodeSubmit("code-input", "code-submit", BOOK_CODE, solveBookshelf, "Nhớ quy tắc: sách xanh dương nói thật!");
  } else if (puzzleId === "piano") {
    title.textContent = "🎹 Bản nhạc của Sakura";
    body.innerHTML = `
      <p class="modal-desc">Bấm các phím trắng theo đúng giai điệu ghi trên bản nhạc. Bấm sai sẽ phải chơi lại từ đầu~</p>
      <div class="sheet">♪ 1 · 1 · 5 · 5 · 6 · 6 · 5</div>
      <div class="piano" id="piano"></div>
      <div class="piano-dots" id="piano-dots"></div>`;
    renderPiano();
    feedback.textContent = "Chờ bạn đàn... Sakura đang nghe!";
    feedback.className = "puzzle-feedback";
  } else if (puzzleId === "moongate") {
    tryMoongate();
    return;
  }

  modal.hidden = false;
  const input = $("#code-input");
  if (input) input.focus();
}

function closePuzzle() {
  $("#puzzle-modal").hidden = true;
}

function shakeModal() {
  const panel = $("#puzzle-panel");
  panel.classList.remove("shake");
  void panel.offsetWidth;
  panel.classList.add("shake");
}

function setFeedback(text, kind) {
  const feedback = $("#puzzle-feedback");
  feedback.textContent = text;
  feedback.className = "puzzle-feedback " + (kind || "");
}

function bindCodeSubmit(inputId, buttonId, answer, onSuccess, hintText) {
  const input = $("#" + inputId);
  const button = $("#" + buttonId);
  const tryCode = () => {
    const value = input.value.trim();
    if (!value) {
      setFeedback("Bạn chưa nhập gì cả~ " + hintText, "error");
      shakeModal();
      Sound.play("error");
      return;
    }
    if (value === answer) {
      onSuccess();
    } else {
      setFeedback("Sai rồi~ " + hintText, "error");
      shakeModal();
      Sound.play("error");
    }
  };
  button.addEventListener("click", tryCode);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") tryCode();
  });
}

function renderBooks() {
  const books = [
    { id: "b1", color: "blue", num: 2, label: "Xanh" },
    { id: "b2", color: "red", num: 9, label: "Đỏ" },
    { id: "b3", color: "blue", num: 4, label: "Xanh" },
    { id: "b4", color: "gold", num: 7, label: "Vàng" },
    { id: "b5", color: "blue", num: 8, label: "Xanh" }
  ];
  const layer = $("#books");
  layer.replaceChildren();
  books.forEach((book) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "book " + book.color;
    btn.title = "Cuốn sách gáy " + book.label;
    btn.innerHTML = `<span class="book-num">${book.num}</span><span style="position:absolute;opacity:0">${book.label}</span>`;
    if (state.booksRevealed.has(book.id)) btn.classList.add("revealed");
    btn.addEventListener("click", () => {
      Sound.play("click");
      state.booksRevealed.add(book.id);
      btn.classList.add("revealed");
    });
    layer.append(btn);
  });
}

function renderPiano() {
  const piano = $("#piano");
  const dots = $("#piano-dots");
  piano.replaceChildren();
  dots.replaceChildren();
  PIANO_LABELS.forEach((label, index) => {
    const key = document.createElement("button");
    key.type = "button";
    key.className = "piano-key";
    key.innerHTML = `<span><b>${label}</b><small>phím ${index + 1}</small></span>`;
    key.addEventListener("click", () => pressPianoKey(index, key));
    piano.append(key);
  });
  MELODY.forEach((_, i) => {
    const dot = document.createElement("span");
    dot.className = "piano-dot";
    dot.dataset.index = String(i);
    dots.append(dot);
  });
  refreshPianoDots();
}

function refreshPianoDots() {
  document.querySelectorAll(".piano-dot").forEach((dot, i) => {
    dot.classList.toggle("done", i < state.pianoProgress.length);
  });
}

function pressPianoKey(index, keyEl) {
  if (state.finished) return;
  Sound.note(index);
  const expected = MELODY[state.pianoProgress.length];
  keyEl.classList.add("hit");
  setTimeout(() => keyEl.classList.remove("hit"), 180);
  if (index === expected) {
    state.pianoProgress.push(index);
    refreshPianoDots();
    if (state.pianoProgress.length === MELODY.length) {
      solvePiano();
    } else {
      setFeedback("Đúng rồi~ tiếp tục nào ♪ (" + state.pianoProgress.length + "/" + MELODY.length + ")", "ok");
    }
    return;
  }
  state.pianoProgress = [];
  refreshPianoDots();
  setFeedback("Giai điệu sai rồi~ Sakura: 'Chơi lại từ đầu nhé, đừng bỏ cuộc!'", "error");
  shakeModal();
  Sound.play("error");
}

/* ---------------- Puzzle solutions ---------------- */
function solveLocker() {
  state.solved.add("locker");
  closePuzzle();
  Sound.play("success");
  addItems(["fragment1", "note_akari", "key_library"]);
  unlockRoom("library");
  updateObjective();
  queueDialogue([
    { girl: "akari", text: "Tách... Tủ đồ mở rồi! Bên trong là Mảnh Sao đầu tiên — bạn quan sát giỏi thật đấy." },
    { girl: "akari", text: "Còn có Chìa khóa thư viện và một ghi chú của mình. Yuki đang chờ ở thư viện — hãy mang theo chiếc đèn pin nhé!" }
  ]);
}

function solveBookshelf() {
  state.solved.add("bookshelf");
  closePuzzle();
  Sound.play("success");
  addItems(["fragment2", "key_music"]);
  unlockRoom("music");
  updateObjective();
  queueDialogue([
    { girl: "yuki", text: "Kệ sách rung lên... Mảnh Sao thứ hai lộ ra từ sau những trang sách cũ!" },
    { girl: "yuki", text: "Cả chiếc khóa hình nốt nhạc nữa. Đó là chìa khóa Phòng Âm nhạc — nơi Sakura và chiếc dương cầm đang chờ bạn." }
  ]);
}

function solvePiano() {
  state.solved.add("piano");
  closePuzzle();
  Sound.play("success");
  addItems(["fragment3"]);
  unlockRoom("rooftop");
  updateObjective();
  queueDialogue([
    { girl: "sakura", text: "Giai điệu hoàn hảo~♪ Mảnh Sao thứ ba sáng lên trên nắp đàn rồi!" },
    { girl: "sakura", text: "Đủ 3 Mảnh Sao rồi kìa! Lên sân thượng thôi — Cổng Trăng và bình minh đang chờ tất cả chúng ta!" }
  ]);
}

function tryMoongate() {
  if (countFragments() >= 3) {
    startVictorySequence();
  } else {
    const missing = 3 - countFragments();
    queueDialogue([
      { girl: "akari", text: "Cổng Trăng rung nhẹ... nhưng chưa đủ sức mạnh. Bạn vẫn còn thiếu " + missing + " Mảnh Sao." },
      { girl: "akari", text: "Hãy quay lại các căn phòng và tìm cho đủ. Bình minh sẽ không đợi đâu — nhưng mình tin bạn làm được!" }
    ]);
  }
}

function startVictorySequence() {
  state.finished = true;
  clearInterval(timerId);
  hideDialogue();
  closePuzzle();
  Sound.play("win");
  showVictory();
}

/* ---------------- Timer ---------------- */
function tickTimer() {
  if (!state.started || state.finished) return;
  state.timeLeft -= 1;
  updateTimerDisplay();
  if (state.timeLeft <= 0) {
    gameOver();
    return;
  }
  if (state.timeLeft <= 60) Sound.play("click");
}

function updateTimerDisplay() {
  const timer = $("#timer");
  timer.textContent = fmtTime(state.timeLeft);
  timer.classList.toggle("warn", state.timeLeft <= 5 * 60 && state.timeLeft > 60);
  timer.classList.toggle("danger", state.timeLeft <= 60);
}

/* ---------------- Game flow ---------------- */
function startGame() {
  Sound.ensure();
  state.started = true;
  $("#start-overlay").hidden = true;
  updateTimerDisplay();
  clearInterval(timerId);
  timerId = setInterval(tickTimer, 1000);
  renderRoom("classroom");
  queueDialogue([
    { girl: "akari", text: "Cuối cùng bạn cũng tỉnh... Chào mừng đến với Học viện Hoshikaze. Mình là Akari Tsukimori, hội trưởng CLB Bầu trời Sao." },
    { girl: "akari", text: "Ngôi trường đã bị phong ấn từ lúc hoàng hôn. Chỉ Cổng Trăng trên sân thượng mới mở ra lối về... nhưng nó cần 3 Mảnh Sao." },
    { girl: "yuki", text: "Mình là Yuki~ Mảnh sao đầu tiên ở ngay trong lớp học này đấy. Hãy quan sát thật kỹ nhé!" },
    { girl: "sakura", text: "Và mình là Sakura! Đêm nay sẽ vui lắm cho mà xem~ Nào, bắt đầu thôi!" }
  ]);
}

function showVictory() {
  $("#victory-time").textContent = fmtTime(state.timeLeft);
  $("#victory-hints").textContent = String(state.hintsUsed);
  $("#victory-overlay").hidden = false;
}

function gameOver() {
  state.finished = true;
  clearInterval(timerId);
  hideDialogue();
  closePuzzle();
  Sound.play("lose");
  $("#gameover-hints").textContent = String(state.hintsUsed);
  $("#gameover-overlay").hidden = false;
}

function resetGame() {
  clearInterval(timerId);
  state.started = false;
  state.finished = false;
  state.timeLeft = 30 * 60;
  state.hintsUsed = 0;
  state.room = "classroom";
  state.unlocked = { classroom: true, library: false, music: false, rooftop: false };
  state.inventory = [];
  state.solved = new Set();
  state.seen = new Set();
  state.pianoProgress = [];
  state.booksRevealed = new Set();
  hideDialogue();
  closePuzzle();
  $("#start-overlay").hidden = true;
  $("#victory-overlay").hidden = true;
  $("#gameover-overlay").hidden = true;
  renderInventory();
  updateTimerDisplay();
  startGame();
}

/* ---------------- Init ---------------- */
function init() {
  renderInventory();
  renderFragments();
  updateTimerDisplay();
  renderRoomNav();

  $("#start-btn").addEventListener("click", startGame);
  $("#dialogue").addEventListener("click", advanceDialogue);
  $("#puzzle-close").addEventListener("click", () => {
    Sound.play("click");
    closePuzzle();
  });
  $("#puzzle-modal").addEventListener("click", (event) => {
    if (event.target === $("#puzzle-modal")) closePuzzle();
  });
  $("#hint-btn").addEventListener("click", () => {
    if (!state.started || state.finished) return;
    const hint = getHint();
    state.hintsUsed += 1;
    Sound.play("click");
    queueDialogue([{ girl: hint.girl, text: "💡 Gợi ý: " + hint.text }]);
  });
  $("#sound-btn").addEventListener("click", () => {
    Sound.ensure();
    Sound.muted = !Sound.muted;
    $("#sound-btn").textContent = Sound.muted ? "🔇 Tắt tiếng" : "🔊 Âm thanh";
    showToast(Sound.muted ? "Đã tắt âm thanh." : "Đã bật âm thanh.");
  });
  $("#victory-restart").addEventListener("click", resetGame);
  $("#gameover-restart").addEventListener("click", resetGame);
  document.addEventListener("keydown", (event) => {
    const tag = event.target.tagName;
    const typing = tag === "INPUT" || tag === "TEXTAREA";
    if (event.key === "Escape") closePuzzle();
    if (!typing && (event.key === " " || event.key === "Enter") && dialogueCurrent) {
      event.preventDefault();
      advanceDialogue();
    }
  });
}

document.addEventListener("DOMContentLoaded", init);

/* Debug/testing helper (không ảnh hưởng gameplay) */
window.__game = {
  getState: () => state,
  setTimeLeft: (seconds) => {
    state.timeLeft = seconds;
    updateTimerDisplay();
  },
  tick: tickTimer
};
