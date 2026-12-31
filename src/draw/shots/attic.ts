import { Container } from "pixi.js"
import { chick } from "@/src/draw/foes/chick"
import { createHalo } from "@/src/draw/glass/halo"
import { createPart } from "@/src/draw/glass/part"
import type { Glass } from "@/src/draw/glass/paintPart"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import {
  DANGER,
  FRIENDLY,
  SCALE,
  type ShotView,
  turnAhead,
  withHalo,
} from "./shotView"

const flyingChick = chick("flying")
const dizzyChick = chick("dizzy")
const CHICK_SCALE = 0.62

/** A seed under its parachute, which flies seed first, to the right. */
const seed: Glass = [
  {
    points: limb([-18, 0, 16, 0], [2.2, 2.6]),
    colors: ["#c88a4a"],
    outer: 3.4,
  },
  {
    points: [
      -8, 0, -16, 9, -15, 20, -24, 15, -32, 19, -32, 8, -40, 0, -32, -8, -32,
      -19, -24, -15, -15, -20, -16, -9,
    ],
    colors: ["#ffffff", "#cfeaff"],
    light: 1.25,
    outer: 4,
    inner: 2,
    cut: (x, y) => (y < -6 ? 0 : y < 6 ? 1 : 2) + (x < -24 ? 1 : 0),
  },
  {
    points: ellipse(20, 0, 10, 6, 10),
    colors: ["#c88a4a"],
    light: 1.2,
    outer: 3.6,
  },
]

const flying = (glass: Glass, color: string) => (): ShotView => {
  const view = withHalo(glass, color)
  return {
    view,
    draw(shot, age) {
      turnAhead(view, shot)
      view.rotation += Math.sin(age * 0.16 + shot.vy) * 0.2
      const left = (shot.lasts ?? 99) - age
      view.scale.set(SCALE * Math.min(1, 0.5 + age / 10))
      view.alpha = Math.max(0, Math.min(1, left / 10))
    },
  }
}

/** Whatever has a halo, and whatever hasn't. */
export const atticShotGlass = [seed, flyingChick, dizzyChick]

/** The shots of the foes from the attic, the tower, the library and the greenhouse. */
export const atticShots = {
  seed: flying(seed, DANGER),
  fluff: flying(seed, FRIENDLY),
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
