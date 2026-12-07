// Every tuning number, colour and hotspot rectangle in one place. The scene is a
// fixed 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size. All art is drawn on the canvas: no images.

export const FIELD = { width: 1280, height: 720, floorY: 500 };

export const DIALOGUE_Y = 512;
export const DIALOGUE_HEIGHT = 96;
export const INVENTORY_Y = 616;
export const INVENTORY_HEIGHT = 96;

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const PALETTE = {
  backdrop: '#0d1220',
  wall: '#3a2f28',
  wallDark: '#2c231e',
  floor: '#5a3d28',
  floorDark: '#46301f',
  skyDusk: '#2b3a67',
  skyLow: '#e88a4f',
  sea: '#274b63',
  seaDark: '#1c3648',
  lighthouse: '#e8ddc8',
  lighthouseBand: '#b3452f',
  lampGlow: '#ffd76a',
  lampLit: '#ffe9a3',
  wood: '#7a5230',
  woodDark: '#5d3d22',
  brass: '#d9a441',
  brassDark: '#9c7326',
  chest: '#6b4423',
  paper: '#f2e6c8',
  ink: '#2a2118',
  text: '#f5eedd',
  muted: '#c9b896',
  keeperCoat: '#e0a83c',
  keeperSkin: '#e8b88a',
  keeperHair: '#3a2a1a',
  cat: '#8a6f4d',
  catDark: '#6b5439',
  highlight: '#ffe9a3',
  panel: '#241c15',
  panelEdge: '#d9a441',
  danger: '#e5534b',
};

/** Hotspot rectangles in logical coordinates, each with its label. */
export const HOTSPOTS = {
  window: { x: 72, y: 64, width: 300, height: 236, label: 'Window — the sea and the lighthouse' },
  bookshelf: { x: 948, y: 64, width: 260, height: 236, label: 'Bookshelf — keeper\'s logbooks' },
  drawer: { x: 424, y: 356, width: 196, height: 108, label: 'Desk drawer — something rattles inside' },
  chest: { x: 692, y: 380, width: 232, height: 116, label: 'Sea chest — locked tight' },
  lantern: { x: 1004, y: 348, width: 168, height: 152, label: 'Brass lantern — cold and dark' },
  cat: { x: 216, y: 452, width: 168, height: 52, label: 'Mochi the cat — she knows things' },
  keeper: { x: 560, y: 168, width: 128, height: 332, label: 'Nara the keeper — talk' },
};

export const INVENTORY_SLOTS = [
  { x: 24, y: INVENTORY_Y + 14, width: 68, height: 68 },
  { x: 104, y: INVENTORY_Y + 14, width: 68, height: 68 },
  { x: 184, y: INVENTORY_Y + 14, width: 68, height: 68 },
];

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', hint: 'A heavy brass key, warm from the drawer.' },
  oil: { id: 'oil', name: 'Lamp Oil', hint: 'A small flask of lamp oil. It smells of the sea.' },
  flint: { id: 'flint', name: 'Flint', hint: 'A grey flint stone. One good strike makes a spark.' },
};

export const BEST_KEY = 'lantern-keeper-teluk-senja.best';
