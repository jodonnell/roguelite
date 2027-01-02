import { foes } from "@/src/sim/foes"
import type { Foe, FoeKind } from "@/src/sim/foes/foe"

/**
 * Makes a beetle as small as it was when what heroes do was played and approved. How far
 * that reaches and throws is tried on a body of this size, whatever beetles look like now.
 */
export const standIn = <Body extends Foe>(foe: Body): Body =>
  Object.assign(foe, { width: 96, height: 64 })

const brow: Partial<FoeKind> = {
  width: 92,
  height: 84,
  weight: 2.4,
  guards: ({ mood, facing }, _, direction) =>
    mood !== "rest" && direction !== facing,
}

/**
 * Hardly any foe has a guard that one can simply stand before. Tests of what a guard does
 * call this: in them, the buttress is small, and bears each blow on its brow.
 */
export const shieldTheButtress = () => {
  const goat: Partial<FoeKind> = foes.buttress
  const { width, height, weight } = goat
  beforeAll(() => {
    Object.assign(goat, brow)
  })
  afterAll(() => {
    Object.assign(goat, { width, height, weight, guards: undefined })
  })
}
