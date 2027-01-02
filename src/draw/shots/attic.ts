import { Container } from "pixi.js"
import { chick } from "@/src/draw/foes/chick"
import { between, line } from "@/src/draw/glass/brush"
import { createPart } from "@/src/draw/glass/part"
import type { Glass, Shape } from "@/src/draw/glass/paintPart"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { DANGER, hotGlass } from "../danger/hot"
import {
  FRIENDLY,
  SCALE,
  type ShotView,
  turnAhead,
  shotGlass,
  withHalo,
} from "./shotView"

const flyingChick = chick("flying")
const dizzyChick = chick("dizzy")
const CHICK_SCALE = 0.62

const HUSK = "#c87e3a"
const husk = { deep: "#6a2444", high: "#ffdc90", round: 5 }

/** A seed under its parachute, which flies seed first, to the right. */
const seed: Glass = [
  {
    points: limb([-18, 0, 16, 0], [2.2, 2.6]),
    colors: [HUSK],
    outer: 3.4,
    painted: husk,
  },
  {
    points: [
      -8, 0, -16, 9, -15, 20, -24, 15, -32, 19, -32, 8, -40, 0, -32, -8, -32,
      -19, -24, -15, -15, -20, -16, -9,
    ],
    colors: ["#dfe8ff"],
    light: 1.6,
    outer: 4,
    painted: {
      deep: "#7070d8",
      high: "#fffdec",
      round: 9,
      relief: 0.7,
      strokes: between(
        [-10, 0, -15, 9, -18, 17],
        [-10, 0, -15, -9, -18, -17],
        5,
        (points, i) =>
          line(i === 2 ? [-10, 0, -36, 0] : points, 2, {
            paint: "#5a58c0",
            strength: 0.7,
          }),
      ),
    },
  },
  {
    points: ellipse(20, 0, 10, 6, 10),
    colors: [HUSK],
    light: 1.3,
    outer: 3.6,
    painted: husk,
  },
]

/** Most of the parachute, as the heat would be lost in its pale glass. */
const SEED_HEART = ellipse(-24, 0, 12, 15, 10)

const arc = (x: number, r: number, thick: number): Shape => {
  const points: number[] = []
  const turns = [-0.95, -0.5, 0, 0.5, 0.95]
  for (const way of turns) points.push(x + Math.cos(way) * r, Math.sin(way) * r)
  for (const way of turns.toReversed())
    points.push(x - thick + Math.cos(way) * r, Math.sin(way) * r * 0.86)
  return {
    points,
    colors: ["#f2b030"],
    light: 1.5,
    outer: 4,
    painted: { deep: "#a84a3a", high: "#fff8b8", round: 6 },
  }
}
/** A shout that flies to the right, and gets louder on the way. */
const hoot: Glass = [arc(-46, 24, 9), arc(-36, 38, 11), arc(-22, 52, 13)]

const flying = (glass: Glass, color: string) => (): ShotView => {
  const view = shotGlass(glass, color, SEED_HEART)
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
export const atticShotGlass = [hoot, seed, flyingChick, dizzyChick]

/** The shots of the foes from the attic, the tower, the library and the greenhouse. */
export const atticShots = {
  hoot() {
    const view = shotGlass(hoot, DANGER)
    let from = 0
    return {
      view,
      draw(shot, age) {
        const { vx, vy, isEcho } = shot
        const isTurning = isEcho && !vx && !vy
        if (!isTurning) from = Math.atan2(vy, vx)
        // At the wall it is pressed flat, and then swells again.
        const press = isTurning ? 0.35 + 0.3 * Math.abs(Math.sin(age * 0.4)) : 1
        const swell = Math.min(1, 0.6 + age / 14) + Math.sin(age * 0.8) * 0.08
        view.rotation = from
        view.scale.set(0.76 * press * swell, 0.76 * (isTurning ? 1.15 : swell))
      },
    }
  },
  seed: flying(seed, DANGER),
  fluff: flying(seed, FRIENDLY),
  chick() {
    const hot = hotGlass(flyingChick)
    const kind = withHalo(flyingChick, FRIENDLY)
    const flying = new Container({ children: [hot, kind] })
    const dizzy = createPart(dizzyChick).view
    const view = new Container({ children: [flying, dizzy] })
    return {
      view,
      draw(shot, age) {
        const { isDown = false, isFriendly, vx, vy } = shot
        flying.visible = !isDown
        dizzy.visible = isDown
        hot.visible = !isFriendly
        kind.visible = isFriendly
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
