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
  up: false,
  dashAt: NEVER,
  castAt: NEVER,
  ...what,
})

/** For how long the witch holds the key for more than a small light. */
const LONG = [12, 26, 48]

/** She gathers light where she stands, or on her way, and turns to throw it. */
const casting = (): Plan[] =>
  [1, -1]
    .flatMap((way) => [
      // As short as it can be, to look that way before she throws.
      plan({ way, after: 0, turnAt: 2, attackAt: 1 }),
      plan({ way: -way, after: way, turnAt: 16, attackAt: 17 }),
      plan({ way: -way, after: way, turnAt: 30, attackAt: 31 }),
      plan({ way, up: true, attackAt: 0, attackFor: 3 }),
      ...LONG.flatMap((attackFor) => [
        plan({ way, after: 0, turnAt: 2, attackAt: 0, attackFor }),
        plan({ way, attackAt: 0, attackFor }),
        plan({
          way: -way,
          after: way,
          turnAt: attackFor,
          attackAt: 0,
          attackFor,
        }),
        plan({ way, jumpAt: 1, attackAt: 0, attackFor }),
      ]),
    ])
    .concat(
      plan({ up: true, attackAt: 0, attackFor: 3 }),
      plan({ up: true, attackAt: 0, attackFor: 26 }),
      plan({ up: true, jumpAt: 1, attackAt: 10, attackFor: 3 }),
    )

const castingInAir = (): Plan[] =>
  [1, 0, -1].flatMap((way) => [
    plan({ way, up: true, jumpAt: 0, attackAt: 0, attackFor: 3 }),
    plan({ way, down: true, attackAt: 0, attackFor: 12 }),
    ...LONG.map((attackFor) =>
      plan({ way, jumpAt: 0, attackAt: 0, attackFor }),
    ),
  ])

/** What a hero with a style of its own may try as well, on the ground and in the air. */
export const OWN_PLANS: Partial<
  Record<HeroName, Readonly<{ ground: readonly Plan[]; air: readonly Plan[] }>>
> = {
  foxglove: { ground: casting(), air: castingInAir() },
}
