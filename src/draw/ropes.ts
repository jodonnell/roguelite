import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { beamOf } from "@/src/sim/foes/eavesdropper"
import { hookOf } from "@/src/sim/foes/lonesole"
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
/** Its bow is so far under the top of the boot. */
const BOW = 4
const CHALK = "#ff5a3c"
const WOOL = ["#3f6ab8", "#c8b89c", "#2c4a94"]
/** So much of a bell rope hangs out under whoever holds it. */
const ROPE_END = 34
const DASH = 44
const CHALK_SPEED = 45
/** This much of a lace that isn't pulled tight lies in loops. */
const LOOSE = 46

/** What hangs from a hook in the ceiling, a little aside if it is loose. */
const drawLace = (g: Graphics, from: Place, to: Place, loose: number) => {
  const along = (part: number): Place => {
    const bow = Math.sin(part * Math.PI)
    return {
      x: from.x + (to.x - from.x) * part + Math.sin(part * 9) * bow * loose,
      y: from.y + (to.y - from.y) * part,
    }
  }
  const long = Math.max(1, to.y - from.y)
  const count = Math.max(2, Math.round(long / 22))
  const places = Array.from({ length: count + 1 }, (_, i) => along(i / count))
  const line = (first: number, last: number) => {
    g.moveTo(places[first].x, places[first].y)
    for (let i = first + 1; i <= last; i += 1)
      g.lineTo(places[i].x, places[i].y)
  }
  line(0, count)
  g.stroke({ color: INK, width: 11, join: "round", cap: "round" })
  for (let i = 0; i < count; i += 1) {
    line(i, i + 1)
    g.stroke({ color: LACE[i % 2], width: 5 })
  }
  g.circle(from.x, from.y + 4, 13)
    .fill(BRASS)
    .stroke({ color: INK, width: 5 })
}

const drawLonesole = (g: Graphics, foe: Foe, grid: Grid, alpha: number) => {
  const { x, y } = placeOf(foe, alpha)
  const hook = hookOf(foe, grid)
  const isLoose = foe.mood === "rest" || foe.attack === "dropped"
  drawLace(
    g,
    { x, y: hook.y },
    { x, y: y - foe.height + BOW },
    isLoose ? LOOSE : 0,
  )
}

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
  const at = (part: number): Place => ({
    x: beam.x + (bottom - beam.x) * part * part,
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
  const wool = Math.min(1, 150 / (low - beam.y))
  for (let i = 0; i < 6; i += 1) {
    line(1 - wool + (wool * i) / 6, 1 - wool + (wool * (i + 1)) / 6)
    g.stroke({ color: INK, width: 21 })
    line(1 - wool + (wool * i) / 6, 1 - wool + (wool * (i + 1)) / 6)
    g.stroke({ color: WOOL[i % 3], width: 13 })
  }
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
        if (foe.kind === "lonesole") drawLonesole(view, foe, grid, alpha)
        if (foe.kind === "eavesdropper") drawBellRope(view, foe, grid, alpha)
        if (foe.kind === "tapewyrm") drawChalk(view, foe, alpha)
      }
    },
  }
}
