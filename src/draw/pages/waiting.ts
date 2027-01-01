import { Circle, Container } from "pixi.js"
import { firstName } from "@/src/draw/firstName"
import { fan } from "@/src/draw/glass/cuts"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { ellipse } from "@/src/draw/glass/shapes"
import { parts } from "@/src/sim/parts"
import type { Run } from "@/src/sim/state"
import { createPortrait } from "./portrait"
import { CREAM, createPurse, fitTo, GOLD, say } from "./text"

/*
 * A small window in the dark wall beside that of the title: in there is light on, as a
 * ringer is still on its way. Below it is where that is, and what it has on it.
 */

const PLACE = { x: 166, y: 226 }
const RADIUS = 104
const FRAME = 17
/** The words are between the edge of the stage and the large window. */
const WIDE = 236
/** Where the hero stands in it. */
const FEET = 74

const pane: Glass = [
  {
    points: ellipse(0, 0, RADIUS + FRAME, RADIUS + FRAME, 40),
    colors: ["#8a6a2e", "#a07a34", "#6f5a3a"],
    light: 0.8,
    cut: fan(0, 0, 14),
  },
  {
    points: ellipse(0, 0, RADIUS, RADIUS, 40),
    colors: ["#7a4a9e", "#6a4a9a", "#8a4a92"],
    light: 0.62,
    cut: fan(0, 14, 12),
  },
  {
    points: ellipse(0, 14, 58, 58, 32),
    colors: ["#f5ae52", "#ffc25a"],
    light: 0.8,
    cut: fan(0, 14, 9),
  },
]

export const createWaiting = (onTap: () => void) => {
  const window = createPart(pane).view
  const hero = new Container({ y: FEET })
  const name = say("", 0, 158, { size: 36, color: GOLD })
  const where = say("", 0, 196, { size: 26, color: CREAM })
  const purse = new Container({ y: 238 })
  const view = new Container({
    ...PLACE,
    children: [window, hero, name, where, purse],
    eventMode: "static",
    cursor: "pointer",
    hitArea: new Circle(0, 0, RADIUS + FRAME),
    visible: false,
  })
  view.on("pointertap", onTap)
  let shown: Run | null = null
  let fit = () => {}

  return {
    view,
    show(run: Run | null) {
      view.visible = run !== null
      if (!run || run === shown) return
      shown = run
      for (const box of [hero, purse]) {
        for (const child of box.removeChildren()) {
          child.destroy({ children: true })
        }
      }
      const { ringer, gear, weapon, part, gold } = run
      const portrait = createPortrait(
        ringer.hero,
        { width: 176, height: 150, scale: 1 },
        gear.worn,
        weapon,
      )
      hero.addChild(portrait.view)
      ;({ fit } = portrait)
      name.text = firstName(ringer.name)
      where.text = parts[part].name
      for (const line of [name, where]) fitTo(line, WIDE)
      const amount = createPurse(0, 0, 32)
      amount.draw(gold, 0)
      purse.addChild(amount.view)
    },
    draw(alpha: number) {
      view.alpha = alpha
      fit()
    },
  }
}
