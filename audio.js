let ctx = null;
let musicTimer = null;
let musicNodes = [];
let userAudio = null;
let step = 0;

function audioCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function beep(freq, duration, volume, type = 'square') {
  const ac = audioCtx();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.value = volume;
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start();
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
  osc.stop(ac.currentTime + duration);
}

export function unlockAudio() {
  audioCtx();
}

export function playWorkBeep(volume) {
  beep(880, 0.18, volume * 0.25);
}

export function playRestBeep(volume) {
  beep(440, 0.22, volume * 0.22, 'sine');
}

export function playEndBeep(volume) {
  beep(660, 0.15, volume * 0.25);
  setTimeout(() => beep(880, 0.25, volume * 0.28), 160);
}

export function playTick(volume) {
  beep(1200, 0.05, volume * 0.08, 'sine');
}

function stopGenerated() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  musicNodes.forEach((n) => {
    try { n.stop(); } catch { /* already stopped */ }
  });
  musicNodes = [];
}

function hit(freq, duration, volume, type) {
  const ac = audioCtx();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + duration);
  musicNodes.push(osc);
}

export function startGeneratedMusic(volume) {
  stopGenerated();
  step = 0;
  const bpm = 128;
  const interval = (60 / bpm) * 1000 / 2;
  musicTimer = setInterval(() => {
    const v = volume * 0.18;
    if (step % 2 === 0) hit(90, 0.12, v * 1.4, 'sine');
    if (step % 4 === 2) hit(180, 0.08, v, 'triangle');
    hit(step % 2 === 0 ? 1200 : 1800, 0.03, v * 0.35, 'square');
    if (step % 8 === 0) hit(330, 0.16, v * 0.7, 'sawtooth');
    step += 1;
  }, interval);
}

export function stopGeneratedMusic() {
  stopGenerated();
}

export function startUserTrack(url, volume) {
  stopUserTrack();
  if (!url) return;
  userAudio = new Audio(url);
  userAudio.loop = true;
  userAudio.volume = volume;
  userAudio.play().catch(() => {});
}

export function stopUserTrack() {
  if (userAudio) {
    userAudio.pause();
    userAudio.src = '';
    userAudio = null;
  }
}

export function setUserVolume(volume) {
  if (userAudio) userAudio.volume = volume;
}

export function stopAllMusic() {
  stopGeneratedMusic();
  stopUserTrack();
}
