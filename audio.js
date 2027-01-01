let ctx = null;
let musicTimer = null;
let musicNodes = [];
let userAudio = null;
let step = 0;
let generatedActive = false;
let currentVolume = 0.8;
let currentStyle = 'energy';

const STYLES = {
  energy: { bpm: 128, swing: 0 },
  pulse: { bpm: 118, swing: 0.08 },
  soft: { bpm: 104, swing: 0 },
};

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

function speak(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'fr-FR';
  utter.rate = 1.05;
  utter.pitch = 1;
  window.speechSynthesis.speak(utter);
}

export function unlockAudio() {
  audioCtx();
}

export function playWorkBeep(volume) {
  beep(523, 0.12, volume * 0.22, 'square');
  setTimeout(() => beep(784, 0.18, volume * 0.28, 'square'), 110);
  speak('Go');
}

export function playRestBeep(volume) {
  beep(392, 0.16, volume * 0.24, 'triangle');
  setTimeout(() => beep(247, 0.28, volume * 0.26, 'sine'), 140);
  speak('Stop');
}

export function playEndBeep(volume) {
  beep(660, 0.15, volume * 0.25);
  setTimeout(() => beep(880, 0.25, volume * 0.28), 160);
}

export function playTick(volume) {
  beep(1200, 0.05, volume * 0.08, 'sine');
}

function stopGenerated() {
  generatedActive = false;
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  musicNodes.forEach((n) => {
    try { n.stop(); } catch { /* already stopped */ }
  });
  musicNodes = [];
}

function tone(freq, duration, volume, type, when = 0) {
  const ac = audioCtx();
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const start = ac.currentTime + when;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(Math.max(volume, 0.0001), start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration);
  musicNodes.push(osc);
}

function noiseHit(duration, volume, when = 0) {
  const ac = audioCtx();
  const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * duration), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  const filter = ac.createBiquadFilter();
  const gain = ac.createGain();
  const start = ac.currentTime + when;
  src.buffer = buffer;
  filter.type = 'highpass';
  filter.frequency.value = 1800;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  src.start(start);
  src.stop(start + duration);
  musicNodes.push(src);
}

function playStep() {
  const v = currentVolume * 0.16;
  const style = currentStyle;
  const beat = step % 16;

  if (style === 'soft') {
    if (beat % 8 === 0) tone(70, 0.22, v * 1.3, 'sine');
    if (beat % 8 === 4) tone(180, 0.12, v * 0.7, 'triangle');
    if (beat % 2 === 0) noiseHit(0.04, v * 0.18);
    const melody = [392, 440, 494, 440, 392, 330, 349, 392];
    if (beat % 2 === 0) tone(melody[(step / 2) % melody.length], 0.18, v * 0.45, 'sine');
    if (beat === 0) tone(196, 0.4, v * 0.35, 'triangle');
  } else if (style === 'pulse') {
    if (beat % 4 === 0) tone(62, 0.2, v * 1.5, 'sine');
    if (beat === 4 || beat === 12) tone(140, 0.1, v * 0.9, 'triangle');
    noiseHit(0.03, beat % 2 === 0 ? v * 0.22 : v * 0.12);
    const bass = [82, 82, 98, 82, 73, 73, 98, 110];
    if (beat % 2 === 0) tone(bass[(step / 2) % bass.length], 0.16, v * 0.7, 'sawtooth');
    if (beat === 0 || beat === 8) tone(330, 0.22, v * 0.28, 'triangle');
  } else {
    if (beat % 4 === 0) tone(58, 0.18, v * 1.6, 'sine');
    if (beat === 4 || beat === 12) {
      tone(160, 0.08, v * 0.8, 'triangle');
      noiseHit(0.08, v * 0.35);
    }
    noiseHit(0.025, beat % 2 === 0 ? v * 0.28 : v * 0.14);
    const bass = [98, 98, 123, 98, 110, 98, 87, 98];
    if (beat % 2 === 0) tone(bass[(step / 2) % bass.length], 0.14, v * 0.75, 'square');
    const lead = [392, 494, 587, 494, 440, 392, 349, 392];
    if (beat % 4 === 2) tone(lead[(step / 4) % lead.length], 0.12, v * 0.32, 'triangle');
  }
  step += 1;
}

function startInterval() {
  const style = STYLES[currentStyle] || STYLES.energy;
  const interval = ((60 / style.bpm) * 1000) / 4;
  musicTimer = setInterval(playStep, interval);
}

export function startGeneratedMusic(volume, style = 'energy') {
  stopGenerated();
  currentVolume = volume;
  currentStyle = STYLES[style] ? style : 'energy';
  generatedActive = true;
  step = 0;
  playStep();
  startInterval();
}

export function pauseGeneratedMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

export function resumeGeneratedMusic() {
  if (!generatedActive || musicTimer) return;
  startInterval();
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

export function pauseUserTrack() {
  if (userAudio) userAudio.pause();
}

export function resumeUserTrack() {
  if (userAudio) userAudio.play().catch(() => {});
}

export function stopUserTrack() {
  if (userAudio) {
    userAudio.pause();
    userAudio.src = '';
    userAudio = null;
  }
}

export function setUserVolume(volume) {
  currentVolume = volume;
  if (userAudio) userAudio.volume = volume;
}

export function pauseAllMusic() {
  pauseGeneratedMusic();
  pauseUserTrack();
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}

export function resumeAllMusic() {
  resumeGeneratedMusic();
  resumeUserTrack();
}

export function stopAllMusic() {
  stopGeneratedMusic();
  stopUserTrack();
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}
