import { himIn } from "@/src/sim/foes/hundredwightHeft"
import type { KnackState } from "@/src/sim/heroes/knacks"
import { MOST_ON_BOAT } from "@/src/sim/heroes/knacks/angler"
import { isHeavy } from "@/src/sim/heroes/knacks/yarn/heavy"
import type { Run } from "@/src/sim/state"
import { lightWorth } from "./ducking"

/** So many bees on a lord are worth calling home. */
const MOST_ON = 4

/** Whether a decent player would use this knack just now. */
const wants: {
  readonly [Name in KnackState["of"]]?: (
    knack: Extract<KnackState, { of: Name }>,
    run: Run,
  ) => boolean
} = {
  // A foe that is stung is lifted, and flung with the next press. One that is too heavy
  // takes the stings of nearly all at once. Nobody flies for fun.
  beekeeper: ({ bees }, { rooms, at }) =>
    rooms[at].foes.some((foe) => {
      const on = bees.filter(
        ({ task, foe: id }) => task === "sting" && id === foe.id,
      )
      return on.length >= (isHeavy(foe) ? MOST_ON : 1)
    }),

  // Whoever is near and light goes on the boat.
  angler: ({ boat }, { hero, rooms, at }) =>
    boat.length < MOST_ON_BOAT - 1 &&
    rooms[at].foes.some(
      (foe) =>
        !isHeavy(foe) &&
        !boat.some((load) => load.look === "foe" && load.foe === foe.id) &&
        Math.abs(foe.y - hero.y) < 100 &&
        (foe.x - hero.x) * hero.facing > 0 &&
        Math.abs(foe.x - hero.x) < 180,
    ),
}

export const wantsKnack = (run: Run): boolean => {
  const { knack } = run.hero
  if (!knack || run.hero.spellRest > 0) return false
  const want = wants[knack.of] as
    ((state: KnackState, now: Run) => boolean) | undefined
  return want?.(knack, run) ?? false
}

const RESTING_COST = 6

/** What each has got that is good for something later, in health. */
const promises: {
  readonly [Name in KnackState["of"]]: (
    knack: Extract<KnackState, { of: Name }>,
    isNear: (x: number, y: number, within: number) => boolean,
    run: Run,
  ) => number
} = {
  angler: ({ boat }) => boat.length * 4,
  beekeeper: ({ bees }) =>
    bees.filter(({ task }) => task === "sting").length * 1.5,
  // A bell that has to rest catches nothing, so ducking for nothing costs something.
  bellguard: ({ tolls, bell, rest }, _, run) =>
    lightWorth(run, tolls) -
    (bell === "over" ? 8 : bell === "down" || rest > 0 ? RESTING_COST : 0),
  doorward: ({ door }) => Math.min(3, door?.turns ?? 0) * 2,
  // An open hand is there for the next attack.
  foxglove: ({ flowers }, isNear) =>
    flowers
      .filter(({ x, y }) => isNear(x, y, 280))
      .reduce((sum, { isOpen }) => sum + (isOpen ? 4.5 : 3), 0),
  grandmother: ({ knots }) =>
    knots.filter(({ foe }) => foe !== null).length * 3,
  // Whoever was robbed can begin nothing for a while.
  magpie: ({ collar, robbed }) =>
    collar.reduce((sum, { isHot }) => sum + (isHot ? 12 : 4), 0) +
    Object.values(robbed).reduce((sum, { steps }) => sum + steps, 0) * 0.06,
  miller: ({ clouds, handfuls }, isNear) =>
    clouds.filter(({ x, y }) => isNear(x, y, 130)).length * 3 + handfuls,
  warhorse: ({ phase, shoes }) => shoes * 2 + (phase === "gallop" ? 3 : 0),
}

/** What it is worth in health to have got a knack so far, besides what it has done. */
export const promiseOf = (run: Run): number => {
  const { knack } = run.hero
  const { foes } = run.rooms[run.at]
  if (!knack) return 0
  const promise = promises[knack.of] as (
    state: KnackState,
    isNear: (x: number, y: number, within: number) => boolean,
    run: Run,
  ) => number
  const isNear = (x: number, y: number, within: number) =>
    foes.some((foe) => Math.hypot(foe.x - x, foe.y - 40 - y) < within)
  return promise(knack, isNear, run)
}

/** So far off he has to be, and all that he throws. */
const FISHES_FROM = 420
/** Two things on the boat are two blows that hurt nobody. */
const ENOUGH = 2

/** Whether the angler has time to fish, while the Hundredwight is busy elsewhere. */
export const fishesNow = (run: Run): boolean => {
  const { hero, shots } = run
  const him = himIn(run)
  if (!him || hero.knack?.of !== "angler") return false
  if (!hero.isGrounded || hero.move === "hurt") return false
  if (hero.knack.boat.length >= ENOUGH) return false
  const isFar = ({ x }: { x: number }) => Math.abs(x - hero.x) > FISHES_FROM
  const isBusy = him.mood === "idle" || him.mood === "rest"
  return isBusy && isFar(him) && shots.every(isFar)
}
