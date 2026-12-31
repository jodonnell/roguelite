import type { Thrown } from "./thrown"

/** Makes it turn round, wherever it is. It can hit all again on its way. */
export const callBack = (thrown: Thrown) => {
  if (thrown.isReturning) return
  thrown.isReturning = true
  thrown.struck = []
  thrown.vx = 0
  thrown.vy = 0
}
