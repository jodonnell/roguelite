import { type Box, overlaps } from "@/src/sim/body"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { crowdMight } from "./crowd"
import type { Find, Thing } from "./find"
import { isFighting } from "./fight"
import { floorUnder, heroMiddle, hit, putThing, tell } from "./harm"

const NAME = "tickingParcel"
/** From one burst to the next, in steps of a fight. */
const EVERY = 330
/** The first comes sooner, so that it is known at once what this is. */
const FIRST = 180
/** It glows and ticks for so long before, at each of these. */
export const PARCEL_WARNS = 75
const TICKS = [PARCEL_WARNS, 50, 25]
/** Its wave runs along the floor, so far to each side and so high. */
export const PARCEL_REACH = 320
export const PARCEL_HIGH = 84
const WAVE_STEPS = 16
const FADES = 8
const BLAST = 4
/** What it takes from a hero who stands, of all its health and of what is left. */
const HARM = 0.14
const MOST_OF_REST = 1 / 3
/** Whoever has no more than this is spared, as a hit is never less than 1. */
const SPARES = 0.06

/** In how many steps it bursts, if there is a fight. */
export const parcelLeft = ({ finds }: Run): number => finds.saved[NAME] ?? EVERY

/** How far the wave gets this way: walls stop it. */
const openTo = (run: Run, { x, y, reach }: Thing, way: number) => {
  const { grid } = run.rooms[run.at]
  for (let far = 0; far < reach; far += CELL / 4) {
    if (isStoneAt(grid, x + way * far, y - PARCEL_HIGH / 2))
      return x + way * far
  }
  return x + way * reach
}

/** All of the floor that the wave has come over. */
export const waveBox = (run: Run, wave: Thing): Box => ({
  left: openTo(run, wave, -1),
  right: openTo(run, wave, 1),
  top: wave.y - PARCEL_HIGH,
  bottom: wave.y,
})

const burst = (run: Run) => {
  const { hero, stats } = run
  const { x, y } = heroMiddle(run)
  const floor = floorUnder(run.rooms[run.at].grid, x, y)
  const from = { x, y: floor ?? hero.y }
  tell(run, NAME, from, PARCEL_REACH)
  putThing(run, { find: NAME, ...from, lasts: WAVE_STEPS + FADES })
  if (!hero.isGrounded || hero.health <= stats.health * SPARES) return
  const harm = Math.min(stats.health * HARM, hero.health * MOST_OF_REST)
  hurtHero(run, harm, hero.x + hero.facing, { find: NAME })
}

export const tickingParcel: Find = {
  name: "The Parcel Nobody Sent",
  line: "It ticks. By now the postman does, too.",
  does: "In fights, your parcel explodes every few seconds.",
  more: "Jump when it glows, or it hurts you, too.",
  theme: "crowds",
  found({ finds }) {
    finds.saved[NAME] = FIRST
  },
  step(run) {
    const { saved } = run.finds
    const left = parcelLeft(run)
    if (!isFighting(run)) {
      // Nobody is left to be impressed.
      saved[NAME] = left <= PARCEL_WARNS ? EVERY : left
      return
    }
    saved[NAME] = left - 1
    const tick = TICKS.indexOf(left - 1)
    if (tick >= 0) tell(run, NAME, heroMiddle(run), tick + 1)
    if (left > 1) return
    saved[NAME] = EVERY
    burst(run)
  },
  move(run, wave) {
    if (wave.age > WAVE_STEPS) return
    wave.reach = PARCEL_REACH * (wave.age / WAVE_STEPS)
    const box = waveBox(run, wave)
    for (const foe of run.rooms[run.at].foes) {
      if (wave.struck.includes(foe.id)) continue
      if (!boxesOf(foe).some((other) => overlaps(box, other))) continue
      wave.struck.push(foe.id)
      hit(run, foe, crowdMight(run) * BLAST, wave.x)
    }
  },
  count: (run) => Math.ceil(parcelLeft(run) / 60),
}
