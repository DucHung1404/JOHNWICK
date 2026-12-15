(() => {
  "use strict";

  const STORAGE_KEY = "soundlab-project-v1";
  const tracks = [
    { id: "kick", name: "KICK", detail: "SUB / PUNCH" },
    { id: "snare", name: "SNARE", detail: "BODY / SNAP" },
    { id: "hat", name: "HI-HAT", detail: "CLOSED / TIGHT" },
    { id: "clap", name: "CLAP", detail: "WIDE / BRIGHT" },
    { id: "bass", name: "BASS", detail: "ANALOG / LOW" },
    { id: "chord", name: "CHORD", detail: "PIANO / WARM" }
  ];

  const emptyPattern = () => Object.fromEntries(tracks.map((track) => [track.id, Array(16).fill(false)]));
  const patternFromSteps = (steps) => {
    const pattern = emptyPattern();
    Object.entries(steps).forEach(([track, positions]) => positions.forEach((position) => { pattern[track][position] = true; }));
    return pattern;
  };
  const presets = {
    starter: patternFromSteps({ kick: [0, 4, 8, 12], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [12], bass: [0, 3, 6, 8, 11, 14], chord: [0, 8] }),
    house: patternFromSteps({ kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14], clap: [4, 12], bass: [0, 3, 6, 9, 11, 14], chord: [0, 4, 8, 12] }),
    hiphop: patternFromSteps({ kick: [0, 3, 7, 10, 14], snare: [4, 12], hat: [0, 2, 4, 6, 7, 8, 10, 12, 14, 15], clap: [12], bass: [0, 3, 7, 10, 14], chord: [0, 8] }),
    funk: patternFromSteps({ kick: [0, 3, 6, 10, 12, 15], snare: [4, 8, 12], hat: [0, 2, 3, 5, 6, 8, 10, 11, 13, 14], clap: [4, 12], bass: [0, 2, 5, 7, 10, 13, 15], chord: [0, 6, 10, 14] }),
    blank: emptyPattern()
  };

  const defaults = {
    name: "My first beat",
    bpm: 110,
    swing: 0,
    master: 80,
    drumVolume: 85,
    drumTone: 60,
    drumRoom: 20,
    instrumentVolume: 75,
    brightness: 55,
    release: 35,
    instrument: "piano",
    octave: 4,
    pattern: presets.starter,
    muted: []
  };

  const clonePattern = (pattern) => Object.fromEntries(tracks.map((track) => [track.id, [...(pattern[track.id] || Array(16).fill(false))].slice(0, 16)]));
  let project = { ...defaults, pattern: clonePattern(defaults.pattern) };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.pattern) project = { ...project, ...saved, pattern: clonePattern(saved.pattern), muted: Array.isArray(saved.muted) ? saved.muted : [] };
  } catch (_) {
    project = { ...defaults, pattern: clonePattern(defaults.pattern) };
  }

  let audioContext;
  let masterGain;
  let drumGain;
  let drumFilter;
  let instrumentGain;
  let analyser;
  let convolver;
  let roomGain;
  let mediaDestination;
  let noiseBuffer;
  let audioReady = false;
  let isPlaying = false;
  let currentStep = 0;
  let nextNoteTime = 0;
  let schedulerTimer;
  let recorder;
  let recordedChunks = [];
  let recordTimer;
  let recordStartedAt = 0;
  let toastTimer;
  const heldKeys = new Set();

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const midiToFrequency = (midi) => 440 * (2 ** ((midi - 69) / 12));
  const saveProject = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(project));

  const showToast = (message) => {
    const toast = $(".toast");
    if (!toast) return;
    const text = $("p", toast);
    if (text) text.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
  };

  const createNoiseBuffer = (duration = 2) => {
    const buffer = audioContext.createBuffer(1, audioContext.sampleRate * duration, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < data.length; index += 1) data[index] = Math.random() * 2 - 1;
    return buffer;
  };

  const createImpulse = (duration = 1.4, decay = 2.8) => {
    const impulse = audioContext.createBuffer(2, audioContext.sampleRate * duration, audioContext.sampleRate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = impulse.getChannelData(channel);
      for (let index = 0; index < data.length; index += 1) data[index] = (Math.random() * 2 - 1) * ((1 - index / data.length) ** decay);
    }
    return impulse;
  };

  const initAudio = async () => {
    if (!audioContext) {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine) {
        showToast("Trình duyệt không hỗ trợ Web Audio");
        return false;
      }
      audioContext = new AudioEngine();
      masterGain = audioContext.createGain();
      drumGain = audioContext.createGain();
      drumFilter = audioContext.createBiquadFilter();
      instrumentGain = audioContext.createGain();
      analyser = audioContext.createAnalyser();
      convolver = audioContext.createConvolver();
      roomGain = audioContext.createGain();
      mediaDestination = audioContext.createMediaStreamDestination();
      noiseBuffer = createNoiseBuffer();

      drumFilter.type = "lowpass";
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = .78;
      convolver.buffer = createImpulse();
      drumGain.connect(drumFilter);
      drumFilter.connect(masterGain);
      drumGain.connect(convolver);
      convolver.connect(roomGain);
      roomGain.connect(masterGain);
      instrumentGain.connect(masterGain);
      masterGain.connect(analyser);
      analyser.connect(audioContext.destination);
      analyser.connect(mediaDestination);
      updateAudioValues();
    }
    if (audioContext.state === "suspended") await audioContext.resume();
    audioReady = true;
    $("#audio-gate")?.classList.add("hidden");
    $(".header-status")?.classList.add("active");
    const status = $("#audio-status");
    if (status) status.textContent = "AUDIO READY";
    drawVisualizer();
    return true;
  };

  const updateAudioValues = () => {
    if (!audioContext) return;
    const time = audioContext.currentTime;
    masterGain.gain.setTargetAtTime(project.master / 100, time, .01);
    drumGain.gain.setTargetAtTime(project.drumVolume / 100, time, .01);
    instrumentGain.gain.setTargetAtTime(project.instrumentVolume / 100, time, .01);
    drumFilter.frequency.setTargetAtTime(1800 + project.drumTone * 130, time, .02);
    roomGain.gain.setTargetAtTime(project.drumRoom / 250, time, .02);
  };

  const connectDrumSource = (source) => source.connect(drumGain);
  const noiseSource = () => {
    const source = audioContext.createBufferSource();
    source.buffer = noiseBuffer;
    return source;
  };

  const playKick = (time) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(165, time);
    oscillator.frequency.exponentialRampToValueAtTime(45, time + .42);
    gain.gain.setValueAtTime(1, time);
    gain.gain.exponentialRampToValueAtTime(.001, time + .48);
    oscillator.connect(gain); connectDrumSource(gain);
    oscillator.start(time); oscillator.stop(time + .5);
  };

  const playSnare = (time) => {
    const noise = noiseSource();
    const noiseFilter = audioContext.createBiquadFilter();
    const noiseGain = audioContext.createGain();
    noiseFilter.type = "bandpass"; noiseFilter.frequency.value = 1800; noiseFilter.Q.value = .65;
    noiseGain.gain.setValueAtTime(.75, time); noiseGain.gain.exponentialRampToValueAtTime(.001, time + .2);
    noise.connect(noiseFilter); noiseFilter.connect(noiseGain); connectDrumSource(noiseGain);
    const body = audioContext.createOscillator();
    const bodyGain = audioContext.createGain();
    body.type = "triangle"; body.frequency.setValueAtTime(190, time); body.frequency.exponentialRampToValueAtTime(110, time + .12);
    bodyGain.gain.setValueAtTime(.45, time); bodyGain.gain.exponentialRampToValueAtTime(.001, time + .16);
    body.connect(bodyGain); connectDrumSource(bodyGain);
    noise.start(time); noise.stop(time + .22); body.start(time); body.stop(time + .18);
  };

  const playHat = (time, open = false) => {
    const noise = noiseSource();
    const highpass = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();
    highpass.type = "highpass"; highpass.frequency.value = 6800;
    const duration = open ? .58 : .075;
    gain.gain.setValueAtTime(open ? .22 : .32, time);
    gain.gain.exponentialRampToValueAtTime(.001, time + duration);
    noise.connect(highpass); highpass.connect(gain); connectDrumSource(gain);
    noise.start(time); noise.stop(time + duration + .02);
  };

  const playClap = (time) => {
    const noise = noiseSource();
    const filter = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();
    filter.type = "bandpass"; filter.frequency.value = 1300; filter.Q.value = .7;
    gain.gain.setValueAtTime(.001, time);
    [0, .024, .048].forEach((offset) => { gain.gain.setValueAtTime(.7, time + offset); gain.gain.exponentialRampToValueAtTime(.08, time + offset + .018); });
    gain.gain.exponentialRampToValueAtTime(.001, time + .22);
    noise.connect(filter); filter.connect(gain); connectDrumSource(gain);
    noise.start(time); noise.stop(time + .24);
  };

  const playTom = (time) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine"; oscillator.frequency.setValueAtTime(170, time); oscillator.frequency.exponentialRampToValueAtTime(82, time + .38);
    gain.gain.setValueAtTime(.8, time); gain.gain.exponentialRampToValueAtTime(.001, time + .42);
    oscillator.connect(gain); connectDrumSource(gain); oscillator.start(time); oscillator.stop(time + .44);
  };

  const playRim = (time) => {
    [480, 930].forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator(); const gain = audioContext.createGain();
      oscillator.type = "square"; oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(index ? .09 : .18, time); gain.gain.exponentialRampToValueAtTime(.001, time + .045);
      oscillator.connect(gain); connectDrumSource(gain); oscillator.start(time); oscillator.stop(time + .05);
    });
  };

  const playCrash = (time) => {
    const noise = noiseSource(); const highpass = audioContext.createBiquadFilter(); const gain = audioContext.createGain();
    highpass.type = "highpass"; highpass.frequency.value = 4200;
    gain.gain.setValueAtTime(.35, time); gain.gain.exponentialRampToValueAtTime(.001, time + 1.35);
    noise.connect(highpass); highpass.connect(gain); connectDrumSource(gain); noise.start(time); noise.stop(time + 1.4);
  };

  const flashDrumPad = (name) => {
    const pad = $(`[data-drum="${name}"]`);
    if (!pad) return;
    pad.classList.add("hit");
    setTimeout(() => pad.classList.remove("hit"), 100);
    const velocity = $("#velocity-level");
    if (velocity) { velocity.style.width = `${65 + Math.random() * 35}%`; setTimeout(() => { velocity.style.width = "0"; }, 130); }
  };

  const playDrum = async (name, time, visual = true) => {
    if (!await initAudio()) return;
    const when = time ?? audioContext.currentTime;
    if (name === "kick") playKick(when);
    if (name === "snare") playSnare(when);
    if (name === "hat") playHat(when, false);
    if (name === "openhat") playHat(when, true);
    if (name === "clap") playClap(when);
    if (name === "tom") playTom(when);
    if (name === "rim") playRim(when);
    if (name === "crash") playCrash(when);
    if (visual) flashDrumPad(name);
    const now = $("#now-playing"); if (now) now.textContent = name.toUpperCase();
  };

  const instrumentOutput = (gain, filter) => {
    if (filter) { gain.connect(filter); filter.connect(instrumentGain); }
    else gain.connect(instrumentGain);
  };

  const playPiano = (frequency, time, duration) => {
    const output = audioContext.createGain(); const filter = audioContext.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.value = 1800 + project.brightness * 65;
    output.gain.setValueAtTime(.001, time); output.gain.exponentialRampToValueAtTime(.55, time + .008); output.gain.exponentialRampToValueAtTime(.001, time + duration);
    [["triangle", 1, .7], ["sine", 2, .18], ["sine", 3, .06]].forEach(([type, ratio, level]) => {
      const oscillator = audioContext.createOscillator(); const toneGain = audioContext.createGain();
      oscillator.type = type; oscillator.frequency.value = frequency * ratio; toneGain.gain.value = level;
      oscillator.connect(toneGain); toneGain.connect(output); oscillator.start(time); oscillator.stop(time + duration + .05);
    });
    instrumentOutput(output, filter);
  };

  const playBass = (frequency, time, duration) => {
    const output = audioContext.createGain(); const filter = audioContext.createBiquadFilter();
    filter.type = "lowpass"; filter.Q.value = 3; filter.frequency.setValueAtTime(350 + project.brightness * 12, time); filter.frequency.exponentialRampToValueAtTime(140, time + duration);
    output.gain.setValueAtTime(.001, time); output.gain.exponentialRampToValueAtTime(.65, time + .012); output.gain.exponentialRampToValueAtTime(.001, time + duration);
    [
      { type: "sawtooth", ratio: 1, level: .45 },
      { type: "sine", ratio: .5, level: .5 }
    ].forEach((voice) => { const oscillator = audioContext.createOscillator(); const gain = audioContext.createGain(); oscillator.type = voice.type; oscillator.frequency.value = frequency * voice.ratio; gain.gain.value = voice.level; oscillator.connect(gain); gain.connect(output); oscillator.start(time); oscillator.stop(time + duration + .05); });
    instrumentOutput(output, filter);
  };

  const playGuitar = (frequency, time, duration) => {
    const length = Math.max(2, Math.round(audioContext.sampleRate / frequency));
    const totalSamples = Math.round(audioContext.sampleRate * Math.max(1.2, duration));
    const buffer = audioContext.createBuffer(1, totalSamples, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) data[index] = Math.random() * 2 - 1;
    const damping = .985 - (project.brightness / 1000);
    for (let index = length; index < totalSamples; index += 1) data[index] = damping * .5 * (data[index - length] + data[index - length + 1]);
    const source = audioContext.createBufferSource(); const gain = audioContext.createGain(); const filter = audioContext.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.value = 2200 + project.brightness * 50;
    gain.gain.setValueAtTime(.75, time); gain.gain.exponentialRampToValueAtTime(.001, time + Math.max(1, duration));
    source.buffer = buffer; source.connect(gain); instrumentOutput(gain, filter); source.start(time); source.stop(time + Math.max(1.1, duration));
  };

  const playSynth = (frequency, time, duration) => {
    const output = audioContext.createGain(); const filter = audioContext.createBiquadFilter();
    filter.type = "lowpass"; filter.Q.value = 5; filter.frequency.setValueAtTime(450 + project.brightness * 55, time); filter.frequency.exponentialRampToValueAtTime(300, time + duration);
    output.gain.setValueAtTime(.001, time); output.gain.exponentialRampToValueAtTime(.38, time + .025); output.gain.setValueAtTime(.3, time + Math.max(.04, duration - .12)); output.gain.exponentialRampToValueAtTime(.001, time + duration);
    [["sawtooth", -7, .35], ["square", 7, .18]].forEach(([type, detune, level]) => { const oscillator = audioContext.createOscillator(); const voiceGain = audioContext.createGain(); oscillator.type = type; oscillator.frequency.value = frequency; oscillator.detune.value = detune; voiceGain.gain.value = level; oscillator.connect(voiceGain); voiceGain.connect(output); oscillator.start(time); oscillator.stop(time + duration + .05); });
    instrumentOutput(output, filter);
  };

  const flashPianoKey = (midi, duration = 150) => {
    const key = $(`[data-midi="${midi}"]`);
    if (!key) return;
    key.classList.add("active");
    setTimeout(() => key.classList.remove("active"), duration);
  };

  const playNote = async (midi, time, duration, instrument = project.instrument, visual = true) => {
    if (!await initAudio()) return;
    const when = time ?? audioContext.currentTime;
    const release = duration ?? (.35 + project.release / 65);
    const frequency = midiToFrequency(midi);
    if (instrument === "piano") playPiano(frequency, when, release + .25);
    if (instrument === "bass") playBass(frequency / (midi > 55 ? 2 : 1), when, Math.max(.3, release));
    if (instrument === "guitar") playGuitar(frequency, when, release + .7);
    if (instrument === "synth") playSynth(frequency, when, release + .2);
    if (visual) flashPianoKey(midi);
    const now = $("#now-playing"); if (now) now.textContent = `${instrument.toUpperCase()} · ${Math.round(frequency)}HZ`;
  };

  const renderSequencer = () => {
    const numbers = $("#beat-numbers"); const grid = $("#sequencer-grid");
    if (!numbers || !grid) return;
    numbers.innerHTML = `<span>TRACK / STEP</span>${Array.from({ length: 16 }, (_, index) => `<span>${String(index + 1).padStart(2, "0")}</span>`).join("")}`;
    grid.innerHTML = tracks.map((track) => `<div class="sequence-row" data-track="${track.id}">
      <div class="track-label"><button class="track-mute${project.muted.includes(track.id) ? " muted" : ""}" type="button" aria-label="Tắt tiếng ${track.name}">M</button><div><strong>${track.name}</strong><small>${track.detail}</small></div></div>
      ${project.pattern[track.id].map((active, index) => `<button class="step-button${active ? " active" : ""}" type="button" data-step="${index}" aria-label="${track.name} bước ${index + 1}"></button>`).join("")}
    </div>`).join("");
  };

  const highlightStep = (step) => {
    $$(".step-button.playhead").forEach((button) => button.classList.remove("playhead"));
    if (step >= 0) $$(`.step-button[data-step="${step}"]`).forEach((button) => button.classList.add("playhead"));
    const display = $("#current-step"); if (display) display.textContent = step >= 0 ? String(step + 1).padStart(2, "0") : "--";
  };

  const scheduleStep = (step, time) => {
    const chordRoots = [48, 48, 53, 55];
    tracks.forEach((track) => {
      if (!project.pattern[track.id][step] || project.muted.includes(track.id)) return;
      if (["kick", "snare", "hat", "clap"].includes(track.id)) playDrum(track.id, time, false);
      if (track.id === "bass") playNote(chordRoots[Math.floor(step / 4)] - 12, time, .18, "bass", false);
      if (track.id === "chord") {
        const root = chordRoots[Math.floor(step / 4)];
        [root, root + 3, root + 7].forEach((note) => playNote(note, time, .35, "piano", false));
      }
    });
    const delay = Math.max(0, (time - audioContext.currentTime) * 1000);
    setTimeout(() => { if (isPlaying) highlightStep(step); }, delay);
  };

  const scheduler = () => {
    while (nextNoteTime < audioContext.currentTime + .1) {
      scheduleStep(currentStep, nextNoteTime);
      const sixteenth = (60 / project.bpm) / 4;
      const swingAmount = (project.swing / 100) * .45;
      nextNoteTime += sixteenth * (currentStep % 2 === 0 ? 1 + swingAmount : 1 - swingAmount);
      currentStep = (currentStep + 1) % 16;
    }
  };

  const startPattern = async () => {
    if (isPlaying || !await initAudio()) return;
    isPlaying = true; currentStep = 0; nextNoteTime = audioContext.currentTime + .06;
    scheduler(); schedulerTimer = setInterval(scheduler, 25);
    $("#play-pattern")?.classList.add("playing");
    const playIcon = $("#play-pattern span"); if (playIcon) playIcon.textContent = "Ⅱ";
  };

  const stopPattern = () => {
    isPlaying = false; clearInterval(schedulerTimer); currentStep = 0; highlightStep(-1);
    $("#play-pattern")?.classList.remove("playing");
    const playIcon = $("#play-pattern span"); if (playIcon) playIcon.textContent = "▶";
  };

  const togglePattern = () => isPlaying ? stopPattern() : startPattern();

  const renderPiano = () => {
    const piano = $("#piano"); if (!piano) return;
    const base = 12 * (project.octave + 1);
    const whiteOffsets = [0, 2, 4, 5, 7, 9, 11, 12];
    const whiteKeys = ["Z", "X", "C", "V", "B", "N", "M", ","];
    const blackKeys = [
      { offset: 1, left: 8.9, key: "2" }, { offset: 3, left: 21.4, key: "3" }, { offset: 6, left: 46.4, key: "5" }, { offset: 8, left: 58.9, key: "6" }, { offset: 10, left: 71.4, key: "7" }
    ];
    piano.innerHTML = `${whiteOffsets.map((offset, index) => `<button class="piano-key" type="button" data-midi="${base + offset}"><small>${whiteKeys[index]}</small>${["C","D","E","F","G","A","B","C"][index]}${index === 7 ? project.octave + 1 : project.octave}</button>`).join("")}${blackKeys.map((key) => `<button class="piano-key black" style="left:${key.left}%" type="button" data-midi="${base + key.offset}"><small>${key.key}</small></button>`).join("")}`;
  };

  const setInstrument = (instrument) => {
    project.instrument = instrument;
    const info = {
      piano: ["ELECTRIC PIANO", "Warm keys / soft attack"],
      bass: ["ANALOG BASS", "Deep sub / filtered saw"],
      guitar: ["PLUCKED GUITAR", "Physical string model"],
      synth: ["POLY SYNTH", "Wide lead / bright filter"]
    }[instrument];
    const name = $("#instrument-name"); const description = $("#instrument-description");
    if (name) name.textContent = info[0]; if (description) description.textContent = info[1];
    $$('[data-instrument]').forEach((button) => {
      const active = button.dataset.instrument === instrument;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
      if (active) $("#instrument-panel")?.setAttribute("aria-labelledby", button.id);
    });
    saveProject();
  };

  const applyProjectToUI = () => {
    const values = {
      "#pattern-name": project.name, "#bpm-control": project.bpm, "#swing-control": project.swing, "#volume-control": project.master,
      "#drum-volume": project.drumVolume, "#drum-tone": project.drumTone, "#drum-room": project.drumRoom,
      "#instrument-volume": project.instrumentVolume, "#brightness-control": project.brightness, "#release-control": project.release
    };
    Object.entries(values).forEach(([selector, value]) => { const element = $(selector); if (element) element.value = value; });
    const labels = {
      "#bpm-value": project.bpm, "#monitor-bpm": `${project.bpm} BPM`, "#swing-value": `${project.swing}%`, "#volume-value": `${project.master}%`,
      "#drum-volume-value": `${project.drumVolume}%`, "#drum-tone-value": `${project.drumTone}%`, "#drum-room-value": `${project.drumRoom}%`,
      "#instrument-volume-value": `${project.instrumentVolume}%`, "#brightness-value": `${project.brightness}%`, "#release-value": `${project.release}%`, "#octave-value": project.octave
    };
    Object.entries(labels).forEach(([selector, value]) => { const element = $(selector); if (element) element.textContent = value; });
    renderSequencer(); renderPiano(); setInstrument(project.instrument); updateAudioValues();
  };

  const drawVisualizer = () => {
    const canvas = $("#visualizer"); if (!canvas || canvas.dataset.running) return;
    canvas.dataset.running = "true";
    const context = canvas.getContext("2d");
    const draw = () => {
      requestAnimationFrame(draw);
      const width = canvas.width; const height = canvas.height;
      context.clearRect(0, 0, width, height);
      context.lineWidth = 3; context.strokeStyle = "#c7ff35"; context.beginPath();
      if (analyser && audioReady) {
        const data = new Uint8Array(analyser.fftSize); analyser.getByteTimeDomainData(data);
        const slice = width / data.length;
        data.forEach((value, index) => { const x = index * slice; const y = (value / 255) * height; if (index === 0) context.moveTo(x, y); else context.lineTo(x, y); });
      } else {
        for (let x = 0; x <= width; x += 5) { const y = height / 2 + Math.sin(x * .035) * 12 * Math.sin(x * .006); if (x === 0) context.moveTo(x, y); else context.lineTo(x, y); }
      }
      context.stroke();
    };
    draw();
  };

  const toggleRecording = async () => {
    if (recorder?.state === "recording") { recorder.stop(); return; }
    if (!await initAudio()) return;
    if (!window.MediaRecorder) { showToast("Trình duyệt không hỗ trợ ghi âm"); return; }
    recordedChunks = [];
    recorder = new MediaRecorder(mediaDestination.stream, { mimeType: MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/webm" });
    recorder.ondataavailable = (event) => { if (event.data.size) recordedChunks.push(event.data); };
    recorder.onstop = () => {
      clearInterval(recordTimer);
      $$("#record-mix, #record-export").forEach((button) => button.classList.remove("recording"));
      $(".record-time")?.classList.remove("active");
      const blob = new Blob(recordedChunks, { type: recorder.mimeType });
      const url = URL.createObjectURL(blob); const link = document.createElement("a");
      link.href = url; link.download = `${project.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "soundlab-mix"}.webm`; document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000); showToast("Đã xuất bản thu WebM");
    };
    recorder.start(); recordStartedAt = Date.now();
    $$("#record-mix, #record-export").forEach((button) => button.classList.add("recording"));
    $(".record-time")?.classList.add("active");
    recordTimer = setInterval(() => { const seconds = Math.floor((Date.now() - recordStartedAt) / 1000); const display = $("#record-time"); if (display) display.textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`; }, 250);
    if (!isPlaying) startPattern();
    showToast("Đang ghi âm");
  };

  const exportPattern = () => {
    const payload = JSON.stringify({ app: "SoundLab", exportedAt: new Date().toISOString(), project }, null, 2);
    const blob = new Blob([payload], { type: "application/json" }); const url = URL.createObjectURL(blob); const link = document.createElement("a");
    link.href = url; link.download = `${project.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "soundlab-project"}.json`; document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url); showToast("Đã xuất project JSON");
  };

  $("#unlock-audio")?.addEventListener("click", initAudio);
  $("#start-audio")?.addEventListener("click", initAudio);
  $("#play-pattern")?.addEventListener("click", togglePattern);
  $("#stop-pattern")?.addEventListener("click", stopPattern);
  $("#record-mix")?.addEventListener("click", toggleRecording);
  $("#record-export")?.addEventListener("click", toggleRecording);
  $("#export-pattern")?.addEventListener("click", exportPattern);

  $("#sequencer-grid")?.addEventListener("click", (event) => {
    const row = event.target.closest("[data-track]"); if (!row) return;
    const track = row.dataset.track; const stepButton = event.target.closest("[data-step]"); const mute = event.target.closest(".track-mute");
    if (stepButton) { const step = Number(stepButton.dataset.step); project.pattern[track][step] = !project.pattern[track][step]; stepButton.classList.toggle("active", project.pattern[track][step]); if (project.pattern[track][step]) { if (["kick","snare","hat","clap"].includes(track)) playDrum(track); else playNote(track === "bass" ? 36 : 60, undefined, .35, track === "bass" ? "bass" : "piano"); } saveProject(); }
    if (mute) { project.muted = project.muted.includes(track) ? project.muted.filter((item) => item !== track) : [...project.muted, track]; mute.classList.toggle("muted", project.muted.includes(track)); saveProject(); }
  });

  $("#preset-select")?.addEventListener("change", (event) => { project.pattern = clonePattern(presets[event.target.value] || presets.blank); renderSequencer(); saveProject(); });
  $("#clear-pattern")?.addEventListener("click", () => { project.pattern = emptyPattern(); renderSequencer(); saveProject(); showToast("Đã xóa pattern"); });
  $("#random-pattern")?.addEventListener("click", () => {
    const chances = { kick: .22, snare: .12, hat: .45, clap: .08, bass: .2, chord: .08 };
    tracks.forEach((track) => { project.pattern[track.id] = Array.from({ length: 16 }, (_, index) => track.id === "kick" && index === 0 ? true : Math.random() < chances[track.id]); });
    renderSequencer(); saveProject(); showToast("Đã tạo pattern ngẫu nhiên");
  });
  $("#save-pattern")?.addEventListener("click", () => { project.name = $("#pattern-name").value.trim() || "Untitled beat"; saveProject(); showToast("Đã lưu project"); });
  $("#pattern-name")?.addEventListener("change", (event) => { project.name = event.target.value.trim() || "Untitled beat"; saveProject(); });

  const bindRange = (selector, property, output, suffix = "%") => {
    $(selector)?.addEventListener("input", (event) => { project[property] = Number(event.target.value); const label = $(output); if (label) label.textContent = `${project[property]}${suffix}`; if (property === "bpm") { const monitor = $("#monitor-bpm"); if (monitor) monitor.textContent = `${project.bpm} BPM`; } updateAudioValues(); saveProject(); });
  };
  bindRange("#bpm-control", "bpm", "#bpm-value", ""); bindRange("#swing-control", "swing", "#swing-value"); bindRange("#volume-control", "master", "#volume-value");
  bindRange("#drum-volume", "drumVolume", "#drum-volume-value"); bindRange("#drum-tone", "drumTone", "#drum-tone-value"); bindRange("#drum-room", "drumRoom", "#drum-room-value");
  bindRange("#instrument-volume", "instrumentVolume", "#instrument-volume-value"); bindRange("#brightness-control", "brightness", "#brightness-value"); bindRange("#release-control", "release", "#release-value");

  $$("[data-drum]").forEach((pad) => pad.addEventListener("pointerdown", () => playDrum(pad.dataset.drum)));
  $$("[data-instrument]").forEach((button) => {
    button.addEventListener("click", () => setInstrument(button.dataset.instrument));
    button.addEventListener("keydown", (event) => {
      const tabs = $$("[data-instrument]");
      const index = tabs.indexOf(button);
      const next = event.key === "ArrowRight" ? (index + 1) % tabs.length
        : event.key === "ArrowLeft" ? (index - 1 + tabs.length) % tabs.length
          : event.key === "Home" ? 0
            : event.key === "End" ? tabs.length - 1
              : -1;
      if (next < 0) return;
      event.preventDefault();
      tabs[next].focus();
      setInstrument(tabs[next].dataset.instrument);
    });
  });
  $("#octave-down")?.addEventListener("click", () => { project.octave = clamp(project.octave - 1, 2, 6); $("#octave-value").textContent = project.octave; renderPiano(); saveProject(); });
  $("#octave-up")?.addEventListener("click", () => { project.octave = clamp(project.octave + 1, 2, 6); $("#octave-value").textContent = project.octave; renderPiano(); saveProject(); });
  $("#piano")?.addEventListener("pointerdown", (event) => { const key = event.target.closest("[data-midi]"); if (key) playNote(Number(key.dataset.midi)); });

  const drumKeyMap = { KeyQ: "kick", KeyW: "snare", KeyE: "hat", KeyR: "openhat", KeyA: "clap", KeyS: "tom", KeyD: "rim", KeyF: "crash" };
  const noteKeyMap = { KeyZ: 0, KeyX: 2, KeyC: 4, KeyV: 5, KeyB: 7, KeyN: 9, KeyM: 11, Comma: 12, Digit2: 1, Digit3: 3, Digit5: 6, Digit6: 8, Digit7: 10 };
  document.addEventListener("keydown", (event) => {
    if (document.body.dataset.page !== "studio") return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName) || event.repeat) return;
    if (event.code === "Space") { event.preventDefault(); togglePattern(); return; }
    if (event.shiftKey && event.code === "KeyR") { event.preventDefault(); toggleRecording(); return; }
    if (event.code === "ArrowUp") { event.preventDefault(); $("#octave-up")?.click(); return; }
    if (event.code === "ArrowDown") { event.preventDefault(); $("#octave-down")?.click(); return; }
    if (drumKeyMap[event.code]) { heldKeys.add(event.code); playDrum(drumKeyMap[event.code]); return; }
    if (noteKeyMap[event.code] !== undefined) { heldKeys.add(event.code); const base = 12 * (project.octave + 1); playNote(base + noteKeyMap[event.code], undefined, $("#sustain-control")?.checked ? 2.2 : undefined); }
  });
  document.addEventListener("keyup", (event) => heldKeys.delete(event.code));

  const menuToggle = $(".menu-toggle"); const mobileNav = $(".mobile-nav");
  const closeMenu = () => { menuToggle?.classList.remove("open"); menuToggle?.setAttribute("aria-expanded", "false"); mobileNav?.classList.remove("open"); if (mobileNav) mobileNav.inert = true; document.body.classList.remove("locked"); };
  menuToggle?.addEventListener("click", () => { const open = menuToggle.classList.toggle("open"); menuToggle.setAttribute("aria-expanded", String(open)); mobileNav?.classList.toggle("open", open); if (mobileNav) mobileNav.inert = !open; document.body.classList.toggle("locked", open); });
  mobileNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

  $$(".faq-item button").forEach((button) => button.addEventListener("click", () => { const item = button.closest(".faq-item"); const open = item.classList.toggle("open"); button.setAttribute("aria-expanded", String(open)); }));
  $("#contact-form")?.addEventListener("submit", (event) => {
    event.preventDefault(); const form = event.currentTarget; let valid = true;
    $$('label', form).forEach((label) => { label.classList.remove("invalid"); const error = $("small", label); if (error) error.textContent = ""; });
    const setError = (field, message) => { const label = field.closest("label"); label.classList.add("invalid"); $("small", label).textContent = message; valid = false; };
    if (!/^\S+@\S+\.\S+$/.test(form.elements.email.value.trim())) setError(form.elements.email, "Email chưa hợp lệ.");
    if (!form.elements.topic.value) setError(form.elements.topic, "Hãy chọn chủ đề.");
    if (form.elements.message.value.trim().length < 10) setError(form.elements.message, "Nội dung cần ít nhất 10 ký tự.");
    if (!valid) { $("label.invalid input, label.invalid select, label.invalid textarea", form)?.focus(); return; }
    const subject = encodeURIComponent(`[SoundLab] ${form.elements.topic.value}`); const body = encodeURIComponent(`Name: ${form.elements.name.value || "Anonymous"}\nEmail: ${form.elements.email.value}\n\n${form.elements.message.value}`);
    showToast("Đang mở ứng dụng email"); window.location.href = `mailto:hello@soundlab.studio?subject=${subject}&body=${body}`;
  });

  if (document.body.dataset.page === "studio") {
    applyProjectToUI();
    drawVisualizer();
  }
})();
