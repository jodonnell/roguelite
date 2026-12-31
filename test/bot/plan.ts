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

/** What a hero with a style of its own may try as well, on the ground and in the air. */
export const OWN_PLANS: Partial<
  Record<HeroName, Readonly<{ ground: readonly Plan[]; air: readonly Plan[] }>>
> = {
  foxglove: { ground: casting(), air: castingInAir() },
}
