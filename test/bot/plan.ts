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
 * The miller holds his attack for a heave or a quake, and thinks anew meanwhile
 * how much longer.
 */
const HOLDS = [6, 14, 24, 52]
const held = [1, -1, 0].flatMap((way) =>
  HOLDS.map((attackFor) => plan({ way, attackAt: 0, attackFor })),
)

/** What a hero with a style of its own may try as well, on the ground and in the air. */
export const OWN_PLANS: Partial<
  Record<HeroName, Readonly<{ ground: readonly Plan[]; air: readonly Plan[] }>>
> = { miller: { ground: held, air: held } }
