import { Container } from "pixi.js"
import { isRecord } from "@/src/session/record"
import type { Legacy } from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import { turns } from "../turns"
import { words } from "../words"
import { createRays } from "./rays"

/*
 * More gold than anybody of the family ever had: the coin shines, and a word under it
 * says why. It is told once in a run, when the fight is over and nobody else speaks.
 */

const COMES = 0.3
const STAYS = 2.6
const GOES = 0.5
const ALL = COMES + STAYS + GOES
const REACH = 92
/** From the coin to the words, which are under the amount. */
const WORDS_AT = { x: 28, y: 37 }

export const createGoldRecord = () => {
  const rays = createRays("#ffd45e")
  const says = words("The most gold ever!", WORDS_AT.x, WORDS_AT.y, {
    size: 27,
    color: "#ffd45e",
    hasEdge: true,
  })
  says.anchor.set(0, 0.5)
  const view = new Container({ children: [rays.view, says], visible: false })
  let shownIn: Run | null = null
  let hadRecord = false
  let age = Infinity

  return {
    view,
    draw(run: Run, { family }: Legacy, seconds: number) {
      const hasRecord = isRecord(run.gold, family)
      if (run !== shownIn) {
        shownIn = run
        age = Infinity
        hadRecord = hasRecord
      }
      if (hasRecord && !hadRecord && !run.ending) {
        age = 0
        hadRecord = true
      }
      const mayTell =
        age < ALL && !run.ending && turns.ask("record", "find", says.text)
      // Until it has begun, it waits for its turn.
      if (mayTell || age > 0) age += seconds
      view.visible = mayTell
      if (!view.visible) return
      const come = 1 - (1 - Math.min(1, age / COMES)) ** 3
      const go = Math.min(1, (ALL - age) / GOES)
      rays.draw(age, REACH * (0.5 + 0.5 * come), come * go)
      says.alpha = come * go
      says.x = WORDS_AT.x - 26 * (1 - come)
    },
  }
}
