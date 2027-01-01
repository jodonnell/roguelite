import { middleOf } from "@/src/sim/body"
import type { Run } from "@/src/sim/state"

/**
 * Where what a foe leaves now is to be: where it fell. If the hero has gone through a door
 * in the same step, that place is in another room, and it comes along to the hero.
 */
export const placeOfFall = (
  { events, hero }: Run,
  fall: Readonly<{ x: number; y: number }>,
) => {
  const hasLeft = events.findLastIndex(({ type }) => type === "room")
  const fell = events.findIndex((event) => event === fall)
  return fell < hasLeft ? middleOf(hero) : { x: fall.x, y: fall.y }
}
