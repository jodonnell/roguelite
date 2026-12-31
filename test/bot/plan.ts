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

/** He charges and strikes out of that, or tolls the bell. */
const charges = [1, -1].flatMap((way) => [
  plan({ way, dashAt: 1, attackAt: 8 }),
  plan({ way, dashAt: 1, attackAt: 17 }),
  plan({ way, dashAt: 1, turnAt: 18, after: -way, attackAt: 24 }),
])
const tolls = [plan({ castAt: 0, attackAt: 2 })]
const guardOnGround: readonly Plan[] = [...charges, ...tolls]
const guardInAir: readonly Plan[] = [
  ...tolls,
  ...[1, -1].map((way) => plan({ way, dashAt: 1 })),
]

/** What a hero with a style of its own may try as well, on the ground and in the air. */
export const OWN_PLANS: Partial<
  Record<HeroName, Readonly<{ ground: readonly Plan[]; air: readonly Plan[] }>>
> = { bellguard: { ground: guardOnGround, air: guardInAir } }
