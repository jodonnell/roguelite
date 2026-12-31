import type { HeroName } from "@/src/sim/heroes"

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
  castAt: number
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
  castAt: NEVER,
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

/** She throws small lights, or gathers a large one where she stands or on her way. */
const casting = (): Plan[] =>
  [1, -1]
    .flatMap((way) => [
      // As short as it can be, to look that way before she throws.
      plan({ way, after: 0, turnAt: 2, attackAt: 1 }),
      plan({ way: -way, after: way, turnAt: 16, attackAt: 17 }),
      plan({ way: -way, after: way, turnAt: 30, attackAt: 31 }),
      plan({ way, up: true, attackAt: 0, attackFor: 3 }),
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
const tolls = [plan({ castAt: 0, attackAt: 2 })]
const guardOnGround: readonly Plan[] = [...charges, ...tolls]
const guardInAir: readonly Plan[] = [
  ...tolls,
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
  [0, 5].flatMap((dashAt) => [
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

/** She points as she goes, and lets herself be carried out of the way. */
const points = [1, -1, 0].flatMap((way) => [
  plan({ way, attackAt: 1, attackFor: 40 }),
  plan({ way, attackAt: 1, turnAt: 3, after: -way }),
  plan({ way, jumpAt: 1, attackAt: 2, attackFor: 40 }),
])

/** What a hero with a style of its own may try as well, on the ground and in the air. */
export const OWN_PLANS: Partial<
  Record<HeroName, Readonly<{ ground: readonly Plan[]; air: readonly Plan[] }>>
> = {
  angler: { ground: dives, air: dives },
  beekeeper: { ground: points, air: points },
  bellguard: { ground: guardOnGround, air: guardInAir },
  foxglove: { ground: casting(), air: castingInAir() },
  grandmother: { ground: [...lunges, ...ripostes], air: ripostes },
  magpie: { ground: magpieOnGround, air: magpieInAir },
  miller: { ground: held, air: held },
  warhorse: { ground: rides, air: [] },
}
