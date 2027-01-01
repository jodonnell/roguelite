import { onward } from "@/src/sim/descent"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { type Keeper, seedRandom } from "@/src/sim/random"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { readBack, writeDown } from "@/src/sim/writeDown"
import { type Hands, HANDS, type HandsName } from "./hands"

/*
 * Plays a run on together with one that was written down and read back. Both hear the
 * same buttons, and must stay the same to the end.
 */

/** For how long a run is stepped on after its end, as the game does. */
const AFTER_END = 120
/** All of both is compared now and then, and a little of it in each step. */
const EACH = 60

/** What soon differs if anything does. */
const glance = ({ random, step, at, hero, gold, rooms, shots, freeze }: Run) =>
  [random, step, at, hero.x, hero.y, hero.health, gold, freeze]
    .concat(shots.length, ...rooms[at].foes.map(({ x, y }) => [x, y]))
    .join()

export const twinOf = (run: Run): Run => readBack(writeDown(run)) as Run

/** The first thing that isn't the same in both, by the way to it. */
const differenceOf = (a: unknown, b: unknown, way = "run"): string | null => {
  if (Object.is(a, b)) return null
  const isThing = (one: unknown) => typeof one === "object" && one !== null
  if (!isThing(a) || !isThing(b)) return `${way}: ${String(a)}, ${String(b)}`
  const [one, other] = [a, b] as Record<string, unknown>[]
  for (const key of new Set([...Object.keys(one), ...Object.keys(other)])) {
    const found = differenceOf(one[key], other[key], `${way}.${key}`)
    if (found) return found
  }
  return null
}

type Options = Readonly<{
  /** Who plays them: nobody, if they are "still". */
  hands?: HandsName | "still"
  seed?: number
  steps?: number
}>

/** Tells what was first not the same any more, or null if nothing ever was. */
export const partsFromTwin = (
  first: Run,
  { hands = "mashing", seed = 1, steps = 900 }: Options = {},
): string | null => {
  let run = first
  let twin = twinOf(run)
  const keeper: Keeper = { random: seedRandom(seed) }
  const press: Hands =
    hands === "still" ? () => NO_INPUT : HANDS[hands](keeper, run)
  // Here it also has to be the same things that are in several places. Later on, some
  // are the rules' own, which nobody changes, and the twin has copies of those.
  if (writeDown(run) !== writeDown(twin)) return "It is read back otherwise"
  for (let i = 1; i <= steps && run.endingSteps < AFTER_END; i += 1) {
    const input: Input = press(run)
    for (const one of [run, twin]) {
      stepRun(one, input)
    }
    const isDue = i % EACH === 0 || i === steps
    if (glance(run) !== glance(twin) || isDue) {
      const difference = differenceOf(run, twin)
      if (difference) return `${difference} after ${i} steps`
    }
    run = onward(run)
    twin = onward(twin)
  }
  return differenceOf(run, twin)
}
