// The screenshot scenes behind ?shot=start|play|end. Each scene is staged by
// setting the world's state directly — no randomness, no simulation — so the same
// seed always paints the same frame, and the frame is what a real play-through
// looks like at that moment.
//
//   start: the title panel over the dark cottage, lamp unlit.
//   play:  mid-puzzle — the drawer is open, the key is found, the chest is open,
//          the oil is already poured and the satchel holds the key and the flint;
//          Nara has just spoken, and the lantern hotspot is highlighted, ready
//          for the spark.
//   end:   the lamp is lit, the lighthouse answers, the win panel is up.
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

export function stageLanternShot(name, world) {
  world.reset();
  if (name === 'play') {
    world.state.drawerOpen = true;
    world.state.hasKey = true;
    world.state.chestOpen = true;
    world.state.hasFlint = true;
    world.state.oilPoured = true;
    world.state.stepsDone = 3;
    world.state.catMet = true;
    world.state.screen = 'play';
    world.state.hoveredHotspot = 'lantern';
    world.state.dialogue = {
      speaker: 'Nara',
      text: 'The lantern is full of oil. Now it only needs a spark — strike the flint.',
    };
    return { screen: SCREEN_PLAY, best: 3 };
  }
  if (name === 'end') {
    world.state.drawerOpen = true;
    world.state.hasKey = true;
    world.state.chestOpen = true;
    world.state.hasFlint = true;
    world.state.oilPoured = true;
    world.state.lampLit = true;
    world.state.won = true;
    world.state.stepsDone = 4;
    world.state.screen = 'win';
    world.state.dialogue = {
      speaker: 'Nara',
      text: 'It catches! The lamp burns gold — and across the bay, the lighthouse answers!',
    };
    return { screen: SCREEN_WIN, best: 4 };
  }
  world.state.screen = 'title';
  world.state.dialogue = {
    speaker: 'Nara',
    text: 'The lamp went dark an hour ago, and the storm is coming in from the bay.',
  };
  return { screen: SCREEN_TITLE, best: 0 };
}
