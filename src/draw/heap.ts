import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { bookIn } from "@/src/sim/record"
import type { Run } from "@/src/sim/state"

/*
 * What is done in a heap, so that nobody has to look for the hero or for a foe that
 * winds up: the hero gets a light edge, and what covers one of them gets paler.
 */

type Round = Readonly<{ x: number; y: number; reach: number }>

/** So much is left of what covers somebody. */
export const PALE = 0.5
/** So much nearer to that it gets with each step. */
const PALES_BY = 0.12

const covers = ({ x, y, reach }: Round, box: Box) =>
  Math.hypot(
    x - Math.max(box.left, Math.min(box.right, x)),
    y - Math.max(box.top, Math.min(box.bottom, y)),
  ) < reach

const cloudsIn = ({ hero: { knack } }: Run): readonly Round[] =>
  knack?.of === "miller" ? knack.clouds : []

/** Whether something is in the way of seeing the hero. */
export const isInHeap = (run: Run): boolean => {
  const { hero, rooms, at, finds, ending } = run
  if (ending) return false
  const box = boxOf(hero)
  const double = bookIn(run)?.read?.hero
  return (
    rooms[at].foes.some((foe) => overlaps(boxOf(foe), box)) ||
    (!!double && overlaps(boxOf(double), box)) ||
    [...finds.things, ...cloudsIn(run)].some((one) => covers(one, box))
  )
}

/** Whether something so large covers whoever has to be seen now. */
const isInTheWay = (run: Run, round: Round) =>
  [
    run.hero,
    ...run.rooms[run.at].foes.filter(({ mood }) => mood === "windup"),
  ].some((one) => covers(round, boxOf(one)))

/** Tells how much of each cloud and each find is seen now: 1 is all of it. */
export const createPaling = () => {
  const known = new WeakMap<object, { part: number; step: number }>()
  return (run: Run, thing: object, round: Round): number => {
    const aim = isInTheWay(run, round) ? PALE : 1
    let one = known.get(thing)
    if (!one) {
      one = { part: aim, step: run.step }
      known.set(thing, one)
    }
    // A frame may show the same step once more.
    if (one.step !== run.step) {
      one.part += (aim - one.part) * PALES_BY
      one.step = run.step
    }
    return one.part
  }
}
