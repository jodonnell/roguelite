import type { Hero } from "@/src/sim/hero"
import type { HeroName } from "@/src/sim/heroes"
import { isGathered } from "@/src/sim/heroes/styles/foxglove"
import { type Input, NO_INPUT } from "@/src/sim/input"
import type { Stats } from "@/src/sim/stats"

/** What it may hold from now on. */
export type Plan = Readonly<{
  way: number
  after: number
  turnAt: number
  /** For how many steps jump is held, from which step on. */
  jumpAt: number
  jumpFor: number
  /** It lets itself fall through a platform, or plunges. */
  down: boolean
  /** From which step on it holds the attack, and for how many. */
  attackAt: number
  attackFor: number
  /** It holds the attack until all has gathered, and only then turns. */
  gathers: boolean
  /** It holds up for as long as it holds the attack. */
  up: boolean
  dashAt: number
  /** For how many steps it holds that, and the key of its knack from which step on. */
  dashFor: number
  castAt: number
  castFor: number
  conjureAt: number
  /** It aims up, or down, as it casts. */
  aims: "up" | "down" | null
}>

export const NEVER = 1000
export const plan = (what: Partial<Plan>): Plan => ({
  way: 0,
  after: what.way ?? 0,
  turnAt: NEVER,
  jumpAt: NEVER,
  jumpFor: NEVER,
  down: false,
  attackAt: NEVER,
  attackFor: 1,
  gathers: false,
  up: false,
  dashAt: NEVER,
  dashFor: 1,
  castAt: NEVER,
  castFor: 1,
  conjureAt: NEVER,
  aims: null,
  ...what,
})

/**
 * The miller holds his attack for a heave or a quake, and thinks anew meanwhile
 * how much longer.
 */
const HOLDS = [6, 14, 24, 52]
const held = [1, -1, 0].flatMap((way) =>
  HOLDS.map((attackFor) => plan({ way, attackAt: 0, attackFor })),
)

/** He rolls up to them, and brings down what that has wound up, or holds it a little more. */
const rolledIn = [1, -1].flatMap((way) =>
  [10, 16, 21, 30].flatMap((attackAt) =>
    [1, 12].map((attackFor) =>
      plan({ way, dashAt: 1, dashFor: attackAt, attackAt, attackFor }),
    ),
  ),
)

/** She throws small lights, or gathers a large one where she stands or on her way. */
const casting = (): Plan[] =>
  [1, -1]
    .flatMap((way) => [
      // As short as it can be, to look that way before she throws.
      plan({ way, after: 0, turnAt: 2, attackAt: 1 }),
      plan({ way: -way, after: way, turnAt: 16, attackAt: 17 }),
      plan({ way: -way, after: way, turnAt: 30, attackAt: 31 }),
      plan({ way, up: true, attackAt: 0, attackFor: 3 }),
      // Over an edge, at whoever is below.
      plan({ way, down: true, attackAt: 0, attackFor: 3 }),
      plan({ way, down: true, attackAt: 0, gathers: true }),
      plan({ way, after: 0, turnAt: 2, attackAt: 0, gathers: true }),
      plan({ way, attackAt: 0, gathers: true }),
      plan({ way: -way, after: way, attackAt: 0, gathers: true }),
      plan({ way, jumpAt: 1, attackAt: 0, gathers: true }),
      plan({ way: -way, after: way, jumpAt: 1, attackAt: 0, gathers: true }),
    ])
    .concat(
      plan({ attackAt: 0, gathers: true }),
      plan({ jumpAt: 1, attackAt: 0, gathers: true }),
      plan({ up: true, attackAt: 0, attackFor: 3 }),
      plan({ up: true, attackAt: 0, gathers: true }),
      plan({ up: true, jumpAt: 1, attackAt: 10, attackFor: 3 }),
      // She goes up, and comes down staff first: the key is held for that.
      ...[1, 0, -1].flatMap((way) =>
        [9, 18].map((attackAt) =>
          plan({ way, jumpAt: 1, down: true, attackAt, attackFor: 16 }),
        ),
      ),
    )

const castingInAir = (): Plan[] =>
  [1, 0, -1].flatMap((way) => [
    plan({ way, up: true, jumpAt: 0, attackAt: 0, attackFor: 3 }),
    plan({ way, down: true, attackAt: 0, attackFor: 12 }),
    plan({ way, jumpAt: 0, attackAt: 0, gathers: true }),
    plan({ way: -way, after: way, jumpAt: 0, attackAt: 0, gathers: true }),
  ])
const SIDES = [1, -1]
/** He charges and strikes out of that, or tolls the bell. */
const charges = SIDES.flatMap((way) => [
  plan({ way, dashAt: 1, attackAt: 8 }),
  plan({ way, dashAt: 1, attackAt: 17 }),
  plan({ way, dashAt: 1, turnAt: 18, after: -way, attackAt: 24 }),
])
export const TOLL = plan({ castAt: 0, attackAt: 2 })
const guardOnGround: readonly Plan[] = [...charges, TOLL]
const guardInAir: readonly Plan[] = [
  TOLL,
  ...SIDES.map((way) => plan({ way, dashAt: 1 })),
]

/** It holds the key for as long as it means to stab. */
const stabbing = { attackFor: 40 }
/** Through a foe and back at it, over it, or around it. */
const magpieOnGround: readonly Plan[] = [
  ...SIDES.flatMap((way) => [
    plan({ way, dashAt: 1, attackAt: 11, turnAt: 10, after: 0, ...stabbing }),
    plan({ way, dashAt: 9, attackAt: 19, turnAt: 18, after: 0, ...stabbing }),
    plan({ way, jumpAt: 1, dashAt: 9, attackAt: 19, ...stabbing }),
    plan({ way, attackAt: 1, ...stabbing }),
    plan({ way, attackAt: 1, turnAt: 3, after: 0, ...stabbing }),
    plan({ way, jumpAt: 1, attackAt: 9, ...stabbing }),
    plan({ way, jumpAt: 1, attackAt: 9, turnAt: 14, after: 0, ...stabbing }),
    plan({
      way,
      jumpAt: 1,
      attackAt: 16,
      turnAt: 16,
      after: -way,
      ...stabbing,
    }),
  ]),
  plan({ attackAt: 1, ...stabbing }),
  plan({ jumpAt: 1, attackAt: 9, ...stabbing }),
]
const magpieInAir: readonly Plan[] = [
  ...SIDES.flatMap((way) => [
    plan({ way, dashAt: 1, attackAt: 11, turnAt: 10, after: 0, ...stabbing }),
    plan({ way, attackAt: 1, ...stabbing }),
    plan({ way, attackAt: 1, turnAt: 4, after: 0, ...stabbing }),
    plan({ way, attackAt: 1, turnAt: 4, after: -way, ...stabbing }),
  ]),
  plan({ attackAt: 1, ...stabbing }),
]
/**
 * The grandmother lunges when they come into reach, backs off until they do, and
 * steps back to answer.
 */
const lunges = [1, -1, 0].flatMap((way) => [
  ...[4, 14, 20].map((attackAt) => plan({ way, attackAt })),
  // A step the other way first, to be the right distance away.
  plan({ way, after: 0, turnAt: 8, attackAt: 9 }),
])
const ripostes = [1, -1, 0].flatMap((way) =>
  [0, 5, 10].flatMap((dashAt) => [
    plan({ way, dashAt, attackAt: dashAt + 5 }),
    plan({ way, dashAt, attackAt: dashAt + 14 }),
  ]),
)

/** The horse runs up, wheels round, kicks itself off, or takes a shoe for it. */
const rides = SIDES.flatMap((way) => [
  plan({ way, dashAt: 1 }),
  plan({ way, dashAt: 14, after: -way, turnAt: 15 }),
  plan({ way, dashAt: 30, after: -way, turnAt: 31 }),
  plan({ way, castAt: 1 }),
  plan({ way, castAt: 1, jumpAt: 30 }),
  plan({ way, castAt: 1, attackAt: 24 }),
  plan({ way, castAt: 1, dashAt: 36, after: -way, turnAt: 37 }),
  plan({ way, attackAt: 1, turnAt: 3, after: -way }),
  plan({ way, attackAt: 1, turnAt: 3, after: -way, dashAt: 44 }),
  plan({ way, attackAt: 16 }),
  plan({ way, attackAt: 26 }),
])

/** It throws, dives under them, and comes up again. */
const dives = SIDES.flatMap((way) => [
  plan({ way, dashAt: 1, after: 0, turnAt: 30 }),
  plan({ way, attackAt: 1, turnAt: 3, after: -way }),
])
/** It fishes for as long as it has time, or turns its load first, to throw what fits. */
const fishing = [
  plan({ castAt: 0, castFor: 38 }),
  plan({ castAt: 0, castFor: 50, attackAt: 52 }),
  ...SIDES.flatMap((way) => [
    plan({ way, castAt: 0, castFor: 2, after: 0, turnAt: 3 }),
    plan({ way, castAt: 0, castFor: 2, attackAt: 4, after: 0, turnAt: 7 }),
  ]),
]

/** She points as she goes, and lets herself be carried out of the way. */
const points = [1, -1, 0].flatMap((way) => [
  plan({ way, attackAt: 1, attackFor: 40 }),
  plan({ way, attackAt: 1, turnAt: 3, after: -way }),
  plan({ way, jumpAt: 1, attackAt: 2, attackFor: 40 }),
  // At who hangs over her.
  plan({ way, up: true, attackAt: 1, attackFor: 40 }),
])

/**
 * What the magpie always thinks of with her key: to rob who is near, and to stab at once,
 * or to throw what she has, from where she is or from a jump.
 */
export const THEFTS: readonly Plan[] = [
  ...[1, -1].flatMap((way) => [
    plan({ way, castAt: 0, castFor: 2, turnAt: 2, after: 0 }),
    plan({ way, castAt: 0, castFor: 2, attackAt: 11, turnAt: 10, after: 0 }),
    plan({ way, castAt: 0, castFor: 2, turnAt: 3, after: -way }),
    plan({ way, castAt: 6, castFor: 2, jumpAt: 1 }),
    plan({ way, castAt: 0, castFor: 2, aims: "up", turnAt: 3, after: 0 }),
  ]),
  plan({ castAt: 0, castFor: 2, attackAt: 2, attackFor: 40 }),
  plan({ castAt: 0, castFor: 2, aims: "up" }),
  plan({ castAt: 0, castFor: 2, aims: "down" }),
].map((one) => (one.attackAt === 11 ? { ...one, attackFor: 40 } : one))

/**
 * What the miller always thinks of with his: to throw flour while his stone is up, and
 * then to bring that down in all of it, or to light a handful at once.
 */
export const SACKS: readonly Plan[] = [1, -1, 0].flatMap((way) => [
  ...[24, 52].map((attackFor) =>
    plan({ way, attackAt: 0, attackFor, castAt: 1, castFor: 2 }),
  ),
  plan({ way, castAt: 0, castFor: 2, attackAt: 5, attackFor: 14 }),
  plan({ way, castAt: 0, castFor: 2, attackAt: 5, attackFor: 46 }),
])

/** What a hero with a style of its own may try as well, on the ground and in the air. */
export const OWN_PLANS: Partial<
  Record<HeroName, Readonly<{ ground: readonly Plan[]; air: readonly Plan[] }>>
> = {
  angler: { ground: [...dives, ...fishing], air: dives },
  beekeeper: { ground: points, air: points },
  bellguard: { ground: guardOnGround, air: guardInAir },
  foxglove: { ground: casting(), air: castingInAir() },
  grandmother: { ground: [...lunges, ...ripostes], air: ripostes },
  magpie: { ground: magpieOnGround, air: magpieInAir },
  miller: { ground: [...held, ...rolledIn], air: held },
  warhorse: { ground: rides, air: [] },
}

const WAYS = [1, -1, 0] as const
/** All that may come to its mind besides running, jumping and hitting. */
export const TRICKS = [
  ...WAYS.flatMap((way) => [
    plan({ way, castAt: 0, castFor: 2 }),
    plan({ way, castAt: 5, castFor: 2 }),
    plan({ way, castAt: 0, castFor: 2, aims: "up" }),
    plan({ way, castAt: 0, castFor: 2, aims: "down" }),
    plan({ way, castAt: 0, castFor: 2, attackAt: 12 }),
    plan({ way, castAt: 8, castFor: 2, jumpAt: 1 }),
    plan({ way, castAt: 0, castFor: 18 }),
    plan({ way, castAt: 0, castFor: 50 }),
    plan({ way, attackAt: 0, attackFor: 24 }),
    plan({ way, attackAt: 0, attackFor: 60 }),
    // What some do with this key is no dash, and is held.
    plan({ way, dashAt: 0 }),
    plan({ way, dashAt: 0, dashFor: 24 }),
    plan({ way, dashAt: 0, dashFor: 50, attackAt: 14 }),
  ]),
  plan({ castAt: 0, castFor: 2, attackAt: 20 }),
  plan({ castAt: 8, castFor: 2 }),
]
export const CONJURES = WAYS.flatMap((way) => [
  plan({ way, conjureAt: 0 }),
  plan({ way, conjureAt: 8, jumpAt: 1 }),
])

export const inputOf = (
  p: Plan,
  step: number,
  hero: Hero,
  stats: Stats,
): Input => {
  const isFull = hero.move === "swing" && isGathered(hero, stats)
  const turns = p.gathers && p.turnAt === NEVER ? isFull : step >= p.turnAt
  const way = turns ? p.after : p.way
  const attackFor = p.gathers ? (isFull ? 0 : NEVER) : p.attackFor
  // Down is held to drop at once, and in a plunge only as it begins.
  const isPlunge = p.down && p.attackAt < NEVER
  return {
    ...NO_INPUT,
    left: way < 0,
    right: way > 0,
    up:
      p.aims === "up" ||
      (p.up &&
        step >= p.attackAt &&
        (p.gathers || step <= p.attackAt + p.attackFor)),
    jump: step >= p.jumpAt && step < p.jumpAt + p.jumpFor,
    down:
      p.aims === "down" ||
      (p.down && (isPlunge ? step >= p.attackAt : step < 4)),
    attack:
      step >= p.attackAt &&
      step < p.attackAt + attackFor &&
      // What is held already can only be held on.
      (attackFor > 1 || !hero.held.attack),
    dash: step >= p.dashAt && step < p.dashAt + p.dashFor,
    spell: step >= p.castAt && step < p.castAt + p.castFor,
    conjure: step === p.conjureAt,
  }
}

/** The rest of a plan that was begun so many steps ago. */
export const restOf = (p: Plan, steps: number): Plan => {
  const earlier = (at: number) => (at === NEVER ? NEVER : at - steps)
  return {
    ...p,
    turnAt: earlier(p.turnAt),
    jumpAt: earlier(p.jumpAt),
    attackAt: earlier(p.attackAt),
    dashAt: earlier(p.dashAt),
    castAt: earlier(p.castAt),
    conjureAt: earlier(p.conjureAt),
  }
}
export const isTrick = (p: Plan) =>
  p.castAt < NEVER || p.conjureAt < NEVER || p.attackFor > 1 || p.dashFor > 1
