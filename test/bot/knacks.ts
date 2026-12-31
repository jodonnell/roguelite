import type { KnackState } from "@/src/sim/heroes/knacks"
import { isHeavy } from "@/src/sim/heroes/knacks/yarn/heavy"
import type { Room, Run } from "@/src/sim/state"

/** Whether a decent player would use this knack just now. */
const wants: {
  readonly [Name in KnackState["of"]]?: (
    knack: Extract<KnackState, { of: Name }>,
    run: Run,
  ) => boolean
} = {
  // A foe that is stung is lifted, and flung with the next press. Nobody flies
  // for fun.
  beekeeper: ({ bees }, { rooms, at }) =>
    rooms[at].foes.some(
      (foe) =>
        !isHeavy(foe) &&
        bees.some(({ task, foe: id }) => task === "sting" && id === foe.id),
    ),

  // The door is put down in front of a foe, and is come out of when it is wound
  // up, or sooner from under a blow.
  doorward({ door }, { hero, rooms, at }) {
    const near = (x: number, far: number) =>
      rooms[at].foes.some(
        (foe) => Math.abs(foe.x - x) < far && Math.abs(foe.y - hero.y) < 130,
      )
    if (!door) return hero.isGrounded && near(hero.x, 190)
    const isWound = door.turns >= 3 && near(door.x, 150)
    const isInDanger = rooms[at].foes.some(
      ({ mood, x }) => mood === "windup" && Math.abs(x - hero.x) < 160,
    )
    return isWound || (isInDanger && door.turns >= 1)
  },
}

export const wantsKnack = (run: Run): boolean => {
  const { knack } = run.hero
  if (!knack || run.hero.spellRest > 0) return false
  const want = wants[knack.of] as
    ((state: KnackState, now: Run) => boolean) | undefined
  return want?.(knack, run) ?? false
}

/** What each has got that is good for something later, in health. */
const promises: {
  readonly [Name in KnackState["of"]]: (
    knack: Extract<KnackState, { of: Name }>,
    isNear: (x: number, y: number, within: number) => boolean,
  ) => number
} = {
  angler: ({ boat }) => boat.length * 4,
  beekeeper: ({ bees }) =>
    bees.filter(({ task }) => task === "sting").length * 1.5,
  bellguard: ({ tolls, bell }) => tolls * 6 - (bell === "over" ? 8 : 0),
  doorward: ({ door }) => Math.min(3, door?.turns ?? 0) * 2,
  foxglove: ({ flowers }, isNear) =>
    flowers.filter(({ x, y }) => isNear(x, y, 280)).length * 3,
  grandmother: ({ knots }) =>
    knots.filter(({ foe }) => foe !== null).length * 3,
  magpie: ({ collar }) => collar.length * 4,
  miller: ({ clouds, handfuls }, isNear) =>
    clouds.filter(({ x, y }) => isNear(x, y, 130)).length * 3 + handfuls,
  warhorse: ({ phase, shoes }) => shoes * 2 + (phase === "gallop" ? 3 : 0),
}

/** What it is worth in health to have got a knack so far, besides what it has done. */
export const promiseOf = (knack: KnackState | null, { foes }: Room): number => {
  if (!knack) return 0
  const promise = promises[knack.of] as (
    state: KnackState,
    isNear: (x: number, y: number, within: number) => boolean,
  ) => number
  return promise(knack, (x, y, within) =>
    foes.some((foe) => Math.hypot(foe.x - x, foe.y - 40 - y) < within),
  )
}
