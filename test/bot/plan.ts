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
  dashAt: NEVER,
  castAt: NEVER,
  ...what,
})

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

/** What a hero with a style of its own may try as well, on the ground and in the air. */
export const OWN_PLANS: Partial<
  Record<HeroName, Readonly<{ ground: readonly Plan[]; air: readonly Plan[] }>>
> = { grandmother: { ground: [...lunges, ...ripostes], air: ripostes } }
