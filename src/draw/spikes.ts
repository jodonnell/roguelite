import type { Container } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { scatter } from "./glass/noise"
import type { Glass } from "./glass/paintPart"
import { createCrowd } from "./things/crowd"
import { box } from "./things/shapes"

type SpikesView = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: () => void
}>

const ROSE = ["#e8405f", "#f0607a", "#c92c55"]
/** Pale teeth would be a comb that one can stand on, and amber ones the lip of a floor. */
const EMBERS = "#ff2a14"
const PALE = "#fffbe8"
const PER_CELL = 3
const WIDE = CELL / PER_CELL
const KINDS = 6
const NONE: Run["rooms"][number]["spikes"] = []

/** One spike, whose foot is at 0, 0. Those of one kind are all alike. */
const paintSpike = (kind: number): Glass => {
  const tip = -38 - scatter(kind, 3) * 10
  const lean = (scatter(kind, 7) - 0.5) * 8
  // Red is as dark as the wall for some eyes, and a pale tip isn't for any.
  const down = tip + 17
  const half = (WIDE / 2) * (1 - down / tip)
  const middle = lean * (down / tip)
  return [
    // As all that hurts has: a hot edge, a dark ring, and white where it is hottest.
    {
      points: [-WIDE / 2 - 7, 0, lean, tip - 17, WIDE / 2 + 7, 0],
      colors: [EMBERS],
      isSharp: true,
      light: 1.5,
      outer: 0,
    },
    {
      points: [-WIDE / 2, 0, lean, tip, WIDE / 2, 0],
      colors: [ROSE[kind % 3], ROSE[(kind + 1) % 3]],
      isSharp: true,
      light: 1.05,
      cut: (x) => (x < 0 ? 0 : 1),
      inner: 2.2,
      outer: 6,
    },
    {
      points: [middle - half, down, lean, tip, middle + half, down],
      colors: [PALE],
      isSharp: true,
      light: 1.8,
      outer: 2,
    },
  ]
}
const kinds = Array.from({ length: KINDS }, (_, kind) => paintSpike(kind))
const bed: Glass = [
  {
    points: box(-CELL / 2 - 1, -12, CELL + 2, 12),
    colors: ["#5a1c44"],
    isSharp: true,
    light: 0.5,
    outer: 4,
  },
]

/** The folding runs so many pixels in each step, from where the last foe fell. */
const RUNS = 16
const LATEST = 60
/** First they stretch a little, and then they slide into the floor. */
const STRETCH_STEPS = 5
const FOLD_STEPS = 17
const highAt = (steps: number) => {
  if (steps <= 0) return 1
  if (steps < STRETCH_STEPS) return 1 + 0.2 * (steps / STRETCH_STEPS)
  const part = (steps - STRETCH_STEPS) / (FOLD_STEPS - STRETCH_STEPS)
  return Math.max(0, 1.2 * (1 - part * part))
}

/** The spikes of a room, which are gone once it is won. */
export const createSpikesView = (): SpikesView => {
  const crowd = createCrowd([...kinds, bed])
  let shown: { run: Run; at: number } | null = null
  let cells: Run["rooms"][number]["spikes"] = []
  /** From where they fold, and for how long they have, if they do. */
  let folding: { x: number; y: number; steps: number } | null = null

  return {
    view: crowd.view,
    step(run) {
      const { spikes: all, isHigh } = run.rooms[run.at]
      // Where one falls off a roof there are none, only air.
      const spikes = isHigh ? NONE : all
      if (shown?.run !== run || shown.at !== run.at) {
        shown = { run, at: run.at }
        cells = spikes
        folding = null
      }
      for (const { type, x, y } of run.events) {
        if (type === "spikesFold") folding = { x, y, steps: 0 }
      }
      if (folding && run.freeze === 0) folding.steps += 1
    },
    draw() {
      for (const { column, row } of cells) {
        const x = (column + 0.5) * CELL
        const y = (row + 1) * CELL
        const steps = folding
          ? folding.steps -
            Math.min(LATEST, Math.hypot(x - folding.x, y - folding.y) / RUNS)
          : 0
        const high = highAt(steps)
        if (high === 0) continue
        crowd.put(bed, { x, y, high: Math.min(1, high) })
        for (let i = 0; i < PER_CELL; i += 1) {
          const kind = Math.floor(scatter(column * PER_CELL + i, row) * KINDS)
          const from = x - CELL / 2 + (i + 0.5) * WIDE
          crowd.put(kinds[kind], { x: from, y, high })
        }
      }
      crowd.finish()
    },
  }
}
