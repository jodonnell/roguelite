import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

/*
 * Each common foe as it is hit, and then falls, by the same blow:
 * `npm run film feel-`. The first lands at about step 8.
 */

const LAST = 60
const STEPS = 132

const taps: Press = (at) => ({
  attack: [4, LAST].some((from) => at >= from && at < from + 3),
})

const feel = (kind: FoeName): Scene => {
  const { width, flies, hangs } = foes[kind] as FoeKind
  const away = 1.4 + width / 2 / CELL
  return inRoom({
    stage(run) {
      alone(run)
      run.hunter = null
      run.hero.safeSteps = 9999
      const foe = put(run, kind, {
        away,
        health: 400,
        up: flies || hangs ? 1 : 0,
      })
      Object.assign(foe, { stunSteps: 400, facing: -1 })
      // The room goes on after it, so that only its own end is seen.
      put(run, "candleback", { away: 26, health: 90 }).stunSteps = 400
    },
    press: taps,
    after(at, run) {
      const foe = run.rooms[run.at].foes.find(({ id }) => id === 50)
      if (!foe) return
      foe.stunSteps = Math.max(foe.stunSteps, 30)
      // It is brought back for the next blow.
      if (at === LAST - 8) {
        foe.x = foe.wasX = run.hero.x + away * CELL
        foe.vx = 0
      }
      if (at === LAST - 1) foe.health = 1
    },
    steps: STEPS,
  })
}

export const feelFilms: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    (Object.keys(foes) as FoeName[])
      .filter((kind) => !(foes[kind] as FoeKind).isBoss)
      .map((kind) => [`feel-${kind}`, () => feel(kind)]),
  )
