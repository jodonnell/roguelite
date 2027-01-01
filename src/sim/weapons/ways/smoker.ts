import { type Box, middleOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { tellCraft, type Way } from "./way"

/*
 * The smoker puffs a cloud, which rolls on until it meets somebody, and hangs there. Her
 * bees see well in it, and nobody else does: so they sting all who are in it, and nobody
 * swats them. There is only one cloud, and they are in the last that she has puffed.
 */

export type Cloud = {
  x: number
  y: number
  vx: number
  vy: number
  steps: number
}
export type SmokerCraft = { of: "smoker"; cloud: Cloud | null }

/** Half of its width and of its height. */
export const CLOUD = { across: 150, down: 96 }
export const CLOUD_STEPS = 170
/** It is puffed from so far from her middle, as a part of her reach. */
const FROM = 0.55
const PUFFED = 15
const SLOWS = 0.93
/** In it, whoever stands this near to its middle stops it. */
const CLINGS = { within: 74, slows: 0.6 }

const boxOfCloud = ({ x, y }: Cloud): Box => ({
  left: x - CLOUD.across,
  right: x + CLOUD.across,
  top: y - CLOUD.down,
  bottom: y + CLOUD.down,
})

export const isInCloud = (cloud: Cloud, foe: Foe): boolean => {
  const box = boxOfCloud(cloud)
  return boxesOf(foe).some((one) => overlaps(box, one))
}

/** Where the arrows point, or else ahead. */
const wayOf = ({ hero: { held, facing } }: Run) => {
  const down = Number(held.down) - Number(held.up)
  const aside = Number(held.right) - Number(held.left)
  const x = aside || (down === 0 ? facing : 0)
  const long = Math.hypot(x, down)
  return { x: x / long, y: down / long }
}

export const puff = (state: SmokerCraft, run: Run, at?: Foe) => {
  const from = middleOf(at ?? run.hero)
  const way = wayOf(run)
  const far = at ? 0 : run.stats.reach * FROM
  const speed = at ? 0 : PUFFED
  const x = from.x + way.x * far
  const y = from.y + way.y * far
  state.cloud = { x, y, vx: way.x * speed, vy: way.y * speed, steps: 0 }
  tellCraft(run, "smoker", "puffs", { x, y }, { reach: CLOUD.across })
}

export const smoker: Way<SmokerCraft> = {
  create: () => ({ of: "smoker", cloud: null }),
  step(state, run) {
    const { cloud } = state
    if (!cloud) return
    const { grid, foes } = run.rooms[run.at]
    cloud.steps += 1
    if (cloud.steps > CLOUD_STEPS) {
      state.cloud = null
      return
    }
    const isMet = foes.some((foe) => {
      const { x, y } = middleOf(foe)
      return Math.hypot(x - cloud.x, y - cloud.y) < CLINGS.within
    })
    const slows = isMet ? CLINGS.slows : SLOWS
    cloud.vx *= slows
    cloud.vy *= slows
    if (isStoneAt(grid, cloud.x + cloud.vx, cloud.y + cloud.vy)) return
    cloud.x += cloud.vx
    cloud.y += cloud.vy
  },
  enteredRoom(state) {
    state.cloud = null
  },
}
