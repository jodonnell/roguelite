import { Container } from "pixi.js"
import { chick } from "@/src/draw/foes/chick"
import { createHalo } from "@/src/draw/glass/halo"
import { createPart } from "@/src/draw/glass/part"
import { DANGER, FRIENDLY, type ShotView, turnAhead } from "./shotView"

const flyingChick = chick("flying")
const dizzyChick = chick("dizzy")
const CHICK_SCALE = 0.62

/** Whatever has a halo, and whatever hasn't. */
export const atticShotGlass = [flyingChick, dizzyChick]

/** The shots of the foes from the attic, the tower, the library and the greenhouse. */
export const atticShots = {
  chick() {
    const halo = createHalo(flyingChick)
    const flying = new Container({
      children: [halo, createPart(flyingChick).view],
    })
    const dizzy = createPart(dizzyChick).view
    const view = new Container({ children: [flying, dizzy] })
    return {
      view,
      draw(shot, age) {
        const { isDown = false, isFriendly, vx, vy } = shot
        flying.visible = !isDown
        dizzy.visible = isDown
        halo.tint = isFriendly ? FRIENDLY : DANGER
        view.scale.set(CHICK_SCALE)
        if (!isDown) {
          turnAhead(view, shot)
          view.rotation += Math.sin(age * 0.9) * 0.12
          // It is the right way up, whichever way it goes.
          view.scale.y *= vx < 0 ? -1 : 1
          return
        }
        // It tumbles, sits up, and sees stars.
        const isFalling = Math.abs(vy) > 1
        view.rotation = isFalling
          ? age * 0.3
          : -Math.PI / 2 + Math.sin(age * 0.14) * 0.3
      },
    }
  },
  tread: () => ({ view: new Container(), draw() {} }),
} satisfies Record<string, () => ShotView>
