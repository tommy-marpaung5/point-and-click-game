// The inventory strip: which items the keeper carries, which slot each one sits
// in, and which slot a click lands on. Drawing of the items lives in render.js;
// this file only knows the strip's geometry and the selection.
import { INVENTORY_SLOTS } from './config.js';

/** The items in the strip, in the order they were found, with their slot boxes. */
export function inventorySlots(items) {
  return items.map((item, index) => ({
    item,
    slot: INVENTORY_SLOTS[index],
    selected: false,
  }));
}

/** The inventory item whose slot holds point (x, y), or null when it holds none. */
export function inventoryItemAt(items, x, y) {
  for (let index = 0; index < items.length; index += 1) {
    const slot = INVENTORY_SLOTS[index];
    if (slot === undefined) return null;
    if (x >= slot.x && x < slot.x + slot.width && y >= slot.y && y < slot.y + slot.height) {
      return items[index].id;
    }
  }
  return null;
}

/** True when the point is anywhere on the inventory strip. */
export function isOnInventoryStrip(x, y) {
  return y >= INVENTORY_SLOTS[0].y - 8 && y < INVENTORY_SLOTS[0].y + INVENTORY_SLOTS[0].height + 8;
}
