import { Container, Graphics } from "pixi.js"
import { aimsNow } from "@/src/sim/conjure"
import type { SpellName } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { clamp01 } from "./between"
import { createPart } from "./glass/part"
import { INK } from "./look"
import { spellLooks } from "./spells"

type AimsView = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

/** How far under the feet it lies, and how large it is there. */
const UNDER = 40
const RADIUS = 26
const PICTURE = 0.5
/** It is there only once it was of use for so long, so that it doesn't flicker. */
const APPEARS = 7
const FADES = 10
/** Whoever has cast a spell so often knows it, and is only reminded. */
const KNOWN = 1
const REMINDER = 0.3
/** So many are enough to understand it. */
const MOST = 3

const createMark = (name: SpellName) => {
  const { emblem, colors } = spellLooks[name]
  const back = new Graphics()
    .circle(0, 0, RADIUS + 3)
    .fill(INK)
    .circle(0, 0, RADIUS)
    .fill(colors[0])
    .circle(0, 0, RADIUS - 4)
    .fill("#2c2358")
    // It points up, at whoever stands there.
    .poly([-9, -RADIUS - 1, 0, -RADIUS - 13, 9, -RADIUS - 1])
    .fill(colors[0])
    .stroke({ color: INK, width: 3, join: "round" })
  const picture = createPart(emblem).view
  picture.scale.set(PICTURE)
  return new Container({ children: [back, picture] })
}

/**
 * The picture of the spell in the floor, under whoever it would be good for if it were
 * cast now. So one learns by looking what it is for, and when.
 */
export const createAimsView = (): AimsView => {
  const view = new Container()
  let shown: SpellName | null = null
  let marks: Container[] = []
  /** Since how many steps it has been of use, up to a few. */
  let since = 0
  let left = 0
  const casts = new Map<SpellName, number>()

  return {
    view,
    step(run) {
      for (const event of run.events) {
        if (event.type !== "spell" || event.deed !== "cast") continue
        casts.set(event.spell, (casts.get(event.spell) ?? 0) + 1)
        since = 0
        left = 0
      }
      const isOfUse = !!aimsNow(run)?.places.length && !run.ending
      since = isOfUse ? since + 1 : 0
      const goal = since > APPEARS ? 1 : 0
      left = clamp01(left + (goal > left ? 1 : -1) / FADES)
    },
    draw(run, alpha) {
      const aims = aimsNow(run)
      const places = aims?.places.slice(0, MOST) ?? []
      if (aims && aims.name !== shown) {
        for (const mark of marks) mark.destroy({ children: true })
        marks = []
        shown = aims.name
      }
      while (shown && marks.length < places.length) {
        const mark = createMark(shown)
        marks.push(mark)
        view.addChild(mark)
      }
      const time = run.step + alpha
      const isKnown = !!shown && (casts.get(shown) ?? 0) >= KNOWN
      const pulse = 1 + Math.sin(time * 0.16) * 0.09
      marks.forEach((mark, i) => {
        const place = places.at(i)
        mark.visible = !!place && left > 0
        if (!place) return
        mark.position.set(place.x, place.y + UNDER)
        mark.scale.set(pulse * (0.6 + 0.4 * left))
        mark.alpha = left * (isKnown ? REMINDER : 1)
      })
    },
  }
}
