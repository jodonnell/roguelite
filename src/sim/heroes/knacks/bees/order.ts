import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { type BeekeeperKnack, middleOf, setTask, tell } from "./bee"

/*
 * Her dipper is a baton. Each stroke of it sends one more bee to whom it points at,
 * and all that are out along with it.
 */

const STINGS = 8
const POINTS_FAR = 900
/** Whoever is a little to the side of where it points is meant as well. */
const LEAST_AHEAD = 0.45

/** Who is meant by a stroke, with the arrows that are held. */
const pointedAt = ({ hero, rooms, at }: Run): Foe | undefined => {
  const { held, facing } = hero
  const down = Number(held.down) - Number(held.up)
  const aside = Number(held.right) - Number(held.left)
  const x = aside || (down === 0 ? facing : 0)
  const long = Math.hypot(x, down)
  const from = middleOf(hero)
  const awayOf = (foe: Foe) => {
    const to = middleOf(foe)
    const [right, below] = [to.x - from.x, to.y - from.y]
    const far = Math.hypot(right, below)
    const ahead = (right * x + below * down) / (long * Math.max(1, far))
    // What touches her is ahead wherever it is.
    const isMeant = ahead > LEAST_AHEAD || far < hero.height * 0.7
    return isMeant && far < POINTS_FAR ? far * (1.6 - ahead * 0.6) : Infinity
  }
  return rooms[at].foes
    .map((foe) => ({ foe, away: awayOf(foe) }))
    .filter(({ away }) => away < Infinity)
    .sort((a, b) => a.away - b.away)[0]?.foe
}

export const send = (state: BeekeeperKnack, run: Run, foe: Foe) => {
  const next = state.bees.find(({ task }) => task === "home")
  for (const bee of state.bees) {
    const isElsewhere =
      (bee.task === "out" || bee.task === "sting") && bee.foe !== foe.id
    if (bee !== next && !isElsewhere) continue
    if (bee === next) bee.stings = STINGS
    bee.foe = foe.id
    setTask(bee, "out")
  }
  if (next) tell(run, "send", middleOf(next))
}

/** Looks whether a new stroke has begun, with whatever is in her hand. */
export const readStroke = (state: BeekeeperKnack, run: Run) => {
  if (run.hero.swings === state.stroke) return
  state.stroke = run.hero.swings
  const foe = pointedAt(run)
  if (foe) send(state, run, foe)
}
