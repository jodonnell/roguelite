import { createCloud, lightCloud } from "@/src/sim/flour"
import { isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { toldBy } from "./ofKnack"
import { memoryOf, type Trick } from "./trick"

/** So far from him is the first handful on each side, and each next one from the last. */
const FROM = 190
const APART = 100
/** They hang a little over the floor, and are smaller than what he throws. */
const OVER = 56
const REACH = 80
/** Not before the stone lies still, or that would set them off. Then one by one. */
const AFTER = 9
const NEXT = 6
/** How finely it is looked whether there is a wall between. */
const STEP = 20

type Smash = { x: number; y: number; steps: number }

const sackOf = memoryOf("leakySack", () => ({ smashes: [] as Smash[] }))

const isOpen = ({ rooms, at }: Run, { x, y }: Smash, to: number) => {
  const way = Math.sign(to - x)
  for (let far = 0; far <= Math.abs(to - x); far += STEP)
    if (isStoneAt(rooms[at].grid, x + way * far, y - OVER)) return false
  return true
}

/** Flour falls out on both sides of a full smash, and goes up by itself. */
export const leakySack: Trick = {
  step(run, level) {
    const { knack } = run.hero
    const sack = sackOf(run)
    if (run.events.some(({ type }) => type === "room")) sack.smashes = []
    if (knack?.of !== "miller") return
    for (const smash of sack.smashes) {
      const number = (smash.steps - AFTER) / NEXT
      smash.steps += 1
      if (!Number.isInteger(number) || number < 0 || number >= level) continue
      for (const way of [-1, 1]) {
        const x = smash.x + way * (FROM + number * APART)
        if (!isOpen(run, smash, x)) continue
        knack.thrown += 1
        const at = { x, y: smash.y - OVER, vx: 0, vy: 0 }
        const cloud = createCloud(knack.thrown, at, REACH)
        knack.clouds.push(cloud)
        lightCloud(run, cloud)
      }
    }
    const lasts = AFTER + NEXT * level
    sack.smashes = sack.smashes.filter(({ steps }) => steps < lasts)
  },
  hear(run) {
    if (toldBy(run, "miller", (what) => what === "quake").length === 0) return
    const { x, y } = run.hero
    sackOf(run).smashes.push({ x, y, steps: 0 })
  },
}
