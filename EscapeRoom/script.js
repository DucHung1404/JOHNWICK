(() => {
  "use strict";

  const SAVE_KEY = "protocol-17-save-v1";
  const ENDINGS_KEY = "protocol-17-endings-v1";
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
  const formatTime = (seconds) => `${String(Math.floor(Math.max(0, seconds) / 60)).padStart(2, "0")}:${String(Math.max(0, seconds) % 60).padStart(2, "0")}`;

  const difficulties = {
    casual: { time: 3600, hintPenalty: 0, bonus: 0 },
    standard: { time: 2700, hintPenalty: 120, bonus: 1000 },
    expert: { time: 1800, hintPenalty: 180, bonus: 2500 }
  };

  const itemDefinitions = {
    key: { name: "Chìa khóa đồng", symbol: "KEY", description: "Một chìa khóa nhỏ, quá nhỏ cho cửa thép." },
    uv: { name: "Đèn UV", symbol: "UV", description: "Ánh sáng tím có thể làm lộ mực vô hình." },
    cassette: { name: "Cuộn dữ liệu", symbol: "DAT", description: "Băng dữ liệu từ tính ghi nhãn HELIOS / 17." },
    fuse: { name: "Cầu chì 15A", symbol: "15A", description: "Cầu chì còn nguyên, vừa với hộp điện bên cửa." },
    card: { name: "Thẻ truy cập", symbol: "ID", description: "Mặt sau ghi: PROTOCOL = TIME + CLEARANCE." }
  };

  const clueDefinitions = {
    fibonacci: { title: "Ghi chú của thủ thư", text: "“Thỏ sinh sôi: 1, 1, 2, 3, 5, 8. Kệ sách nhớ thứ tự.”" },
    time: { title: "Đồng hồ dừng", text: "Kim đồng hồ đã chết tại 10 giờ 17 phút." },
    uv: { title: "Thông điệp mực vô hình", text: "Dưới tia UV, bức tranh hiện dòng chữ: CALL THE TIME." },
    phone: { title: "Bản ghi điện thoại", text: "Giọng nói méo mó lặp lại: “Clearance four-one-three-two.”" },
    protocol: { title: "Mặt sau thẻ truy cập", text: "PROTOCOL = TIME + CLEARANCE. Ghép 1017 với 4132." },
    power: { title: "Nguồn điện dự phòng", text: "Hộp điện đã hoạt động. Terminal và đầu đọc cửa có điện trở lại." },
    truth: { title: "Hồ sơ Helios", text: "Tín hiệu không đến từ vũ trụ. Nó được phát ngược về quá khứ từ chính căn phòng này." }
  };

  const freshState = (difficulty = "standard") => ({
    started: true,
    completed: false,
    difficulty,
    totalTime: difficulties[difficulty].time,
    remaining: difficulties[difficulty].time,
    inventory: [],
    selectedItem: null,
    clues: [],
    hintsUsed: 0,
    attempts: 0,
    flags: {
      shelfSolved: false,
      bookProgress: 0,
      bookPressed: [],
      drawerOpened: false,
      uvRevealed: false,
      phoneSolved: false,
      cabinetOpened: false,
      powerOn: false,
      truthDecoded: false,
      cardScanned: false,
      doorUnlocked: false
    }
  });

  let state = freshState("standard");
  let savedState = null;
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (saved?.started) savedState = { ...freshState(saved.difficulty || "standard"), ...saved, flags: { ...freshState().flags, ...(saved.flags || {}) } };
  } catch (_) {
    savedState = null;
  }
  let selectedDifficulty = "standard";
  let timerInterval;
  let saveTicker = 0;
  let paused = true;
  let focusActive = false;
  let currentPuzzle = null;
  let keypadInput = "";
  let toastTimer;

  const saveGame = () => {
    if (!state.started || state.completed) return;
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  };
  const clearSave = () => localStorage.removeItem(SAVE_KEY);
  const showToast = (message, symbol = "+") => {
    const toast = $(".toast"); if (!toast) return;
    $("span", toast).textContent = symbol; $("p", toast).textContent = message; toast.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  };

  const addClue = (id) => {
    if (state.clues.includes(id)) return;
    state.clues.push(id); saveGame(); renderJournal(); showToast("Đã thêm manh mối vào hồ sơ", "!");
  };
  const addItem = (id) => {
    if (state.inventory.includes(id)) return;
    state.inventory.push(id); state.selectedItem = id; saveGame(); renderInventory(); showToast(`Đã nhận: ${itemDefinitions[id].name}`);
  };

  const progressCount = () => [state.flags.shelfSolved, state.flags.drawerOpened, state.flags.phoneSolved, state.flags.cabinetOpened, state.flags.powerOn, state.flags.doorUnlocked].filter(Boolean).length;
  const getObjective = () => {
    if (!state.flags.shelfSolved) return "Tìm quy luật ẩn trong căn phòng.";
    if (!state.flags.drawerOpened) return "Tìm ổ khóa phù hợp với chìa khóa đồng.";
    if (!state.flags.uvRevealed) return "Dùng ánh sáng đặc biệt để tìm thông điệp ẩn.";
    if (!state.flags.phoneSolved) return "Làm theo thông điệp: gọi đúng thời gian.";
    if (!state.flags.cabinetOpened) return "Dùng clearance để mở tủ hồ sơ.";
    if (!state.flags.powerOn) return "Khôi phục nguồn điện cho hệ thống cửa.";
    if (!state.flags.truthDecoded) return "Bạn có thể mở cửa, nhưng terminal vẫn giữ một bí mật.";
    return "Mở cửa và quyết định số phận của Protocol XVII.";
  };

  const renderInventory = () => {
    const slots = $$("#inventory-slots button");
    slots.forEach((slot, index) => {
      const itemId = state.inventory[index]; slot.className = itemId ? `filled${state.selectedItem === itemId ? " selected" : ""}` : ""; slot.dataset.item = itemId || "";
      slot.innerHTML = itemId ? `<span>${index + 1}</span><strong>${itemDefinitions[itemId].symbol}</strong><small>${itemDefinitions[itemId].name}</small>` : `<span>${index + 1}</span>`;
      slot.setAttribute("aria-label", itemId ? `${itemDefinitions[itemId].name}${state.selectedItem === itemId ? ", đang chọn" : ""}` : "Ô vật phẩm trống");
    });
    $("#inventory-count").textContent = `${state.inventory.length} / 6`;
    $("#selected-item-name").textContent = state.selectedItem ? itemDefinitions[state.selectedItem].name : "Không có";
    $("#deselect-item").hidden = !state.selectedItem;
  };

  const renderJournal = () => {
    const list = $("#clue-list"); if (!list) return;
    $("#clue-count").textContent = state.clues.length;
    list.innerHTML = state.clues.length ? state.clues.map((id, index) => `<article class="clue-entry"><span>${String(index + 1).padStart(2, "0")}</span><div><h3>${clueDefinitions[id].title}</h3><p>${clueDefinitions[id].text}</p></div></article>`).join("") : '<div class="clue-empty">Chưa có manh mối nào được ghi lại.<br>Hãy bắt đầu quan sát căn phòng.</div>';
    const percent = Math.round(progressCount() / 6 * 100); $("#journal-progress-bar").style.width = `${percent}%`; $("#journal-progress-value").textContent = `${percent}%`;
  };

  const renderProgress = () => {
    $("#current-objective").textContent = getObjective();
    $$("#progress-dots i").forEach((dot, index) => dot.classList.toggle("done", index < Math.min(5, progressCount())));
    const solvedMap = { shelf: state.flags.shelfSolved, drawer: state.flags.drawerOpened, painting: state.flags.uvRevealed, phone: state.flags.phoneSolved, cabinet: state.flags.cabinetOpened, panel: state.flags.powerOn, terminal: state.flags.truthDecoded, door: state.flags.doorUnlocked };
    Object.entries(solvedMap).forEach(([object, solved]) => $(`[data-object="${object}"]`)?.classList.toggle("solved", solved));
  };

  const renderTimer = () => {
    const timer = $("#game-timer"); if (!timer) return;
    timer.textContent = formatTime(state.remaining); timer.closest(".timer-block")?.classList.toggle("danger", state.remaining <= 300);
  };
  const renderAll = () => { renderInventory(); renderJournal(); renderProgress(); renderTimer(); };

  const startTimer = () => {
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      if (paused || state.completed) return;
      state.remaining -= 1; saveTicker += 1; renderTimer();
      if (saveTicker >= 5) { saveTicker = 0; saveGame(); }
      if (state.remaining <= 0) { state.remaining = 0; clearInterval(timerInterval); showFailure(); }
    }, 1000);
  };

  const startNewGame = () => {
    state = freshState(selectedDifficulty); paused = false; clearSave(); saveGame(); $("#start-screen").classList.add("hidden"); renderAll(); startTimer(); showToast("Hồ sơ điều tra đã mở", "17");
  };
  const continueGame = () => {
    state = savedState; paused = false; $("#start-screen").classList.add("hidden"); renderAll(); startTimer(); showToast("Đã khôi phục tiến trình", "↻");
  };

  const pauseGame = () => { if (state.completed || !state.started) return; paused = true; $("#pause-screen").hidden = false; saveGame(); };
  const resumeGame = () => { paused = false; $("#pause-screen").hidden = true; };

  const openJournal = () => { const journal = $("#journal"), overlay = $("#page-overlay"); journal.classList.add("open"); journal.setAttribute("aria-hidden", "false"); journal.inert = false; overlay.hidden = false; };
  const closeJournal = () => { const journal = $("#journal"), overlay = $("#page-overlay"); journal.classList.remove("open"); journal.setAttribute("aria-hidden", "true"); journal.inert = true; overlay.hidden = true; };

  const closeObjectDialog = () => { const dialog = $("#object-dialog"); if (dialog?.open) dialog.close(); };
  const openObjectDialog = ({ category = "EVIDENCE", code = "OBJ-00", title, description, view, actions = "" }) => {
    const dialog = $("#object-dialog");
    $("#object-category").textContent = category; $("#object-code").textContent = code; $("#object-title").textContent = title; $("#object-description").textContent = description; $("#object-view").innerHTML = view; $("#object-actions").innerHTML = actions;
    if (!dialog.open) dialog.showModal();
  };

  const selectedIs = (item) => state.selectedItem === item;
  const inspectObject = (object) => {
    if (object === "note") {
      addClue("fibonacci"); openObjectDialog({ code: "DOC-03", title: "Mảnh giấy đánh máy", description: "Giấy đã ố vàng. Một câu được gạch chân bằng mực đỏ.", view: '<div class="uv-message" style="color:#c5bda8;text-shadow:none">1 · 1 · 2 · 3 · 5 · 8<br><small>THE RABBITS REMEMBER</small></div>', actions: '<button type="button" data-action="close">Ghi vào hồ sơ</button>' });
    }
    if (object === "clock") {
      addClue("time"); openObjectDialog({ code: "OBJ-11", title: "Đồng hồ treo tường", description: "Bộ máy đã dừng từ rất lâu. Hai kim bị cố định, không thể xoay.", view: '<div class="clock-face">10:17</div>', actions: '<button type="button" data-action="close">Đã ghi nhớ</button>' });
    }
    if (object === "shelf") openShelf();
    if (object === "drawer") openDrawer();
    if (object === "painting") openPainting();
    if (object === "phone") openPhone();
    if (object === "cabinet") openCabinet();
    if (object === "panel") openPanel();
    if (object === "terminal") openTerminal();
    if (object === "door") openDoor();
  };

  const openShelf = () => {
    if (state.flags.shelfSolved) {
      openObjectDialog({ code: "OBJ-02", title: "Hộp kim loại đã mở", description: "Cơ cấu bí mật sau hàng sách đã bật. Bên trong giờ trống rỗng.", view: '<div class="object-symbol">OPEN</div>', actions: '<button type="button" data-action="close">Đóng</button>' }); return;
    }
    const books = [{v:3,h:115},{v:1,h:145},{v:8,h:125},{v:2,h:155},{v:1,h:105},{v:5,h:138}];
    openObjectDialog({ category: "MECHANICAL PUZZLE", code: "PZL-01", title: "Sáu cuốn sách đánh số", description: "Các gáy sách có thể ấn vào trong. Có lẽ chúng cần một thứ tự.", view: `<div class="book-puzzle">${books.map((book,index)=>`<button class="book${state.flags.bookPressed.includes(index) ? " pressed" : ""}" type="button" data-book-index="${index}" data-book-value="${book.v}" style="height:${book.h}px">${book.v}</button>`).join("")}</div>`, actions: '<button class="secondary" type="button" data-action="reset-books">Đặt lại sách</button>' });
  };

  const handleBook = (button) => {
    const sequence = [1,1,2,3,5,8]; const value = Number(button.dataset.bookValue); const index = Number(button.dataset.bookIndex);
    if (state.flags.bookPressed.includes(index)) return;
    if (value !== sequence[state.flags.bookProgress]) {
      state.flags.bookProgress = 0; state.flags.bookPressed = []; showToast("Sai thứ tự. Cơ cấu đã đặt lại.", "×"); openShelf(); return;
    }
    state.flags.bookPressed.push(index); state.flags.bookProgress += 1; button.classList.add("pressed");
    if (state.flags.bookProgress === sequence.length) {
      state.flags.shelfSolved = true; addItem("key"); saveGame(); closeObjectDialog(); renderProgress(); setTimeout(() => openObjectDialog({ category: "HIDDEN COMPARTMENT", code: "OBJ-02", title: "Cơ cấu đã mở", description: "Một tiếng tách vang lên. Sau hàng sách là chiếc hộp nhỏ chứa chìa khóa đồng.", view: '<div class="item-reveal"><div><span>KEY</span><small>CHÌA KHÓA ĐỒNG</small></div></div>', actions: '<button type="button" data-action="close">Cất vào kho đồ</button>' }), 180);
    }
    saveGame();
  };

  const openDrawer = () => {
    if (state.flags.drawerOpened) { openObjectDialog({ code: "OBJ-06", title: "Ngăn kéo đã mở", description: "Chỉ còn lớp nhung tím và vết bụi nơi chiếc đèn từng nằm.", view: '<div class="object-symbol">EMPTY</div>', actions: '<button type="button" data-action="close">Đóng</button>' }); return; }
    if (selectedIs("key")) {
      state.flags.drawerOpened = true; addItem("uv"); state.selectedItem = "uv"; saveGame(); renderAll();
      openObjectDialog({ category: "ITEM FOUND", code: "OBJ-06", title: "Ổ khóa vừa khít", description: "Chìa khóa quay nửa vòng. Trong ngăn kéo là một đèn UV cầm tay vẫn còn pin.", view: '<div class="item-reveal"><div><span>UV</span><small>ĐÈN CỰC TÍM</small></div></div>', actions: '<button type="button" data-action="close">Cất vào kho đồ</button>' });
    } else openObjectDialog({ code: "OBJ-06", title: "Ngăn kéo bị khóa", description: "Ổ khóa nhỏ bằng đồng. Cửa thép chắc chắn không dùng loại chìa này.", view: '<div class="object-symbol">LOCK</div>', actions: '<button type="button" data-action="close">Cần một chìa khóa nhỏ</button>' });
  };

  const openPainting = () => {
    if (state.flags.uvRevealed) { openObjectDialog({ category: "UV EVIDENCE", code: "DOC-08", title: "Thông điệp trên bản đồ sao", description: "Nét mực tím chỉ nhìn thấy dưới ánh sáng UV.", view: '<div class="uv-message">CALL<br>THE TIME</div>', actions: '<button type="button" data-action="close">Đã ghi vào hồ sơ</button>' }); return; }
    if (selectedIs("uv")) {
      state.flags.uvRevealed = true; addClue("uv"); saveGame(); renderProgress(); openObjectDialog({ category: "UV EVIDENCE", code: "DOC-08", title: "Mực vô hình", description: "Các đường tím nổi lên giữa những chòm sao. Đây không phải tên một thiên thể.", view: '<div class="uv-message">CALL<br>THE TIME</div>', actions: '<button type="button" data-action="close">Ghi lại thông điệp</button>' });
    } else openObjectDialog({ code: "OBJ-08", title: "Bản đồ sao Helios", description: "Các chòm sao được nối bằng nét mực đã phai. Bề mặt tranh có những vệt phủ bóng bất thường.", view: '<div class="object-symbol">✦</div>', actions: '<button type="button" data-action="close">Cần nhìn dưới ánh sáng khác</button>' });
  };

  const openPhone = () => {
    if (state.flags.phoneSolved) { openObjectDialog({ category: "AUDIO LOG", code: "COM-17", title: "Bản ghi tự động", description: "Giọng nói tiếp tục lặp: “Clearance four-one-three-two.”", view: '<div class="object-symbol">4132</div>', actions: '<button type="button" data-action="close">Dừng phát</button>' }); return; }
    openObjectDialog({ category: "COMMUNICATION", code: "OBJ-05", title: "Điện thoại quay số", description: "Không có tín hiệu tổng đài, nhưng bốn tiếng bíp phát ra khi nhấc ống nghe.", view: '<div class="object-symbol">☎</div>', actions: '<button type="button" data-action="keypad-phone">Quay số bốn chữ số</button>' });
  };

  const openCabinet = () => {
    if (state.flags.cabinetOpened) { openObjectDialog({ code: "OBJ-09", title: "Tủ hồ sơ đã mở", description: "Các ngăn kéo đã bị lấy sạch. Nhãn bên trong ghi CLEARANCE 4132.", view: '<div class="object-symbol">4132</div>', actions: '<button type="button" data-action="close">Đóng</button>' }); return; }
    openObjectDialog({ category: "SECURITY STORAGE", code: "OBJ-09", title: "Tủ hồ sơ điện tử", description: "Bàn phím cơ bốn số vẫn hoạt động bằng pin dự phòng.", view: '<div class="object-symbol">####</div>', actions: '<button type="button" data-action="keypad-cabinet">Nhập clearance</button>' });
  };

  const openPanel = () => {
    if (state.flags.powerOn) { openObjectDialog({ category: "ELECTRICAL", code: "SYS-04", title: "Nguồn dự phòng hoạt động", description: "Đèn báo ổn định. Terminal và đầu đọc cửa đang nhận điện.", view: '<div class="object-symbol">ON</div>', actions: '<button type="button" data-action="close">Đóng nắp</button>' }); return; }
    if (selectedIs("fuse")) {
      state.flags.powerOn = true; addClue("power"); saveGame(); renderProgress(); openObjectDialog({ category: "ELECTRICAL", code: "SYS-04", title: "Mạch điện được khôi phục", description: "Cầu chì 15A vừa khít. Một tiếng rơ-le vang lên và các thiết bị trong phòng sáng trở lại.", view: '<div class="object-symbol">POWER</div>', actions: '<button type="button" data-action="close">Hệ thống đã online</button>' });
    } else openObjectDialog({ category: "ELECTRICAL", code: "SYS-04", title: "Hộp cầu chì", description: "Khe 15A đang trống. Toàn bộ mạch terminal và cửa thoát bị ngắt.", view: '<div class="object-symbol">15A</div>', actions: '<button type="button" data-action="close">Thiếu cầu chì</button>' });
  };

  const openTerminal = () => {
    if (!state.flags.powerOn) { openObjectDialog({ category: "TERMINAL", code: "SYS-12", title: "Terminal mất điện", description: "Màn hình tối đen. Dây nguồn dẫn về hộp điện gần cửa.", view: '<div class="object-symbol">OFF</div>', actions: '<button type="button" data-action="close">Cần khôi phục điện</button>' }); return; }
    if (state.flags.truthDecoded) { openObjectDialog({ category: "CLASSIFIED DATA", code: "HEL-17", title: "Protocol XVII", description: "Hồ sơ đã giải mã: tín hiệu Helios là bản ghi được terminal này phát ngược về năm 1973.", view: '<div class="uv-message">ORIGIN:<br>THIS ROOM</div>', actions: '<button type="button" data-action="close">Sự thật đã được ghi lại</button>' }); return; }
    if (selectedIs("cassette")) {
      state.flags.truthDecoded = true; addClue("truth"); saveGame(); renderProgress(); openObjectDialog({ category: "CLASSIFIED DATA", code: "HEL-17", title: "Dữ liệu được giải mã", description: "Terminal đọc cuộn băng. Tín hiệu mà viện Helios phát hiện năm 1973 xuất phát từ chính terminal này, nhưng được gửi ngược thời gian.", view: '<div class="uv-message">SIGNAL ORIGIN<br>ARCHIVE 1973-B</div>', actions: '<button type="button" data-action="close">Quyết định sẽ nằm ở cánh cửa</button>' });
    } else openObjectDialog({ category: "TERMINAL", code: "SYS-12", title: "Ổ đọc dữ liệu trống", description: "Terminal đã khởi động. Màn hình yêu cầu một cuộn dữ liệu từ tính chuẩn H-17.", view: '<div class="object-symbol">INSERT</div>', actions: '<button type="button" data-action="close">Cần cuộn dữ liệu</button>' });
  };

  const openDoor = () => {
    if (!state.flags.powerOn) { openObjectDialog({ category: "EXIT CONTROL", code: "DOOR-01", title: "Cửa thép không có điện", description: "Đầu đọc thẻ và keypad đều tối. Có lẽ mạch cấp nguồn đã bị ngắt.", view: '<div class="object-symbol">OFF</div>', actions: '<button type="button" data-action="close">Kiểm tra hộp điện</button>' }); return; }
    if (!selectedIs("card") && !state.flags.cardScanned) { openObjectDialog({ category: "EXIT CONTROL", code: "DOOR-01", title: "Yêu cầu thẻ truy cập", description: "Đầu đọc sáng đỏ. Màn hình hiển thị: INSERT CREDENTIAL.", view: '<div class="object-symbol">ID</div>', actions: '<button type="button" data-action="close">Chọn thẻ trong kho đồ</button>' }); return; }
    state.flags.cardScanned = true; addClue("protocol"); saveGame(); closeObjectDialog(); openKeypad("door");
  };

  const openKeypad = (type) => {
    const configs = {
      phone: { code: "1017", title: "Quay số nội bộ", description: "Bốn chữ số. Không có phím gọi ra ngoài.", label: "ROTARY LINE", success: solvePhone },
      cabinet: { code: "4132", title: "Nhập clearance", description: "Mã bảo mật bốn chữ số từ bản ghi âm.", label: "ARCHIVE SECURITY", success: solveCabinet },
      door: { code: "10174132", title: "Protocol access", description: "Mặt sau thẻ ghi: PROTOCOL = TIME + CLEARANCE.", label: "EXIT CONTROL", success: solveDoor }
    };
    currentPuzzle = configs[type]; keypadInput = ""; $("#puzzle-label").textContent = currentPuzzle.label; $("#puzzle-title").textContent = currentPuzzle.title; $("#puzzle-description").textContent = currentPuzzle.description; $("#puzzle-attempts").textContent = `ATTEMPT ${String(state.attempts + 1).padStart(2, "0")}`; $("#puzzle-feedback").textContent = "SYSTEM READY"; $("#puzzle-feedback").classList.remove("error"); renderKeypad(); $("#puzzle-dialog").showModal();
  };
  const renderKeypad = () => { const display = $("#keypad-display"); display.innerHTML = Array.from({ length: currentPuzzle.code.length }, (_, index) => `<span>${keypadInput[index] || "_"}</span>`).join(""); };
  const handleKeypad = (key) => {
    if (!currentPuzzle) return;
    if (key === "clear") { keypadInput = ""; renderKeypad(); return; }
    if (key === "enter") {
      if (keypadInput === currentPuzzle.code) { $("#puzzle-feedback").textContent = "ACCESS GRANTED"; $("#puzzle-feedback").classList.remove("error"); setTimeout(() => { $("#puzzle-dialog").close(); currentPuzzle.success(); currentPuzzle = null; }, 350); }
      else { state.attempts += 1; keypadInput = ""; $("#puzzle-feedback").textContent = "ACCESS DENIED"; $("#puzzle-feedback").classList.add("error"); $("#puzzle-attempts").textContent = `ATTEMPT ${String(state.attempts + 1).padStart(2, "0")}`; renderKeypad(); saveGame(); }
      return;
    }
    if (keypadInput.length < currentPuzzle.code.length) { keypadInput += key; renderKeypad(); }
  };

  const solvePhone = () => {
    state.flags.phoneSolved = true; addClue("phone"); addItem("cassette"); saveGame(); renderAll(); openObjectDialog({ category: "AUDIO LOG", code: "COM-17", title: "Đường dây đã kết nối", description: "Một giọng nói méo mó vang lên: “Clearance four-one-three-two.” Ống nghe bật ra một cuộn dữ liệu nhỏ.", view: '<div class="item-reveal"><div><span>4132</span><small>CLEARANCE</small></div><div><span>DAT</span><small>CUỘN DỮ LIỆU</small></div></div>', actions: '<button type="button" data-action="close">Ghi lại và cất vật phẩm</button>' });
  };
  const solveCabinet = () => {
    state.flags.cabinetOpened = true; addItem("fuse"); addItem("card"); state.selectedItem = "fuse"; addClue("protocol"); saveGame(); renderAll(); openObjectDialog({ category: "ARCHIVE CONTENT", code: "OBJ-09", title: "Tủ hồ sơ đã mở", description: "Bên trong là cầu chì 15A và thẻ truy cập. Mặt sau thẻ có một công thức viết tay.", view: '<div class="item-reveal"><div><span>15A</span><small>CẦU CHÌ</small></div><div><span>ID</span><small>THẺ TRUY CẬP</small></div></div>', actions: '<button type="button" data-action="close">Cất vào kho đồ</button>' });
  };
  const solveDoor = () => { state.flags.doorUnlocked = true; saveGame(); renderProgress(); if (state.flags.truthDecoded) showFinalChoice(); else showEnding("escape"); };

  const showFinalChoice = () => {
    openObjectDialog({ category: "FINAL DECISION", code: "PROTOCOL-XVII", title: "Cửa đã mở. Terminal chờ lệnh.", description: "Bạn đã biết nguồn gốc tín hiệu. Trước khi rời đi, hệ thống cho phép phát toàn bộ hồ sơ ra thế giới hoặc xóa nó vĩnh viễn.", view: '<div class="uv-message">TRANSMIT<br>OR ERASE</div>', actions: '<button type="button" data-ending-choice="truth">Phát sóng sự thật</button><button type="button" data-ending-choice="silence">Xóa Protocol XVII</button><button class="secondary" type="button" data-ending-choice="escape">Rời đi, không can thiệp</button>' });
  };

  const endingData = {
    escape: { label: "ENDING 01 / 03", title: "The Escape", symbol: "OUT", className: "", description: "Cửa thép mở ra. Bạn rời khỏi kho lưu trữ khi đèn hành lang lần lượt tắt sau lưng. Protocol XVII vẫn nằm trong bóng tối, chờ một người khác hoàn tất vòng lặp." },
    truth: { label: "ENDING 02 / 03", title: "The Broadcast", symbol: "TX", className: "truth", description: "Bạn phát toàn bộ hồ sơ lên mạng vô tuyến. Hàng triệu máy thu bắt được tín hiệu Helios. Sự thật không còn có thể bị xóa, nhưng vòng lặp thời gian đã chính thức bắt đầu." },
    silence: { label: "ENDING 03 / 03", title: "The Silence", symbol: "Ø", className: "silence", description: "Bạn xóa cuộn dữ liệu và ngắt máy phát. Tín hiệu năm 1973 biến mất khỏi lịch sử. Căn phòng mờ dần như chưa từng tồn tại, mang theo sự thật cuối cùng." }
  };
  const showEnding = (type) => {
    closeObjectDialog(); if ($("#puzzle-dialog")?.open) $("#puzzle-dialog").close(); paused = true; state.completed = true; clearInterval(timerInterval); clearSave();
    let endings = [];
    try { endings = JSON.parse(localStorage.getItem(ENDINGS_KEY)) || []; } catch (_) { endings = []; }
    if (!endings.includes(type)) endings.push(type); localStorage.setItem(ENDINGS_KEY, JSON.stringify(endings));
    const data = endingData[type]; const elapsed = state.totalTime - state.remaining; const score = Math.max(0,10000 + state.remaining * 3 + difficulties[state.difficulty].bonus - state.hintsUsed * 500 - state.attempts * 75);
    $("#ending-label").textContent = data.label; $("#ending-title").textContent = data.title; $("#ending-symbol").textContent = data.symbol; $("#ending-description").textContent = data.description; $("#ending-time").textContent = formatTime(elapsed); $("#ending-hints").textContent = state.hintsUsed; $("#ending-score").textContent = String(score).padStart(4,"0"); $("#ending-visual").className = `ending-visual ${data.className}`; $("#ending-actions").innerHTML = '<button type="button" data-ending-action="restart">Chơi lại từ đầu</button><a href="lienhe.html#endings">Xem hồ sơ kết thúc</a>'; $("#ending-dialog").showModal();
  };
  const showFailure = () => {
    closeObjectDialog(); if ($("#puzzle-dialog")?.open) $("#puzzle-dialog").close(); paused = true; clearSave(); $("#ending-label").textContent = "MISSION FAILED"; $("#ending-title").textContent = "Signal Lost"; $("#ending-symbol").textContent = "00"; $("#ending-description").textContent = "Đồng hồ về 00:00. Cửa thép niêm phong vĩnh viễn và tín hiệu cuối cùng biến mất trong nhiễu trắng."; $("#ending-time").textContent = formatTime(state.totalTime); $("#ending-hints").textContent = state.hintsUsed; $("#ending-score").textContent = "0000"; $("#ending-visual").className = "ending-visual silence"; $("#ending-actions").innerHTML = '<button type="button" data-ending-action="restart">Thử lại</button><a href="lienhe.html#hints">Mở hồ sơ gợi ý</a>'; $("#ending-dialog").showModal();
  };

  const useHint = () => {
    const hints = !state.flags.shelfSolved ? "Mảnh giấy trên bàn mô tả một dãy số. Hãy áp dụng thứ tự đó lên các gáy sách." : !state.flags.drawerOpened ? "Chìa khóa đồng vừa với ổ khóa nhỏ ở ngăn kéo bàn." : !state.flags.uvRevealed ? "Chọn đèn UV trong kho đồ rồi dùng lên bức tranh." : !state.flags.phoneSolved ? "CALL THE TIME: nhập thời gian mà đồng hồ đang chỉ vào điện thoại." : !state.flags.cabinetOpened ? "Giọng nói đã đọc một clearance bốn số cho tủ hồ sơ." : !state.flags.powerOn ? "Chọn cầu chì 15A rồi kiểm tra hộp điện cạnh cửa." : !state.flags.truthDecoded ? "Bạn đã có thể mở cửa, nhưng hãy thử cuộn dữ liệu trên terminal trước." : "Chọn thẻ, dùng lên cửa và ghép TIME + CLEARANCE.";
    const penalty = difficulties[state.difficulty].hintPenalty; state.hintsUsed += 1; state.remaining = Math.max(1,state.remaining - penalty); saveGame(); renderTimer(); openObjectDialog({ category: "ASSISTANCE", code: `HINT-${String(state.hintsUsed).padStart(2,"0")}`, title: "Gợi ý hiện tại", description: hints, view: `<div class="object-symbol">${penalty ? `−${penalty / 60}M` : "FREE"}</div>`, actions: '<button type="button" data-action="close">Quay lại căn phòng</button>' });
  };

  const renderEndingArchive = () => {
    let endings = [];
    try { endings = JSON.parse(localStorage.getItem(ENDINGS_KEY)) || []; } catch (_) { endings = []; }
    const names = { escape: ["THE ESCAPE","Bạn đã rời căn phòng."], truth: ["THE BROADCAST","Bạn đã công bố sự thật."], silence: ["THE SILENCE","Bạn đã xóa vòng lặp."] };
    $$("[data-ending-card]").forEach((card) => { const id = card.dataset.endingCard; if (!endings.includes(id)) return; card.classList.add("discovered"); $("strong",card).textContent = names[id][0]; $("p",card).textContent = names[id][1]; });
  };

  // Game bindings
  $$('[data-difficulty]').forEach((button) => button.addEventListener("click", () => { selectedDifficulty = button.dataset.difficulty; $$('[data-difficulty]').forEach((item) => item.classList.toggle("active",item === button)); }));
  $("#start-game")?.addEventListener("click",startNewGame); $("#continue-game")?.addEventListener("click",continueGame);
  $$("[data-object]").forEach((button) => { button.addEventListener("mouseenter",()=>{const caption=$("#interaction-caption");if(caption)caption.textContent=`Kiểm tra: ${$("span",button).textContent}`;}); button.addEventListener("mouseleave",()=>{const caption=$("#interaction-caption");if(caption)caption.textContent="Di chuột quanh phòng để tìm điểm có thể tương tác.";}); button.addEventListener("click",()=>inspectObject(button.dataset.object)); });
  $("#inventory-slots")?.addEventListener("click",(event)=>{const slot=event.target.closest("[data-item]");if(!slot?.dataset.item)return;state.selectedItem=state.selectedItem===slot.dataset.item?null:slot.dataset.item;renderInventory();saveGame();});
  $("#deselect-item")?.addEventListener("click",()=>{state.selectedItem=null;renderInventory();saveGame();});
  $("#object-view")?.addEventListener("click",(event)=>{const book=event.target.closest("[data-book-index]");if(book)handleBook(book);});
  $("#object-actions")?.addEventListener("click",(event)=>{const action=event.target.closest("[data-action]")?.dataset.action;const ending=event.target.closest("[data-ending-choice]")?.dataset.endingChoice;if(ending){showEnding(ending);return;}if(action==="close")closeObjectDialog();if(action==="reset-books"){state.flags.bookProgress=0;state.flags.bookPressed=[];openShelf();}if(action==="keypad-phone"){closeObjectDialog();openKeypad("phone");}if(action==="keypad-cabinet"){closeObjectDialog();openKeypad("cabinet");}});
  $("#keypad")?.addEventListener("click",(event)=>{const key=event.target.closest("[data-key]")?.dataset.key;if(key!==undefined)handleKeypad(key);});
  $$(".dialog-close").forEach((button)=>button.addEventListener("click",()=>button.closest("dialog").close()));
  $("#journal-toggle")?.addEventListener("click",openJournal);$("#journal-close")?.addEventListener("click",closeJournal);$("#page-overlay")?.addEventListener("click",closeJournal);
  $("#hint-button")?.addEventListener("click",useHint);$("#focus-mode")?.addEventListener("click",()=>{focusActive=!focusActive;$("#game-room").classList.toggle("focused",focusActive);$("#focus-mode").classList.toggle("active",focusActive);});
  $("#pause-button")?.addEventListener("click",pauseGame);$("#resume-game")?.addEventListener("click",resumeGame);
  $("#ending-actions")?.addEventListener("click",(event)=>{if(event.target.closest('[data-ending-action="restart"]'))window.location.reload();});

  // Guide bindings
  $$(".hint-file button").forEach((button)=>button.addEventListener("click",()=>{const item=button.closest(".hint-file");const open=item.classList.toggle("open");button.setAttribute("aria-expanded",String(open));}));
  $("#contact-form")?.addEventListener("submit",(event)=>{event.preventDefault();const form=event.currentTarget;let valid=true;$$('label',form).forEach((label)=>{label.classList.remove("invalid");const error=$("small",label);if(error)error.textContent="";});const setError=(field,message)=>{const label=field.closest("label");label.classList.add("invalid");$("small",label).textContent=message;valid=false;};if(!/^\S+@\S+\.\S+$/.test(form.elements.email.value.trim()))setError(form.elements.email,"Email chưa hợp lệ.");if(!form.elements.topic.value)setError(form.elements.topic,"Hãy chọn chủ đề.");if(form.elements.message.value.trim().length<10)setError(form.elements.message,"Nội dung cần ít nhất 10 ký tự.");if(!valid){$("label.invalid input, label.invalid select, label.invalid textarea",form)?.focus();return;}const subject=encodeURIComponent(`[Protocol 17] ${form.elements.topic.value}`);const body=encodeURIComponent(`Agent: ${form.elements.name.value||"Anonymous"}\nEmail: ${form.elements.email.value}\n\n${form.elements.message.value}`);showToast("Đang mở ứng dụng email","→");window.location.href=`mailto:case17@protocol-room.test?subject=${subject}&body=${body}`;});

  document.addEventListener("keydown",(event)=>{
    if (["INPUT","TEXTAREA","SELECT"].includes(event.target.tagName)) return;
    if (document.body.dataset.page !== "game") return;
    if (event.key.toLowerCase()==="j") { event.preventDefault();$("#journal").classList.contains("open")?closeJournal():openJournal(); }
    if (event.key.toLowerCase()==="f") $("#focus-mode")?.click();
    if (/^[1-6]$/.test(event.key)) { const item=state.inventory[Number(event.key)-1];if(item){state.selectedItem=item;renderInventory();} }
    if (event.key==="Escape" && !$("#object-dialog")?.open && !$("#puzzle-dialog")?.open && !$("#ending-dialog")?.open) { if($("#journal").classList.contains("open"))closeJournal();else if(!paused)pauseGame(); }
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden && document.body.dataset.page==="game" && !paused)pauseGame();});

  if (document.body.dataset.page === "game") {
    const continueButton=$("#continue-game");if(savedState && !savedState.completed){continueButton.hidden=false;continueButton.textContent=`Tiếp tục — ${formatTime(savedState.remaining)} còn lại`;}
    state=freshState("standard");renderAll();
  } else renderEndingArchive();
})();
