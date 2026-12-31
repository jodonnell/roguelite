import type { Body } from "./body"

/** A weapon that has left the hand, and comes back to it. */
export type Thrown = Body & {
  isReturning: boolean
  /** For how many steps it has flown. */
  age: number
  /** What it has hit on this way already, by number. */
  struck: number[]
}

/** Makes it turn round, wherever it is. It can hit all again on its way. */
export const callBack = (thrown: Thrown) => {
  if (thrown.isReturning) return
  thrown.isReturning = true
  thrown.struck = []
  thrown.vx = 0
  thrown.vy = 0
}
