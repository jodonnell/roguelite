import { boxOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { isHeavy } from "@/src/sim/tricks/around"
import { tellCraft, type Way } from "./way"

/*
 * The scullery broom hardly hurts, but whoever is swept with it flies. A wall in the
 * way hurts much, and another foe hurts both. Who is too heavy to fly has to take all
 * of it where it stands.
 */

/** A foe on its way. `beside` are those that it stood in from the start. */
type Swept = { foe: number; steps: number; beside: number[]; speed: number }
export type BroomCraft = { of: "broom"; swept: Swept[] }

/** For so long it counts as swept, and so fast it has to be still. */
const SWEPT_STEPS = 26
const SLOWEST = 5
/** What a bump takes at least, as a part of the damage, and more for its speed. */
const BUMP = 3
const BUMP_BY_SPEED = 0.07
/** What the heavy ones take of a sweep. */
const FIRM = 3.6
const BUMP_FREEZE = 7
const BOUNCED = 0.35

const bump = (run: Run, { foe: id, speed }: Swept, foe: Foe, other?: Foe) => {
  const damage = run.stats.damage * (BUMP + Math.abs(speed) * BUMP_BY_SPEED)
  const way = speed < 0 ? -1 : 1
  const y = foe.y - foe.height / 2
  const x = foe.x + (way * foe.width) / 2
  tellCraft(run, "broom", "bump", { x, y }, { force: other ? 1 : 0.6 })
  // It comes off the wall, or leaves the other one to fly on.
  hurtFoe(run, foe, damage, way === 1 ? -1 : 1, { push: BOUNCED })
  if (other && other.id !== id) {
    hurtFoe(run, other, damage, way, { push: run.stats.push * BOUNCED * 2 })
  }
  run.freeze = Math.max(run.freeze, BUMP_FREEZE)
}

export const broom: Way<BroomCraft> = {
  create: () => ({ of: "broom", swept: [] }),

  strike(_, __, blow) {
    if (blow.kind === "swing" && isHeavy(blow.foe)) blow.damage *= FIRM
  },

  hit(state, run, { foe, kind }) {
    if (kind !== "swing" || isHeavy(foe) || foe.health <= 0) return
    const { foes } = run.rooms[run.at]
    state.swept = state.swept.filter((one) => one.foe !== foe.id)
    state.swept.push({
      foe: foe.id,
      steps: SWEPT_STEPS,
      beside: foes
        .filter((other) => overlaps(boxOf(foe), boxOf(other)))
        .map(({ id }) => id),
      speed: foe.vx,
    })
  },

  step(state, run) {
    const { foes } = run.rooms[run.at]
    for (const one of [...state.swept]) {
      const foe = foes.find(({ id }) => id === one.foe)
      one.steps -= 1
      if (!foe || one.steps <= 0 || Math.abs(one.speed) < SLOWEST) {
        state.swept = state.swept.filter((other) => other !== one)
        continue
      }
      const isStopped = foe.hitWall
      const other = foes.find(
        (it) => !one.beside.includes(it.id) && overlaps(boxOf(foe), boxOf(it)),
      )
      if (isStopped || other) {
        state.swept = state.swept.filter((it) => it !== one)
        bump(run, one, foe, other)
      } else one.speed = foe.vx
    }
  },

  enteredRoom(state) {
    state.swept = []
  },
}
