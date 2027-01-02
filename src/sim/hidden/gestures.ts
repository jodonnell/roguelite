import { looksUp } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"

type Spot = Readonly<{ x: number; y: number }>

/** Whether the hero stands within so far of a place, and keeps still. */
const standsBy = ({ hero }: Run, { x, y }: Spot, within: number) =>
  hero.isGrounded &&
  hero.move === "free" &&
  Math.abs(hero.vx) < 1 &&
  Math.abs(hero.x - x) < within &&
  Math.abs(hero.y - y) < 2

/** Whether it kneels there, and does nothing else. */
export const kneelsBy = (run: Run, at: Spot, within: number) =>
  run.hero.held.down && standsBy(run, at, within)

/** Whether the hero stands before something so wide, and holds up to go in. */
export const asksIn = (
  { hero }: Run,
  { x, y }: Spot,
  { width }: Readonly<{ width: number }>,
) =>
  looksUp(hero) &&
  hero.isGrounded &&
  hero.move === "free" &&
  Math.abs(hero.x - x) < width / 2 &&
  Math.abs(hero.y - y) < 2
