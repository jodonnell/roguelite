import { Container, Graphics, Rectangle } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import type { TitleChoice } from "@/src/session/menu"
import { INK } from "@/src/draw/look"
import { keysOf } from "../keys"
import { createNewsStar } from "../newsStar"
import type { Hands } from "../page"
import { CREAM, GOLD, say } from "../text"
import { CHOICES } from "../title"

/*
 * What one can do on a title: the first thing large, with its key before it, and all
 * others small in a row below it.
 */

const FIRST = { size: 84, high: 112 }
const OTHERS = { size: 36, between: 62, y: 80, high: 64 }
/** Between the key and the words that it takes. */
const GAP = 18
const KEY_SCALE = 1.7

/** Where they are: around a middle point, or to the right of an edge. */
export type Place = Readonly<{
  x: number
  y: number
  side: "middle" | "left"
  /** The others get smaller if they are wider than this. */
  most: number
}>

export const createChoices = (hands: Hands, place: Place) => {
  const all = (Object.keys(CHOICES) as TitleChoice[]).map((choice) => {
    const large = say(CHOICES[choice], 0, 0, { size: FIRST.size })
    const small = say(CHOICES[choice], 0, 0, { size: OTHERS.size })
    const target = new Container({ eventMode: "static", cursor: "pointer" })
    target.on("pointerover", () => hands.menu.pointAtTitle(choice))
    target.on("pointertap", () => {
      hands.menu.pointAtTitle(choice)
      hands.press("confirm")
    })
    return { choice, large, small, target }
  })
  /** The key that takes the chosen one, before its words. */
  const cap = new Container()
  let capFor: Device | null = null
  /** At the upper right of the chronicle, while there is something new in it. */
  const star = createNewsStar()
  const line = new Graphics()
  const row = new Container({ y: OTHERS.y })
  const first = new Container()
  const view = new Container({
    x: place.x,
    y: place.y,
    children: [line, row, first, star.view, cap],
  })
  for (const { large, small, target } of all) {
    first.addChild(large)
    row.addChild(small)
    view.addChildAt(target, 0)
  }
  /** Where the chosen one is, for whoever looks at it. */
  const chosen = { x: place.x, y: place.y }

  return {
    view,
    chosen,
    /** Tells of whom one goes on with. */
    nameFirst(choice: TitleChoice, text: string) {
      for (const one of all) if (one.choice === choice) one.large.text = text
    },
    draw(choices: readonly TitleChoice[], isNew: boolean, time: number) {
      const device = hands.device()
      if (capFor !== device) {
        capFor = device
        for (const child of cap.removeChildren()) {
          child.destroy({ children: true })
        }
        cap.addChild(keysOf("confirm", device))
      }
      const isMiddle = place.side === "middle"
      const wide =
        choices.slice(1).reduce((sum, choice) => {
          const one = all.find((other) => other.choice === choice)
          return sum + (one?.small.width ?? 0) + OTHERS.between
        }, 0) - OTHERS.between
      const scale = Math.min(1, place.most / Math.max(1, wide))
      row.scale.set(scale)
      let x = isMiddle ? -wide / 2 : 0
      line.clear()
      star.draw(isNew, time)
      for (const { choice, large, small, target } of all) {
        const at = choices.indexOf(choice)
        const isChosen = choice === hands.menu.title
        large.visible = at === 0
        small.visible = at > 0
        target.visible = at >= 0
        if (at < 0) continue
        const words = at === 0 ? large : small
        words.style.fill = isChosen ? GOLD : CREAM
        if (at === 0) {
          // The key before it stays clear, so that nothing moves as one chooses.
          const room = cap.width + GAP
          large.x = isMiddle ? room / 2 : room + large.width / 2
          const left = large.x - large.width / 2 - room
          const width = large.width + room
          const high = FIRST.high
          target.hitArea = new Rectangle(left, -high / 2, width, high)
          if (isChosen) {
            cap.scale.set(KEY_SCALE)
            cap.position.set(left, 2)
            Object.assign(chosen, { x: place.x + large.x, y: place.y })
          }
          continue
        }
        small.x = x + small.width / 2
        const left = x * scale
        const width = small.width * scale
        target.hitArea = new Rectangle(
          left - (OTHERS.between * scale) / 2,
          OTHERS.y - OTHERS.high / 2,
          width + OTHERS.between * scale,
          OTHERS.high,
        )
        if (choice === "chronicle") {
          star.view.position.set(left + width + 12, OTHERS.y - 20)
        }
        if (isChosen) {
          line
            .roundRect(left - 2, OTHERS.y + 21, width + 4, 9, 4)
            .fill(INK)
            .roundRect(left, OTHERS.y + 23, width, 5, 2)
            .fill(GOLD)
          Object.assign(chosen, {
            x: place.x + left + width / 2,
            y: place.y + OTHERS.y,
          })
        }
        x += small.width + OTHERS.between
      }
      cap.visible = hands.menu.title === choices[0]
    },
  }
}
