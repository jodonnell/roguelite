import type { GameEvent } from "./events"
import { isStoneAt } from "./grid"
import type { Run } from "./state"

/**
 * Whether the hero has just jumped as it couldn't drop: it held down, but stood on
 * something solid.
 */
export const isRefused = (
  { type, x, y }: GameEvent,
  { hero, rooms, at }: Run,
): boolean =>
  type === "jump" && hero.held.down && isStoneAt(rooms[at].grid, x, y + 1)
