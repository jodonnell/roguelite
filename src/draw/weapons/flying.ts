import { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../between"
import { createPart, type Part } from "../glass/part"
import { createStreaks } from "../glass/streaks"
import type { HeroFigure } from "../look"
import { weaponLooks } from "."

/** How far it turns in a step, and how wide the light behind it is. */
const SPIN = 0.42
const HALF_WIDTH = 24
/** It is drawn as large as in a hero's hand. */
const SCALE = 0.72

/** A weapon that was thrown, for as long as it is on its way. */
export const createFlying = (): Omit<HeroFigure, "spots" | "rim"> => {
  const spinning = new Container({ scale: SCALE })
  const streaks = createStreaks()
  const view = new Container({ children: [streaks.view, spinning] })
  let shown: { name: Run["weapon"]; part: Part } | null = null
  let lastStep = -1
  /** Which way it goes, as there is a new streak for each. */
  let way = ""

  const hold = ({ weapon }: Run) => {
    if (shown?.name === weapon || !weapon) return
    shown?.part.view.destroy({ children: true })
    const { glass, length } = weaponLooks[weapon]
    const part = createPart(glass)
    part.view.x = -length / 2
    spinning.addChild(part.view)
    shown = { name: weapon, part }
  }

  return {
    view,
    blaze: streaks.blaze,
    step(run) {
      const { thrown, swings } = run.hero
      if (run.events.some(({ type }) => type === "room")) streaks.clear()
      if (run.step === lastStep) return
      lastStep = run.step
      streaks.step()
      if (!thrown) return
      hold(run)
      const { x, vx, vy, height, isReturning } = thrown
      const y = thrown.y - height / 2
      const now = `${swings} ${isReturning}`
      if (now !== way) {
        const { bladeLight: colors } = weaponLooks[run.weapon ?? "pretzel"]
        streaks.begin({ colors, taper: 0.5, width: 0.9 })
      }
      way = now
      const speed = Math.hypot(vx, vy)
      if (speed < 1) return
      const across = {
        x: (-vy / speed) * HALF_WIDTH,
        y: (vx / speed) * HALF_WIDTH,
      }
      streaks.add({
        outer: { x: x + across.x, y: y + across.y },
        inner: { x: x - across.x, y: y - across.y },
      })
    },
    draw(run, alpha) {
      const { thrown } = run.hero
      spinning.visible = thrown !== null
      streaks.draw(run.freeze > 0 ? 1 : alpha)
      if (!thrown) return
      const { x, y } = placeOf(thrown, alpha)
      spinning.position.set(x, y - thrown.height / 2)
      const passed = thrown.age + (run.freeze > 0 ? 0 : alpha)
      spinning.rotation = passed * SPIN
    },
  }
}
