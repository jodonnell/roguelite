import { Container, Graphics } from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import { giftKindOf } from "@/src/sim/happenings/gifts"
import { giftOf } from "@/src/sim/happenings/gifts/give"
import type { Run } from "@/src/sim/state"
import { CREAM, GOLD, say } from "../pages/text"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../stage"

const Y = STAGE_HEIGHT - 118
const HIDDEN = 210
/** Long enough to read it twice, and something small once. */
const STAYS = 330
const STAYS_SHORT = 170
const WIDE = 860

type Words = Readonly<{ title: string; does: string; stays: number }>
type GiftEvent = GameEvent & { type: "gift" }

/** What it has just done, in a few words, if that isn't seen by itself. */
const wordsOf = (run: Run, { gift, what, gold }: GiftEvent): Words | null => {
  const { title, does } = giftKindOf(gift)
  const short = (first: string, second: string) => ({
    title: first,
    does: second,
    stays: STAYS_SHORT,
  })
  if (what === "comes") return { title, does, stays: STAYS }
  if (what === "takes") {
    const owes = giftOf(run, "debt")?.counts.owes ?? 0
    return short(`The pig takes ${-gold}`, `${owes} still to go.`)
  }
  if (what === "is even") {
    return gift === "debt"
      ? short("Even with the pig", "It trots off to lend to somebody else.")
      : short("Even!", "Somebody has remembered.")
  }
  if (what === "opens") {
    return short("The parcel opens", "It was a hot-water bottle.")
  }
  if (what === "comes true") {
    return short("The wish comes true", "Somebody's seventh. It was you.")
  }
  return null
}

/** Says at the foot of the screen what has come of a happening. */
export const createCard = () => {
  const plate = new Graphics()
  const title = say("", 0, -24, { size: 34, color: GOLD, isBare: true })
  const does = say("", 0, 20, {
    size: 29,
    color: CREAM,
    isBare: true,
    wrap: WIDE,
  })
  const view = new Container({
    children: [plate, title, does],
    x: STAGE_WIDTH / 2,
    y: Y + HIDDEN,
    visible: false,
  })
  const waiting: Words[] = []
  let shownIn: Run | null = null
  let left = 0

  const show = (words: Words) => {
    left = words.stays
    title.text = words.title
    does.text = words.does
    does.style.wordWrapWidth = WIDE
    const a = Math.max(title.width, does.width) / 2 + 42
    const b = 32 + does.height / 2
    title.y = -b + 34
    does.y = b - 18 - does.height / 2
    const outline = [
      -a + 10, -b, a - 14, -b - 3, a, -b + 14, a - 3, b - 10, a - 18, b, -a + 16,
      b + 3, -a, b - 14, -a + 2, -b + 12,
    ] // prettier-ignore
    plate
      .clear()
      .poly(outline)
      .fill({ color: "#231b45", alpha: 0.96 })
      .stroke({ color: "#120e24", width: 12, join: "round" })
      .poly(outline)
      .stroke({ color: "#c99a35", width: 3.5, join: "round" })
  }

  return {
    view,
    step(run: Run) {
      if (run !== shownIn) {
        shownIn = run
        waiting.length = 0
        left = 0
        view.y = Y + HIDDEN
      }
      for (const event of run.events) {
        const words = event.type === "gift" ? wordsOf(run, event) : null
        if (words) waiting.push(words)
      }
      left = Math.max(0, left - 1)
      const next = left === 0 && view.y > Y + HIDDEN - 8 && waiting.shift()
      if (next) show(next)
      const to = left > 0 && !run.ending ? Y : Y + HIDDEN
      view.y += (to - view.y) * 0.16
      view.visible = view.y < Y + HIDDEN - 2
    },
  }
}
