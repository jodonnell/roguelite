import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { beamOf } from "@/src/sim/foes/eavesdropper"
import type { Grid } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { INK } from "./look"

type RopesView = Readonly<{
  view: Container
  draw: (run: Run, alpha: number) => void
}>

type Place = Readonly<{ x: number; y: number }>

const LACE = ["#e8d09c", "#b88a58"]
const BRASS = "#e39a35"
const CHALK = "#ff5a3c"
const WOOL = ["#3f6ab8", "#c8b89c", "#2c4a94"]
/** So much of a bell rope hangs out under whoever holds it. */
const ROPE_END = 22
/** It is held so high over the feet of whoever hangs on it. */
const HELD_AT = 182
/** And the wool begins over the paw that holds it. */
const WOOL_LONG = 290
const WOOL_BANDS = 11
/** These of them are behind whoever hangs on it. */
const HIDDEN = { from: 4, to: 9 }
const DASH = 44
const CHALK_SPEED = 45

/** Before the tape comes, a line of chalk says where, and runs on along it. */
const drawChalk = (g: Graphics, foe: Foe, alpha: number) => {
  if (foe.mood !== "windup" || foe.attack !== "") return
  const { x, y } = placeOf(foe, alpha)
  const middle = y - foe.height / 2
  const to = foe.aimX
  const long = Math.abs(to - x)
  const steps = foe.moodSteps + alpha
  const shown = Math.min(long, steps * CHALK_SPEED)
  for (let at = (steps * 2) % DASH; at < shown; at += DASH) {
    const end = Math.min(shown, at + DASH * 0.55)
    g.moveTo(x + foe.facing * at, middle).lineTo(x + foe.facing * end, middle)
  }
  g.stroke({ color: CHALK, width: 6, cap: "round", alpha: 0.85 })
  if (shown < long) return
  // A cross where it will catch.
  for (const way of [-1, 1]) {
    g.moveTo(to - 12, middle - 12 * way).lineTo(to + 12, middle + 12 * way)
  }
  g.stroke({ color: CHALK, width: 6, cap: "round" })
}

/** A bell rope, with wool where hands go. It hangs there also if nobody hangs on it. */
const drawBellRope = (g: Graphics, foe: Foe, grid: Grid, alpha: number) => {
  const { x, y } = placeOf(foe, alpha)
  const beam = beamOf(foe, grid)
  const isLeft = foe.attack === "startled"
  const low = isLeft ? foe.homeY : y + ROPE_END
  const swing = isLeft ? Math.sin(foe.moodSteps * 0.09) * 16 : 0
  const bottom = isLeft ? beam.x + swing : x
  // It is held up there, and hangs straight down from that paw.
  const held = isLeft
    ? 1
    : Math.max(0.1, (y - HELD_AT - beam.y) / (low - beam.y))
  const at = (part: number): Place => ({
    x: beam.x + (bottom - beam.x) * Math.min(1, part / held) ** 2,
    y: beam.y + (low - beam.y) * part,
  })
  const line = (first: number, last: number) => {
    const [a, b, c] = [at(first), at((first + last) / 2), at(last)]
    g.moveTo(a.x, a.y).lineTo(b.x, b.y).lineTo(c.x, c.y)
  }
  line(0, 1)
  g.stroke({ color: INK, width: 14, cap: "round", join: "round" })
  line(0, 1)
  g.stroke({ color: LACE[1], width: 7, cap: "round" })
  const wool = Math.min(1, WOOL_LONG / (low - beam.y))
  line(1 - wool, 1)
  g.stroke({ color: INK, width: 21 })
  for (let i = 0; i < WOOL_BANDS; i += 1) {
    if (!isLeft && i > HIDDEN.from && i < HIDDEN.to) continue
    const from = at(1 - wool + (wool * i) / WOOL_BANDS)
    const to = at(1 - wool + (wool * (i + 1)) / WOOL_BANDS)
    g.moveTo(from.x, from.y).lineTo(to.x, to.y)
    g.stroke({ color: WOOL[i % 3], width: 13 })
  }
  // Its end is a tassel.
  const end = at(1)
  g.poly(
    [
      [end.x - 8, end.y - 7],
      [end.x + 8, end.y - 7],
      [end.x + 5, end.y + 6],
      [end.x + 10, end.y + 26],
      [end.x - 10, end.y + 26],
      [end.x - 5, end.y + 6],
    ].flat(),
  )
    .fill(BRASS)
    .stroke({ color: INK, width: 5 })
  g.circle(beam.x, beam.y + 4, 13)
    .fill(BRASS)
    .stroke({ color: INK, width: 5 })
}

/** What some foes hang by, behind all of them. */
export const createRopesView = (): RopesView => {
  const view = new Graphics()
  return {
    view,
    draw(run, alpha) {
      view.clear()
      const { foes, grid } = run.rooms[run.at]
      for (const foe of foes) {
        // Those with a crown hang from no hook: see `champions/realms/`.
        if (foe.reign) continue
        if (foe.kind === "eavesdropper") drawBellRope(view, foe, grid, alpha)
        if (foe.kind === "tapewyrm") drawChalk(view, foe, alpha)
      }
    },
  }
}
