import { Container, Graphics } from "pixi.js"
import { FLOORS, SHOULDERS } from "@/src/sim/foes/tallboyarBody"
import type { Run } from "@/src/sim/state"
import { mix } from "../between"
import { words } from "../words"
import { MIDDLE } from "./chest"

/*
 * Each child of the house was stood against him, and a line drawn over its head. Whoever
 * climbs him gets one as well, and it goes up with them.
 */

const CHALK = "#cdbfe6"
const OWN = "#ffd86b"
const RULE_STEP = 60

/** Who was so tall, as the house has it. */
const SAID: readonly Readonly<{ y: number; says: string }>[] = [
  { y: FLOORS[0] - 130, says: "The cook, aged 6" },
  { y: FLOORS[0] - 330, says: "The page, on tiptoe" },
  { y: FLOORS[0] - 520, says: "The page, on the cook" },
  { y: FLOORS[1] - 290, says: "Who let the goat up?" },
  { y: FLOORS[1] - 590, says: "The butler, in heels" },
  { y: FLOORS[1] - 728, says: "The last that was seen of the goat" },
  { y: FLOORS[2] - 90, says: "Nobody yet" },
]

const line = (wide: number, color: string) =>
  new Graphics()
    .moveTo(-wide, 2)
    .lineTo(wide, -1)
    .stroke({ color, width: 4, cap: "round" })

const noted = (says: string, color: string, size: number) => {
  const written = words(says, 0, -size * 0.6, { size, color, hasEdge: true })
  return new Container({ children: [line(64, color), written] })
}

export const createHeights = () => {
  const rule = new Graphics()
  for (let y = FLOORS[0]; y > SHOULDERS; y -= RULE_STEP) {
    const wide = Math.round((FLOORS[0] - y) / RULE_STEP) % 5 ? 12 : 26
    rule.moveTo(MIDDLE - wide, y).lineTo(MIDDLE + wide, y)
  }
  rule.stroke({ color: CHALK, width: 3, alpha: 0.35 })
  const marks = SAID.map(({ y, says }) => {
    const mark = noted(says, CHALK, 27)
    mark.position.set(MIDDLE, y)
    mark.alpha = 0.45
    return mark
  })
  let own: Container | null = null
  let top = FLOORS[0]
  let shown = top
  const view = new Container<Container>({ children: [rule, ...marks] })
  return {
    view,
    step(run: Run) {
      const { hero } = run
      // A line is drawn over who stands, and not over who jumps.
      if (hero.isGrounded) top = Math.min(top, hero.y - hero.height)
      shown = mix(shown, Math.max(top, SHOULDERS + 60), 0.09)
      if (!own) {
        own = noted(`${run.heir.name}, today`, OWN, 31)
        view.addChild(own)
      }
      own.position.set(MIDDLE, shown)
      // What was written there before is wiped out by who passes it.
      marks.forEach((mark, i) => {
        const isNear = Math.abs(SAID[i].y - shown) < 44
        mark.alpha = mix(mark.alpha, isNear ? 0 : 0.45, 0.12)
      })
    },
  }
}
