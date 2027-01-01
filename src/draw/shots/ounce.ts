import { Container } from "pixi.js"
import { createPart } from "../glass/part"
import { ounce } from "../ounces"
import { shotGlass, type ShotView } from "./shotView"

/* One of the Ounces, thrown. */

const flung = ounce("wide")

export const ounceShotGlass = [flung]

export const ounceShots = {
  ounce(glow) {
    const flying = shotGlass(flung, glow)
    const lying = createPart(ounce("calm")).view
    const view = new Container({ children: [flying, lying] })
    return {
      view,
      draw(shot, age) {
        const isDown = !!shot.isDown
        flying.visible = !isDown
        lying.visible = isDown
        flying.rotation = age * 0.13 * Math.sign(shot.vx || 1)
        // It is a little too long in the pan, and looks around.
        lying.rotation = Math.sin(age / 14) * 0.08
        const left = (shot.lasts ?? 1e3) - age
        view.alpha = isDown ? Math.max(0, Math.min(1, left / 20)) : 1
      },
    }
  },
} satisfies Record<string, (glow: string) => ShotView>
