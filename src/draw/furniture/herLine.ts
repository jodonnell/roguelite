import { STAGE_WIDTH } from "../stage"
import { words } from "../words"

/** She says it as she honks. Over her name, it is clear of the "!" at her first attack. */
const FROM = 84
const COMES = 14
const UNTIL = 226
const GOES = 24
const Y = 172

/** What a lord says of its idea as it wakes, in one short line. */
export const createLine = (text: string) => {
  const view = words(text, STAGE_WIDTH / 2, Y, {
    size: 52,
    color: "#fff0d0",
    hasEdge: true,
  })
  view.alpha = 0
  let steps = 0
  return {
    view,
    step() {
      steps += 1
      const come = (steps - FROM) / COMES
      const go = (UNTIL - steps) / GOES
      view.alpha = Math.max(0, Math.min(1, come, go))
    },
  }
}
