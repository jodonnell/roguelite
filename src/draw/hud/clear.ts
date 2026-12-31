import type { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import type { Box } from "./map"

/** Figures are drawn a little wider than what can be hit of them. */
const AROUND = 26
/** The warning of a foe stands this high over its head. */
const ABOVE = 96

const isBehind = ({ hero, rooms, at, shots }: Run, box: Box): boolean =>
  [hero, ...rooms[at].foes, ...shots].some(
    ({ x, y, width, height }) =>
      x + width / 2 + AROUND > box.left &&
      x - width / 2 - AROUND < box.right &&
      y + AROUND > box.top &&
      y - height - ABOVE < box.bottom,
  )

/**
 * Lets a part of the display fade while someone is behind it, so that a fight
 * is seen everywhere.
 */
export const createClearing = (what: Container, least: number) => {
  let part = 1
  return (run: Run, box: Box, seconds: number) => {
    const wanted = isBehind(run, box) ? least : 1
    // It gives way faster than it comes back.
    const pace = wanted < part ? 16 : 5
    part += (wanted - part) * (1 - Math.exp(-seconds * pace))
    what.alpha = part
  }
}
