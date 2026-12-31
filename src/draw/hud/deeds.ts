import { Container, Graphics } from "pixi.js"
import { type DeedName, deedOf } from "@/src/sim/deeds"
import type { Run } from "@/src/sim/state"
import { pictureOf } from "../deeds"
import { INK } from "../look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../size"
import { words } from "../words"

const SIZE = { width: 400, height: 96 }
const AT = { x: STAGE_WIDTH - 24, y: STAGE_HEIGHT - 24 }
const STAYS_SECONDS = 4
const COMES_SECONDS = 0.35

/** Tells what has just gone into the chronicle, in the corner, one after another. */
export const createDeedsNote = () => {
  const card = new Container()
  const view = new Container({ children: [card], visible: false })
  let shownIn: Run | null = null
  let waiting: DeedName[] = []
  let age = Infinity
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
    const lines = [
      words("For the chronicle", from, -66, { size: 21, color: "#b9b6e0" }),
      words(deedOf(name).name, from, -34, { size: 30, color: "#ffd45e" }),
    ]
    for (const line of lines) {
      line.anchor.set(0, 0.5)
      const free = -from - 16
      if (line.width > free) line.scale.set(free / line.width)
    }
    card.addChild(plate, picture, ...lines)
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
    },
    draw(seconds: number) {
      age += seconds
      if (age > STAYS_SECONDS) {
        const next = waiting.shift()
        view.visible = !!next
        if (!next) return
        put(next)
        age = 0
      }
      const way = Math.min(age, STAYS_SECONDS - age) / COMES_SECONDS
      const part = Math.max(0, Math.min(1, way))
      const eased = 1 - (1 - part) ** 3
      card.position.set(x, AT.y + (SIZE.height + 40) * (1 - eased))
    },
  }
}
