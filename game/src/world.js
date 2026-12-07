// The game's rules and state, with no drawing and no browser in it: the keeper's
// cottage, the puzzle chain, the inventory, and what Nara and Mochi remember.
// A click on a hotspot is answered here; the caller only paints the result.
//
// The puzzle chain, in story order:
//   1. open the desk drawer -> take the Brass Key
//   2. unlock the sea chest with the key -> take the Lamp Oil and the Flint
//   3. pour the oil into the brass lantern
//   4. strike the flint on the lantern -> the lamp lights -> the lighthouse beam
//      answers from across the bay, and the game is won.
import { HOTSPOTS, ITEMS } from './config.js';

export const EVENT_PICKUP = 1;
export const EVENT_UNLOCK = 2;
export const EVENT_POUR = 4;
export const EVENT_WIN = 8;
export const EVENT_TALK = 16;

export function createKeeperWorld() {
  const state = {
    screen: 'title',
    hasKey: false,
    drawerOpen: false,
    chestOpen: false,
    hasOil: false,
    hasFlint: false,
    oilPoured: false,
    lampLit: false,
    won: false,
    stepsDone: 0,
    selectedItem: null,
    hoveredHotspot: null,
    dialogue: {
      speaker: 'Nara',
      text: 'The lamp went dark an hour ago, and the storm is coming in from the bay.',
    },
    catMet: false,
    keeperAsked: 0,
    windowLooked: 0,
    bookRead: false,
  };

  function reset() {
    state.screen = 'title';
    state.hasKey = false;
    state.drawerOpen = false;
    state.chestOpen = false;
    state.hasOil = false;
    state.hasFlint = false;
    state.oilPoured = false;
    state.lampLit = false;
    state.won = false;
    state.stepsDone = 0;
    state.selectedItem = null;
    state.hoveredHotspot = null;
    state.dialogue = {
      speaker: 'Nara',
      text: 'The lamp went dark an hour ago, and the storm is coming in from the bay.',
    };
    state.catMet = false;
    state.keeperAsked = 0;
    state.windowLooked = 0;
    state.bookRead = false;
  }

  function say(speaker, text) {
    state.dialogue = { speaker, text };
    return EVENT_TALK;
  }

  function inventoryList() {
    const list = [];
    if (state.hasKey) list.push(ITEMS.key);
    if (state.hasOil) list.push(ITEMS.oil);
    if (state.hasFlint) list.push(ITEMS.flint);
    return list;
  }

  function hotspotAt(x, y) {
    for (const name of Object.keys(HOTSPOTS)) {
      const box = HOTSPOTS[name];
      if (x >= box.x && x < box.x + box.width && y >= box.y && y < box.y + box.height) return name;
    }
    return null;
  }

  function talkToKeeper() {
    state.keeperAsked += 1;
    if (state.won) return say('Nara', 'Look at that beam! Teluk Senja is safe tonight. Thank you.');
    if (state.oilPoured) return say('Nara', 'The lantern is full of oil. Now it only needs a spark — strike the flint.');
    if (state.chestOpen) return say('Nara', 'Oil and flint, both from the old chest. Pour the oil into the lantern first.');
    if (state.hasKey) return say('Nara', 'That key opens the sea chest by the door. Whatever the old keeper left is in there.');
    if (state.keeperAsked === 1) return say('Nara', 'The lighthouse lamp is dark. Find the key — I heard it rattle in the desk drawer.');
    return say('Nara', 'The drawer, Nara. The drawer. Even Mochi knows. Ask the cat if you doubt me.');
  }

  function talkToCat() {
    const remembered = state.catMet;
    state.catMet = true;
    if (state.won) return say('Mochi', 'Purrrr. The light is back, and the mice are scared of it too.');
    if (state.oilPoured) return say('Mochi', 'Mrrp! Spark, spark! The flint in your pocket remembers the fire.');
    if (state.chestOpen) return say('Mochi', 'Mrrp. Oil for the lamp, flint for the spark. Even a cat can see the order.');
    if (state.hasKey) return say('Mochi', remembered ? 'Mrrp! The chest, the chest. The key fits the chest.' : 'Mrrp! You found the key. Now the sea chest, human.');
    return say('Mochi', remembered ? 'Mrrp. The drawer rattles. The drawer!' : 'Mrrp! Something rattles in the desk drawer. Cats hear everything.');
  }

  function lookOutWindow() {
    state.windowLooked += 1;
    if (state.won) return say('Nara', 'There — the beam sweeps the bay again. The fishing boats will find their way home.');
    if (state.windowLooked === 1) return say('Nara', 'The lighthouse stands dark across the bay. No ship can find the harbour without it.');
    return say('Nara', 'The clouds are piling up over the water. We have perhaps an hour before the storm.');
  }

  function readBookshelf() {
    if (state.bookRead) return say('Nara', 'The logbook again: "Oil first, then the spark. Never the spark first."');
    state.bookRead = true;
    return say('Nara', 'The old keeper\'s logbook: "Oil first, then the spark. The lamp drinks before it burns."');
  }

  function openDrawer() {
    if (state.drawerOpen) return say('Nara', 'The drawer is empty now, except for dust and one bent spoon.');
    state.drawerOpen = true;
    state.hasKey = true;
    state.stepsDone += 1;
    return say('Nara', 'A brass key! Heavy, warm, and — yes — it smells faintly of lamp oil.') | EVENT_PICKUP;
  }

  function openChest() {
    if (state.chestOpen) return say('Nara', 'The chest stands open. Its lining still smells of cedar and salt.');
    if (!state.hasKey) return say('Nara', 'Locked tight. The sea chest needs its brass key — the old keeper never left it open.');
    state.chestOpen = true;
    state.hasOil = true;
    state.hasFlint = true;
    state.stepsDone += 1;
    return say('Nara', 'It opens! A flask of lamp oil — and a flint stone tucked beside it. The old keeper thought of everything.') | EVENT_UNLOCK | EVENT_PICKUP;
  }

  function useLantern() {
    if (state.won) return say('Nara', 'The lantern burns steady and gold. Teluk Senja is lit again.');
    if (!state.oilPoured) {
      if (!state.hasOil) return say('Nara', 'The lantern is empty and cold. It needs lamp oil first — check the sea chest.');
      state.oilPoured = true;
      state.hasOil = false;
      state.selectedItem = null;
      state.stepsDone += 1;
      return say('Nara', 'Glug, glug. The oil fills the lantern. Now — a spark.') | EVENT_POUR;
    }
    if (!state.hasFlint) return say('Nara', 'The lantern is full, but I have nothing to strike a spark with. The flint was in the chest.');
    state.lampLit = true;
    state.won = true;
    state.stepsDone += 1;
    state.screen = 'win';
    return say('Nara', 'It catches! The lamp burns gold — and across the bay, the lighthouse answers!') | EVENT_WIN;
  }

  /**
   * Answer one click at logical coordinates. Returns event flags so the caller
   * can play the matching sound. Clicking an inventory slot selects that item;
   * clicking a hotspot with an item selected tries to use it there first.
   */
  function clickAt(x, y) {
    if (state.screen === 'title' || state.screen === 'win') return 0;
    const hotspot = hotspotAt(x, y);
    if (hotspot === null) {
      state.selectedItem = null;
      return say('Nara', 'Just the old cottage floor. Nothing to do there.');
    }
    if (state.selectedItem === 'key' && hotspot === 'chest') return openChest();
    if (state.selectedItem === 'oil' && hotspot === 'lantern') return useLantern();
    if (state.selectedItem === 'flint' && hotspot === 'lantern') return useLantern();
    if (state.selectedItem !== null) {
      state.selectedItem = null;
      return say('Nara', 'That does not fit there. Best put it away and look again.');
    }
    if (hotspot === 'drawer') return openDrawer();
    if (hotspot === 'chest') return openChest();
    if (hotspot === 'lantern') return useLantern();
    if (hotspot === 'keeper') return talkToKeeper();
    if (hotspot === 'cat') return talkToCat();
    if (hotspot === 'window') return lookOutWindow();
    if (hotspot === 'bookshelf') return readBookshelf();
    return 0;
  }

  /** Select (or deselect) an inventory item by its id, for use on a hotspot. */
  function clickInventory(itemId) {
    if (state.screen !== 'play') return 0;
    if (state.selectedItem === itemId) {
      state.selectedItem = null;
      return 0;
    }
    state.selectedItem = itemId;
    const item = ITEMS[itemId];
    if (item) return say('Nara', `${item.name} — ${item.hint}`);
    return 0;
  }

  function startGame() {
    reset();
    state.screen = 'play';
    state.dialogue = {
      speaker: 'Nara',
      text: 'The lamp went dark an hour ago, and the storm is coming in from the bay.',
    };
  }

  return { state, reset, startGame, clickAt, clickInventory, inventoryList, hotspotAt, say };
}
