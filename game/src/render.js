// Drawing only: the keeper's cottage and everything in it, painted on the canvas.
// The 1280x720 playfield is scaled to fit the window and centred. No image files:
// every wall, wave, book spine and whisker is drawn here.
import { DIALOGUE_HEIGHT, DIALOGUE_Y, FIELD, FONT, HOTSPOTS, INVENTORY_HEIGHT, INVENTORY_SLOTS, INVENTORY_Y, PALETTE, UI_FONT } from './config.js';
import { wrapDialogueLine } from './dialogue.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

const HOVER_LABEL_Y = 24;

export function createLanternRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  /** Convert a client (CSS pixel) point to logical playfield coordinates. */
  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    const px = (clientX - rect.left) * ratio;
    const py = (clientY - rect.top) * ratio;
    return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, font) {
    const key = `${size}:${font}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function roundRect(x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.arcTo(x + width, y, x + width, y + height, radius);
    context.arcTo(x + width, y + height, x, y + height, radius);
    context.arcTo(x, y + height, x, y, radius);
    context.arcTo(x, y, x + width, y, radius);
    context.closePath();
  }

  function drawSkyAndSea(state) {
    const sky = context.createLinearGradient(0, 64, 0, 300);
    sky.addColorStop(0, PALETTE.skyDusk);
    sky.addColorStop(0.7, '#7a5a7a');
    sky.addColorStop(1, PALETTE.skyLow);
    context.fillStyle = sky;
    context.fillRect(84, 76, 276, 140);
    context.fillStyle = '#f7e8c8';
    context.beginPath();
    context.arc(300, 120, 22, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.sea;
    context.fillRect(84, 216, 276, 72);
    context.strokeStyle = PALETTE.seaDark;
    context.lineWidth = 2;
    for (let row = 0; row < 3; row += 1) {
      context.beginPath();
      for (let x = 84; x <= 360; x += 12) {
        const y = 232 + row * 18 + Math.sin((x + row * 40) / 26) * 4;
        if (x === 84) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
    }
    // The lighthouse on its headland, dark while the lamp is out.
    context.fillStyle = '#241d18';
    context.beginPath();
    context.moveTo(150, 216);
    context.lineTo(200, 178);
    context.lineTo(250, 216);
    context.closePath();
    context.fill();
    context.fillStyle = state.lampLit ? PALETTE.lampLit : PALETTE.lighthouse;
    context.fillRect(196, 128, 16, 52);
    context.fillStyle = PALETTE.lighthouseBand;
    context.fillRect(196, 146, 16, 10);
    context.fillStyle = state.lampLit ? PALETTE.lampGlow : '#4a3a28';
    context.fillRect(192, 116, 24, 12);
    if (state.lampLit) {
      context.fillStyle = 'rgba(255, 215, 106, 0.35)';
      context.beginPath();
      context.moveTo(216, 122);
      context.lineTo(360, 84);
      context.lineTo(360, 140);
      context.closePath();
      context.fill();
    }
  }

  function drawWindow(state) {
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(72, 64, 300, 236);
    drawSkyAndSea(state);
    context.strokeStyle = PALETTE.wood;
    context.lineWidth = 10;
    context.strokeRect(77, 69, 290, 226);
    context.beginPath();
    context.moveTo(222, 74);
    context.lineTo(222, 290);
    context.moveTo(77, 182);
    context.lineTo(367, 182);
    context.stroke();
    context.fillStyle = 'rgba(255, 233, 163, 0.12)';
    context.fillRect(84, 76, 276, 212);
  }

  function drawBookshelf() {
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(948, 64, 260, 236);
    const spineColors = ['#b3452f', '#2f6b4f', '#d9a441', '#4f5a8a', '#8a4f7a', '#c8b06a', '#3f7a8a', '#a34f2f'];
    for (let shelf = 0; shelf < 3; shelf += 1) {
      const y = 84 + shelf * 72;
      let x = 962;
      let colorIndex = shelf * 3;
      while (x < 1188) {
        const width = 14 + ((colorIndex * 7) % 12);
        context.fillStyle = spineColors[colorIndex % spineColors.length];
        context.fillRect(x, y, width, 52);
        x += width + 3;
        colorIndex += 1;
      }
      context.fillStyle = PALETTE.wood;
      context.fillRect(956, y + 52, 244, 8);
    }
  }

  function drawDesk(state) {
    context.fillStyle = PALETTE.wood;
    context.fillRect(400, 340, 244, 18);
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(412, 358, 24, 142);
    context.fillRect(608, 358, 24, 142);
    const drawer = HOTSPOTS.drawer;
    context.fillStyle = state.drawerOpen ? '#1d150f' : PALETTE.chest;
    context.fillRect(drawer.x, drawer.y, drawer.width, drawer.height);
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 3;
    context.strokeRect(drawer.x, drawer.y, drawer.width, drawer.height);
    if (!state.drawerOpen) {
      context.fillStyle = PALETTE.brass;
      context.beginPath();
      context.arc(drawer.x + drawer.width / 2, drawer.y + drawer.height / 2, 10, 0, Math.PI * 2);
      context.fill();
    }
    // A candle, a logbook and a mug on the desk top.
    context.fillStyle = PALETTE.paper;
    context.fillRect(430, 316, 46, 24);
    context.fillStyle = PALETTE.lampGlow;
    context.fillRect(412, 306, 8, 34);
    context.fillStyle = '#e5534b';
    context.beginPath();
    context.arc(416, 300, 6, 0, Math.PI * 2);
    context.fill();
  }

  function drawChest(state) {
    const chest = HOTSPOTS.chest;
    context.fillStyle = PALETTE.chest;
    if (state.chestOpen) {
      // Lid standing open behind the chest, so the dark inside shows.
      context.fillStyle = PALETTE.woodDark;
      context.fillRect(chest.x + 8, chest.y - 40, chest.width - 16, 36);
      context.strokeStyle = PALETTE.brassDark;
      context.lineWidth = 3;
      context.strokeRect(chest.x + 8, chest.y - 40, chest.width - 16, 36);
      context.fillStyle = '#1d150f';
      context.fillRect(chest.x + 12, chest.y + 30, chest.width - 24, 40);
    } else {
      roundRect(chest.x, chest.y, chest.width, 74, 18);
      context.fill();
      context.fillStyle = PALETTE.woodDark;
      context.fillRect(chest.x, chest.y + 60, chest.width, 14);
    }
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(chest.x, chest.y + 74, chest.width, 42);
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 4;
    context.strokeRect(chest.x + 4, chest.y + 4, chest.width - 8, chest.height - 8);
    if (!state.chestOpen) {
      context.fillStyle = PALETTE.brass;
      context.fillRect(chest.x + chest.width / 2 - 14, chest.y + 52, 28, 26);
      context.beginPath();
      context.arc(chest.x + chest.width / 2, chest.y + 62, 6, 0, Math.PI * 2);
      context.fillStyle = '#241c15';
      context.fill();
    }
  }

  function drawLanternTable(state) {
    context.fillStyle = PALETTE.wood;
    context.fillRect(988, 496, 200, 12);
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(1000, 508, 16, 8);
    context.fillRect(1160, 508, 16, 8);
    const lamp = HOTSPOTS.lantern;
    const cx = lamp.x + lamp.width / 2;
    if (state.lampLit) {
      const glow = context.createRadialGradient(cx, 420, 8, cx, 420, 150);
      glow.addColorStop(0, 'rgba(255, 215, 106, 0.55)');
      glow.addColorStop(1, 'rgba(255, 215, 106, 0)');
      context.fillStyle = glow;
      context.fillRect(cx - 150, 270, 300, 300);
    }
    context.fillStyle = PALETTE.brassDark;
    context.fillRect(cx - 34, 356, 68, 12);
    context.fillStyle = state.lampLit ? PALETTE.lampLit : '#c8bfa8';
    context.fillRect(cx - 28, 368, 56, 84);
    context.strokeStyle = PALETTE.brass;
    context.lineWidth = 5;
    context.strokeRect(cx - 28, 368, 56, 84);
    context.beginPath();
    context.moveTo(cx - 28, 368);
    context.lineTo(cx + 28, 452);
    context.moveTo(cx + 28, 368);
    context.lineTo(cx - 28, 452);
    context.stroke();
    if (state.lampLit) {
      context.fillStyle = '#ff9d2e';
      context.beginPath();
      context.moveTo(cx, 392);
      context.quadraticCurveTo(cx + 12, 420, cx, 442);
      context.quadraticCurveTo(cx - 12, 420, cx, 392);
      context.fill();
    } else if (state.oilPoured) {
      context.fillStyle = '#7a5a20';
      context.fillRect(cx - 22, 436, 44, 10);
    }
    context.fillStyle = PALETTE.brass;
    context.beginPath();
    context.arc(cx, 352, 8, Math.PI, 0);
    context.fill();
    context.fillRect(cx - 34, 452, 68, 10);
  }

  function drawKeeper() {
    const x = 560;
    // Boots and legs.
    context.fillStyle = '#2c231e';
    context.fillRect(x + 28, 440, 18, 56);
    context.fillRect(x + 82, 440, 18, 56);
    context.fillRect(x + 20, 486, 30, 12);
    context.fillRect(x + 78, 486, 30, 12);
    // Yellow oilskin coat.
    context.fillStyle = PALETTE.keeperCoat;
    context.beginPath();
    context.moveTo(x + 18, 300);
    context.lineTo(x + 110, 300);
    context.lineTo(x + 96, 452);
    context.lineTo(x + 32, 452);
    context.closePath();
    context.fill();
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(x + 64, 306);
    context.lineTo(x + 64, 448);
    context.stroke();
    // Arms: one resting, one pointing at the dark lamp.
    context.fillStyle = PALETTE.keeperCoat;
    context.fillRect(x + 6, 310, 16, 90);
    context.save();
    context.translate(x + 118, 320);
    context.rotate(-0.45);
    context.fillRect(0, 0, 16, 58);
    context.restore();
    // Head, hair and wide-brimmed hat.
    context.fillStyle = PALETTE.keeperSkin;
    context.beginPath();
    context.arc(x + 64, 250, 26, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.keeperHair;
    context.beginPath();
    context.arc(x + 64, 244, 26, Math.PI, 0);
    context.fill();
    context.fillStyle = '#6b4a1f';
    context.beginPath();
    context.ellipse(x + 64, 226, 52, 10, 0, 0, Math.PI * 2);
    context.fill();
    context.fillRect(x + 40, 196, 48, 32);
    // Eyes looking up at the lamp.
    context.fillStyle = '#241c15';
    context.beginPath();
    context.arc(x + 54, 250, 3, 0, Math.PI * 2);
    context.arc(x + 74, 250, 3, 0, Math.PI * 2);
    context.fill();
  }

  function drawCat(state) {
    const cat = HOTSPOTS.cat;
    context.fillStyle = '#a34f2f';
    context.beginPath();
    context.ellipse(300, 486, 120, 22, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#c8b06a';
    context.lineWidth = 2;
    context.beginPath();
    context.ellipse(300, 486, 96, 14, 0, 0, Math.PI * 2);
    context.stroke();
    // Sleeping cat, curled up; her tail flicks when she has something to say.
    context.fillStyle = PALETTE.cat;
    context.beginPath();
    context.ellipse(cat.x + 84, cat.y + 30, 62, 20, 0, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(cat.x + 26, cat.y + 22, 20, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(cat.x + 12, cat.y + 8);
    context.lineTo(cat.x + 18, cat.y - 8);
    context.lineTo(cat.x + 26, cat.y + 6);
    context.closePath();
    context.moveTo(cat.x + 28, cat.y + 6);
    context.lineTo(cat.x + 36, cat.y - 8);
    context.lineTo(cat.x + 42, cat.y + 8);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.catDark;
    context.beginPath();
    context.ellipse(cat.x + 140, cat.y + 34, 26, 8, 0.5, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#241c15';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(cat.x + 18, cat.y + 22);
    context.lineTo(cat.x + 26, cat.y + 22);
    context.moveTo(cat.x + 14, cat.y + 28);
    context.lineTo(cat.x + 30, cat.y + 28);
    context.stroke();
    if (state.catMet && !state.won) {
      context.fillStyle = PALETTE.highlight;
      text('!', cat.x + 26, cat.y - 12, 26, PALETTE.highlight, 'center', UI_FONT);
    }
  }

  function drawRoom(state) {
    context.fillStyle = PALETTE.wall;
    context.fillRect(0, 0, FIELD.width, FIELD.floorY);
    context.fillStyle = PALETTE.wallDark;
    context.fillRect(0, 300, FIELD.width, 8);
    context.fillStyle = PALETTE.floor;
    context.fillRect(0, FIELD.floorY, FIELD.width, 220);
    context.fillStyle = PALETTE.floorDark;
    for (let y = 520; y < 720; y += 34) context.fillRect(0, y, FIELD.width, 3);
    drawWindow(state);
    drawBookshelf();
    drawDesk(state);
    drawChest(state);
    drawLanternTable(state);
    drawKeeper();
    drawCat(state);
    // A framed chart of the bay above the desk.
    context.fillStyle = PALETTE.woodDark;
    context.fillRect(700, 96, 180, 110);
    context.fillStyle = PALETTE.paper;
    context.fillRect(708, 104, 164, 94);
    context.strokeStyle = PALETTE.sea;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(716, 180);
    context.quadraticCurveTo(770, 140, 860, 160);
    context.stroke();
    context.fillStyle = PALETTE.danger;
    text('X', 856, 156, 20, PALETTE.danger, 'center', UI_FONT);
    text('TELUK SENJA', 790, 190, 13, PALETTE.ink, 'center', UI_FONT);
  }

  function drawHotspotHover(state) {
    const name = state.hoveredHotspot;
    if (name === null || state.screen !== 'play') return;
    const box = HOTSPOTS[name];
    if (box === undefined) return;
    context.save();
    context.strokeStyle = PALETTE.highlight;
    context.lineWidth = 3;
    context.setLineDash([10, 6]);
    context.strokeRect(box.x - 4, box.y - 4, box.width + 8, box.height + 8);
    context.restore();
    const label = box.label;
    context.font = `15px ${UI_FONT}`;
    const labelWidth = context.measureText(label).width + 24;
    const labelX = Math.min(Math.max(box.x + box.width / 2 - labelWidth / 2, 8), FIELD.width - labelWidth - 8);
    context.fillStyle = 'rgba(36, 28, 21, 0.92)';
    roundRect(labelX, HOVER_LABEL_Y, labelWidth, 30, 8);
    context.fill();
    text(label, labelX + labelWidth / 2, HOVER_LABEL_Y + 21, 15, PALETTE.text, 'center', UI_FONT);
  }

  function drawDialogue(state) {
    context.fillStyle = PALETTE.panel;
    context.fillRect(0, DIALOGUE_Y, FIELD.width, DIALOGUE_HEIGHT);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, DIALOGUE_Y, FIELD.width, 3);
    const lines = wrapDialogueLine(state.dialogue.text, 96);
    text(state.dialogue.speaker.toUpperCase(), 28, DIALOGUE_Y + 30, 16, PALETTE.brass, 'left', UI_FONT);
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], 28, DIALOGUE_Y + 58 + index * 24, 21, PALETTE.text, 'left', FONT);
    }
    text(`Puzzle ${state.stepsDone} / 4`, FIELD.width - 28, DIALOGUE_Y + 30, 16, PALETTE.muted, 'right', UI_FONT);
  }

  function drawInventoryItem(item, x, y) {
    if (item.id === 'key') {
      context.strokeStyle = PALETTE.brass;
      context.lineWidth = 6;
      context.beginPath();
      context.arc(x + 20, y + 22, 12, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.moveTo(x + 30, y + 30);
      context.lineTo(x + 52, y + 52);
      context.stroke();
      context.beginPath();
      context.moveTo(x + 44, y + 44);
      context.lineTo(x + 52, y + 38);
      context.moveTo(x + 50, y + 50);
      context.lineTo(x + 56, y + 44);
      context.stroke();
    } else if (item.id === 'oil') {
      context.fillStyle = '#3f7a8a';
      roundRect(x + 20, y + 18, 28, 38, 8);
      context.fill();
      context.fillStyle = PALETTE.brass;
      context.fillRect(x + 28, y + 8, 12, 12);
      context.fillStyle = 'rgba(245, 238, 221, 0.7)';
      context.fillRect(x + 26, y + 30, 16, 4);
    } else if (item.id === 'flint') {
      context.fillStyle = '#8a8f96';
      context.beginPath();
      context.moveTo(x + 16, y + 48);
      context.lineTo(x + 28, y + 18);
      context.lineTo(x + 50, y + 26);
      context.lineTo(x + 54, y + 50);
      context.closePath();
      context.fill();
      context.fillStyle = '#ffd76a';
      text('*', x + 52, y + 22, 22, '#ffd76a', 'center', UI_FONT);
    }
  }

  function drawInventory(state, items) {
    context.fillStyle = '#1d150f';
    context.fillRect(0, INVENTORY_Y, FIELD.width, INVENTORY_HEIGHT);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, INVENTORY_Y, FIELD.width, 3);
    text('SATCHEL', 280, INVENTORY_Y + 52, 15, PALETTE.muted, 'left', UI_FONT);
    for (let index = 0; index < INVENTORY_SLOTS.length; index += 1) {
      const slot = INVENTORY_SLOTS[index];
      const item = items[index];
      context.fillStyle = '#2c231e';
      roundRect(slot.x, slot.y, slot.width, slot.height, 8);
      context.fill();
      context.strokeStyle = item !== undefined && state.selectedItem === item.id ? PALETTE.highlight : PALETTE.brassDark;
      context.lineWidth = item !== undefined && state.selectedItem === item.id ? 4 : 2;
      roundRect(slot.x, slot.y, slot.width, slot.height, 8);
      context.stroke();
      if (item !== undefined) drawInventoryItem(item, slot.x, slot.y);
    }
    const hint = state.selectedItem !== null
      ? 'Selected — click a hotspot to use it, or click it again to put it away.'
      : 'Click an object to pick it up, then click where it belongs.';
    text(hint, 380, INVENTORY_Y + 52, 16, PALETTE.muted, 'left', UI_FONT);
    text('Nara the keeper  ·  Teluk Senja', FIELD.width - 24, INVENTORY_Y + 52, 15, PALETTE.muted, 'right', UI_FONT);
  }

  function drawTitlePanel(best) {
    context.fillStyle = 'rgba(13, 18, 32, 0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    roundRect(290, 150, 700, 330, 16);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    roundRect(290, 150, 700, 330, 16);
    context.stroke();
    text('THE LANTERN KEEPER', 640, 232, 46, PALETTE.lampGlow, 'center', FONT);
    text('of Teluk Senja', 640, 276, 28, PALETTE.text, 'center', FONT);
    text('The lighthouse lamp is dark, the storm is coming,', 640, 330, 20, PALETTE.muted, 'center', FONT);
    text('and only the keeper\'s cottage holds what the light needs.', 640, 358, 20, PALETTE.muted, 'center', FONT);
    text('Click or press Space to begin', 640, 414, 22, PALETTE.brass, 'center', UI_FONT);
    text('Point and click: find the key, open the chest, oil the lamp, strike the spark.', 640, 448, 16, PALETTE.muted, 'center', UI_FONT);
    if (best > 0) text(`Best: ${best} puzzle step${best === 1 ? '' : 's'} in one visit`, 640, 478, 15, PALETTE.muted, 'center', UI_FONT);
  }

  function drawWinPanel(state) {
    context.fillStyle = 'rgba(13, 18, 32, 0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    roundRect(290, 150, 700, 330, 16);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    roundRect(290, 150, 700, 330, 16);
    context.stroke();
    text('THE LIGHT IS BACK!', 640, 232, 44, PALETTE.lampGlow, 'center', FONT);
    text('The lantern burns gold, and across the bay', 640, 300, 20, PALETTE.text, 'center', FONT);
    text('the lighthouse answers with its beam.', 640, 328, 20, PALETTE.text, 'center', FONT);
    text('Key, chest, oil, spark — all four steps done.', 640, 372, 20, PALETTE.muted, 'center', FONT);
    text('Click or press R to play again', 640, 428, 22, PALETTE.brass, 'center', UI_FONT);
  }

  /** Paint one frame: the room, then the dialogue and inventory, then any panel. */
  function draw(state, screen, items, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawRoom(state);
    drawHotspotHover(state);
    drawDialogue(state);
    drawInventory(state, items);
    if (screen === SCREEN_TITLE) drawTitlePanel(best);
    else if (screen === SCREEN_WIN) drawWinPanel(state);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toLogical };
}
