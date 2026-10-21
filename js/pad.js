/* ==========================================================================
   3D TUNNEL RUSH - PHONE CONTROLLER PAGE (controller.html)
   Version: v4.33.1
   Ported from 3D Labyrinth. Reads the phone's tilt (gyro, or a drag in the
   circle) and streams it to the game on the TV / glasses screen through
   link.js, ~30 times a second. The game turns it into 4-way flight.
   Self-contained tilt reader: the game's ControlsHandler is digital and bound
   to the game page, the phone needs proportional tilt for the on-screen dot.
   ========================================================================== */

import { PadLink } from './link.js';

const $ = id => document.getElementById(id);
const SEND_HZ = 30;
const clamp1 = v => Math.max(-1, Math.min(1, v));

/* ---------- Tilt: gyro (calibrated to the current hold) or drag in the circle ---------- */
const tilt = { x: 0, y: 0 };
const gyro = { on: false, live: false, base: null, samples: [], x: 0, y: 0, sensitivity: 20 }; // degrees of phone tilt for full steer
let drag = null; // { id, x0, y0, x, y }

function screenAngle() {
  if (screen.orientation && typeof screen.orientation.angle === 'number') return screen.orientation.angle;
  return typeof window.orientation === 'number' ? window.orientation : 0;
}

// Same axis mapping as the game's own gyro steering (controls.js), but proportional
function onOrientation(e) {
  if (e.beta === null || e.gamma === null) return;
  gyro.live = true;
  const beta = e.beta, gamma = e.gamma, a = screenAngle();
  let roll, pitch;
  if (a === 90) { roll = beta; pitch = -gamma; }
  else if (a === -90 || a === 270) { roll = -beta; pitch = gamma; }
  else if (a === 180) { roll = -gamma; pitch = -beta; }
  else { roll = gamma; pitch = beta; }
  if (!gyro.base) {
    gyro.samples.push({ roll, pitch });
    if (gyro.samples.length >= 6) {
      const n = gyro.samples.length;
      gyro.base = { roll: gyro.samples.reduce((s, v) => s + v.roll, 0) / n, pitch: gyro.samples.reduce((s, v) => s + v.pitch, 0) / n };
    }
    return;
  }
  const dr = roll - gyro.base.roll;
  let dp = pitch - gyro.base.pitch;
  if (dp > 180) dp -= 360; else if (dp < -180) dp += 360;
  const dead = 1.2; // degrees: hand tremor shouldn't steer
  const shape = v => (Math.abs(v) < dead ? 0 : (v - Math.sign(v) * dead) / gyro.sensitivity);
  // Tilting the top edge away (pitch decreases) = fly up, as in the game's gyro mode
  const tx = clamp1(shape(dr)), ty = clamp1(-shape(dp));
  gyro.x += (tx - gyro.x) * 0.5;
  gyro.y += (ty - gyro.y) * 0.5;
}

/** Must run inside a tap (iOS motion permission). */
async function enableGyro() {
  if (!('DeviceOrientationEvent' in window)) return false;
  if (gyro.on) return true;
  if (typeof DeviceOrientationEvent.requestPermission === 'function') {
    try { if (await DeviceOrientationEvent.requestPermission() !== 'granted') return false; } catch (_) { return false; }
  }
  window.addEventListener('deviceorientation', onOrientation, true);
  gyro.on = true;
  calibrate();
  return true;
}

function calibrate() { gyro.base = null; gyro.samples = []; }

function bindDrag(zone) {
  const r = () => zone.getBoundingClientRect().width * 0.42; // finger travel for full steer
  zone.addEventListener('pointerdown', e => {
    if (drag) return;
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY };
    try { zone.setPointerCapture(e.pointerId); } catch (_) { /* pointer already gone */ }
    e.preventDefault();
  });
  zone.addEventListener('pointermove', e => { if (drag && e.pointerId === drag.id) { drag.x = e.clientX; drag.y = e.clientY; e.preventDefault(); } });
  const end = e => { if (drag && e.pointerId === drag.id) drag = null; };
  zone.addEventListener('pointerup', end);
  zone.addEventListener('pointercancel', end);
  return r;
}

const dragRadius = bindDrag($('tiltZone'));

function readTilt() {
  let x = 0, y = 0;
  if (drag) { x = (drag.x - drag.x0) / dragRadius(); y = -(drag.y - drag.y0) / dragRadius(); }
  else if (gyro.on && gyro.live && gyro.base) { x = gyro.x; y = gyro.y; }
  const len = Math.hypot(x, y);
  if (len > 1) { x /= len; y /= len; }
  tilt.x = x; tilt.y = y;
  return tilt;
}

/* ---------- Wake lock: the phone screen must stay on while steering ---------- */
let wakeLock = null;
async function requestWakeLock() {
  if (!('wakeLock' in navigator) || wakeLock) return;
  try { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } catch (_) { /* not allowed now */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && connected) requestWakeLock(); });

/* ---------- Link ---------- */
let connected = false, lastSend = 0;

const link = new PadLink({
  onMessage: m => { if (m && m.t === 'state') showState(m); },
  onStatus: s => {
    if (s === 'answered') setStatus('✅ Found the game · connecting directly over Wi-Fi…');
    if (s === 'connected') { connected = true; showPad(true); setStatus(''); }
    if (s === 'lost' || s === 'failed') { connected = false; showPad(false); setStatus('⚠ Lost the connection. Enter the code again.'); }
  }
});

function setStatus(text) { $('padStatus').textContent = text; }

function showPad(on) {
  $('pairCard').classList.toggle('hidden', on);
  $('padCard').classList.toggle('hidden', !on);
}

function press(b) {
  if (!connected) return;
  link.send({ t: 'btn', b });
  if (navigator.vibrate) { try { navigator.vibrate(15); } catch (_) { /* unsupported */ } }
}

function showState(m) {
  const names = { MENU: 'Menu', WARMUP: 'Get ready', PLAYING: 'Flying', PAUSED: 'Paused', GAMEOVER: 'Game over' };
  const parts = [names[m.s] || m.s];
  if (m.s !== 'MENU') parts.unshift(`Level ${m.lv}`);
  parts.push(`Score ${m.score}`);
  if (m.s !== 'MENU') parts.push(`❤ ${m.lives}`);
  $('tvStatus').textContent = parts.join(' · ');
  $('panelHint').textContent = { MENU: 'Press OK to launch.', PAUSED: 'Press OK to resume.', GAMEOVER: 'Press OK to play again.' }[m.s] || '';
}

async function connect() {
  const code = $('codeInput').value.trim();
  if (!/^\d{6}$/.test(code)) { setStatus('Enter the 6-digit code shown on the screen.'); return; }
  $('connectBtn').disabled = true;
  setStatus('⏳ Connecting…');
  // Inside the tap: motion permission (iOS), keep the screen on, and stop the screen rotating while tilting
  const gyroOk = await enableGyro();
  $('gyroHint').textContent = gyroOk ? 'Tilt the phone to steer the ship (or drag in the circle)' : 'No motion sensor: drag in the circle to steer';
  requestWakeLock();
  // Best effort and never awaited: some browsers never settle the full-screen promise, and the
  // connection must not wait on it (the phone's own rotation lock also works)
  const fs = document.fullscreenEnabled && !document.fullscreenElement ? document.documentElement.requestFullscreen({ navigationUI: 'hide' }) : Promise.resolve();
  fs.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('portrait')).catch(() => {});
  try {
    await link.connect(code);
    calibrate(); // hold the phone comfortably: that is "level flight"
  } catch (err) {
    setStatus(`⚠ ${err.message}`);
    link.stop();
  } finally {
    $('connectBtn').disabled = false;
  }
}

function loop(t) {
  const v = readTilt();
  $('tiltDot').style.transform = `translate(calc(-50% + ${v.x * 42}%), calc(-50% + ${-v.y * 42}%))`;
  if (connected && t - lastSend > 1000 / SEND_HZ) {
    lastSend = t;
    link.send({ t: 'tilt', x: +v.x.toFixed(3), y: +v.y.toFixed(3) });
  }
  requestAnimationFrame(loop);
}

$('connectBtn').addEventListener('click', connect);
$('codeInput').addEventListener('keydown', e => { if (e.key === 'Enter') connect(); });
$('bOk').addEventListener('click', () => press('confirm'));
$('bPause').addEventListener('click', () => press('pause'));
$('bView').addEventListener('click', () => press('view'));
$('bLevel').addEventListener('click', () => { calibrate(); $('gyroHint').textContent = 'Levelled: this hold is now level flight'; });
$('disconnectBtn').addEventListener('click', () => { link.stop(); connected = false; showPad(false); setStatus('Disconnected.'); });
// A code in the address (controller.html#123456) is pre-filled; connecting still needs a tap (sensor permission)
if (/^#\d{6}$/.test(location.hash)) $('codeInput').value = location.hash.slice(1);
requestAnimationFrame(loop);
