// Boot and the one loop: the cursor is tracked every frame, clicks are routed to
// the inventory strip first and then to the cottage, and the renderer paints what
// is there. Sound is WebAudio only — short oscillator tones, no audio files —
// started lazily on the first gesture, so the page never needs a network request.
//
// ?seed=N is accepted for determinism (the scenes are staged, not simulated).
// ?shot=start|play|end (with &seed=N) stages that scene instead of running the
// loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createKeeperWorld, EVENT_PICKUP, EVENT_POUR, EVENT_UNLOCK, EVENT_WIN } from './world.js';
import { inventoryItemAt } from './inventory.js';
import { ACTION_CONFIRM, ACTION_RESTART, createLanternInput } from './input.js';
import { createLanternRenderer, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageLanternShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;
void seed;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createKeeperWorld();
const renderer = createLanternRenderer(canvas);

/** WebAudio tones, made only after a gesture so the browser allows sound. */
let audioContext = null;
function ensureAudio() {
  if (audioContext !== null) return audioContext;
  try {
    const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
    audioContext = AudioContextClass === undefined ? null : new AudioContextClass();
  } catch {
    audioContext = null;
  }
  return audioContext;
}

function playTone(frequency, duration, type, delay, volume) {
  const context = ensureAudio();
  if (context === null) return;
  try {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, context.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + delay + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(context.currentTime + delay);
    oscillator.stop(context.currentTime + delay + duration);
  } catch {
    // Sound is garnish: a failure here must never stop the game.
  }
}

function playEventSound(events) {
  if (events & EVENT_WIN) {
    [523, 659, 784, 1047].forEach((frequency, index) => playTone(frequency, 0.35, 'sine', index * 0.14, 0.16));
  } else if (events & EVENT_UNLOCK) {
    playTone(180, 0.18, 'square', 0, 0.1);
    playTone(520, 0.2, 'sine', 0.12, 0.14);
  } else if (events & EVENT_POUR) {
    playTone(420, 0.3, 'sine', 0, 0.1);
    playTone(300, 0.3, 'sine', 0.12, 0.1);
  } else if (events & EVENT_PICKUP) {
    playTone(660, 0.12, 'sine', 0, 0.14);
    playTone(880, 0.18, 'sine', 0.1, 0.14);
  } else if (events !== 0) {
    playTone(440, 0.08, 'sine', 0, 0.08);
  }
}

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageLanternShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, world.inventoryList(), scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createLanternInput(canvas, renderer.toLogical);
  let screen = SCREEN_TITLE;
  let best = readBest();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    ensureAudio();
    world.startGame();
    screen = SCREEN_PLAY;
    announce('Playing. Find the key, open the chest, oil the lamp, strike the spark.');
  }

  function restartGame() {
    startGame();
  }

  function handleClick(position) {
    ensureAudio();
    if (screen === SCREEN_TITLE) {
      startGame();
      return;
    }
    if (screen === SCREEN_WIN) {
      restartGame();
      return;
    }
    const items = world.inventoryList();
    const itemId = inventoryItemAt(items, position.x, position.y);
    if (itemId !== null) {
      const events = world.clickInventory(itemId);
      playEventSound(events);
      return;
    }
    const events = world.clickAt(position.x, position.y);
    playEventSound(events);
    if (world.state.won) {
      screen = SCREEN_WIN;
      if (world.state.stepsDone > best) {
        best = world.state.stepsDone;
        saveBest(best);
      }
      announce('The light is back! The lighthouse answers across the bay.');
    }
  }

  function frame() {
    requestAnimationFrame(frame);
    const actions = input.takeActions();
    if (actions & ACTION_RESTART && (screen === SCREEN_PLAY || screen === SCREEN_WIN)) restartGame();
    else if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_WIN)) startGame();
    const click = input.takeClick();
    if (click !== null) handleClick(click);
    if (screen === SCREEN_PLAY) {
      const mouse = input.mousePosition();
      const hovered = mouse === null ? null : world.hotspotAt(mouse.x, mouse.y);
      world.state.hoveredHotspot = hovered;
      const items = world.inventoryList();
      const overInventory = mouse !== null && inventoryItemAt(items, mouse.x, mouse.y) !== null;
      canvas.style.cursor = hovered !== null || overInventory ? 'pointer' : 'default';
    } else {
      world.state.hoveredHotspot = null;
      canvas.style.cursor = 'pointer';
    }
    renderer.draw(world.state, screen, world.inventoryList(), best);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) announce('The Lantern Keeper of Teluk Senja. The cottage waits for you.');
  });

  announce('The Lantern Keeper of Teluk Senja. Click or press Space to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
