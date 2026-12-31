import { Container, Graphics } from "pixi.js"
import { type DeedName, deedOf } from "@/src/sim/deeds"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { pictureOf } from "../deeds"
import { INK } from "../look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../size"
import { turns } from "../turns"
import { words } from "../words"

const SIZE = { width: 400, height: 96 }
const AT = { x: STAGE_WIDTH - 24, y: STAGE_HEIGHT - 24 }
const STAYS_STEPS = 4 * STEPS_PER_SECOND
/** The name of the room is read first. */
const AFTER_PEACE = 5 * STEPS_PER_SECOND
const COMES_STEPS = 0.35 * STEPS_PER_SECOND

/**
 * Tells what has just gone into the chronicle, in the corner, one after another. It
 * waits until the room is won: nobody is praised in the middle of a fight.
 */
export const createDeedsNote = () => {
  const card = new Container()
  const view = new Container({ children: [card], visible: false })
  let shownIn: Run | null = null
  let waiting: DeedName[] = []
  let told = ""
  let age = Infinity
  let peace = 0
  /** At the left, if the way deeper is behind its place at the right. */
  let x = AT.x

  const put = (name: DeedName) => {
    for (const child of card.removeChildren()) child.destroy({ children: true })
    const { width, height } = SIZE
    const plate = new Graphics()
      .roundRect(-width, -height, width, height, 10)
      .fill(INK)
      .roundRect(-width + 5, -height + 5, width - 10, height - 10, 7)
      .fill("#2a2768")
      .roundRect(-width + 5, -height + 5, height - 10, height - 10, 7)
      .fill("#c4588e")
    const picture = pictureOf(name)
    picture.scale.set(0.76)
    picture.position.set(-width + height / 2, -height / 2)
    const from = -width + height + 12
    const line = words(deedOf(name).name, from, -height / 2, {
      size: 32,
      color: "#ffd45e",
    })
    line.anchor.set(0, 0.5)
    const free = -from - 16
    if (line.width > free) line.scale.set(free / line.width)
    card.addChild(plate, picture, line)
  }

  return {
    view,
    step(run: Run) {
      if (run !== shownIn) {
        shownIn = run
        waiting = []
        age = Infinity
      }
      const isTaken = run.way?.side === "right"
      x = isTaken ? STAGE_WIDTH - AT.x + SIZE.width : AT.x
      // What the end brings is shown in the chronicle itself.
      if (run.ending) return
      for (const event of run.events) {
        if (event.type === "deed") waiting.push(event.deed)
      }
      age += 1
      peace = isWon(run.rooms[run.at]) ? peace + 1 : 0
      if (age <= STAYS_STEPS) {
        // Whatever matters more has it go.
        const goes = STAYS_STEPS - COMES_STEPS
        if (!turns.ask("deed", "place", told)) age = Math.max(age, goes)
        return
      }
      view.visible = false
      const [next] = waiting
      if (!next || peace < AFTER_PEACE) return
      const line = deedOf(next).name
      if (!turns.ask("deed", "place", line)) return
      waiting.shift()
      told = line
      put(next)
      view.visible = true
      age = 0
    },
    draw() {
      const way = Math.min(age, STAYS_STEPS - age) / COMES_STEPS
      const part = Math.max(0, Math.min(1, way))
      const eased = 1 - (1 - part) ** 3
      card.position.set(x, AT.y + (SIZE.height + 40) * (1 - eased))
    },
  }
}
