import { Container } from "pixi.js"
import { mix } from "../between"
import { along, line, ring } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { createHot, DANGER } from "../danger/hot"
import { SCALE, type ShotView, turnAhead, shotGlass } from "./shotView"

/*
 * What the Earl sows: a pip in the air, a weed on the floor, and a thistle in the end.
 */

const leafy = { deep: "#0e4a52", high: "#e8ff8a", round: 8 }

/** A fat pip with the first leaf already out, that flies to the right. */
const pip: Glass = [
  {
    points: limb([-8, 0, -20, -8, -30, -5], [5, 7, 2.5]),
    colors: ["#5ab83e"],
    light: 1.4,
    outer: 4,
    painted: leafy,
  },
  {
    points: ellipse(6, 0, 18, 13, 14),
    colors: ["#c87e3a"],
    light: 1.3,
    outer: 5,
    painted: {
      deep: "#6a2444",
      high: "#ffdc90",
      round: 10,
      strokes: [
        line([-6, -5, 6, -8, 18, -3], 2.4, { strength: 0.6 }),
        line([-6, 4, 6, 7, 18, 3], 2.4, { strength: 0.6 }),
      ],
    },
  },
]

const leaves: Glass = ([-1, 1] as const).map((way) => ({
  points: [
    way * 2,
    0,
    way * 14,
    -16,
    way * 26,
    -14,
    way * 34,
    -26,
    way * 46,
    -18,
    way * 44,
    -6,
    way * 28,
    0,
  ],
  colors: ["#5ab83e"],
  light: 1.4,
  outer: 5,
  painted: {
    ...leafy,
    strokes: [line([way * 6, -2, way * 24, -9, way * 42, -16], 2.8)],
  },
}))

/** It is as white as his hair, and still shut. */
const young: Glass = [
  {
    points: limb([0, 0, 3, -24, 0, -46], [5, 4.5, 5]),
    colors: ["#5ab83e"],
    light: 1.3,
    outer: 4.5,
    painted: leafy,
  },
  {
    points: [
      0, -88, 9, -76, 15, -58, 10, -44, 0, -40, -10, -44, -15, -58, -9, -76,
    ],
    colors: ["#dfe8ff"],
    light: 1.5,
    outer: 5,
    painted: {
      deep: "#7070d8",
      high: "#fffdec",
      round: 9,
      strokes: [
        line([0, -82, 0, -62], 2.4, { paint: "#5a58c0" }),
        line([-6, -72, -5, -58], 2.4, { paint: "#5a58c0" }),
        line([6, -72, 5, -58], 2.4, { paint: "#5a58c0" }),
      ],
    },
  },
  {
    points: [
      -15, -56, -6, -50, 0, -58, 6, -50, 15, -56, 11, -40, 0, -35, -11, -40,
    ],
    colors: ["#5ab83e"],
    isSharp: true,
    light: 1.4,
    outer: 4.5,
    painted: leafy,
  },
]

/** All thorns, and wide open. */
const ripe: Glass = [
  {
    points: limb([0, 0, -3, -18, 0, -36], [7, 6, 6]),
    colors: ["#3a8a4a"],
    light: 1.2,
    outer: 5,
    painted: leafy,
  },
  {
    points: Array.from({ length: 26 }, (_, i) => {
      const way = (i / 26) * Math.PI * 2 - Math.PI / 2
      const reach = i % 2 ? 24 : 40
      return [Math.cos(way) * reach, -48 + Math.sin(way) * reach]
    }).flat(),
    colors: ["#ff5a3a"],
    isSharp: true,
    light: 1.4,
    outer: 5.5,
    painted: {
      deep: "#8a1040",
      high: "#ffd08a",
      round: 16,
      strokes: along(ring(0, -48, 25), 10, (x, y) =>
        line([x * 0.5, -48 + (y + 48) * 0.5, x, y], 2.6, { strength: 0.7 }),
      ),
    },
  },
  {
    points: ellipse(0, -48, 13, 12, 14),
    colors: ["#ffcf4a"],
    light: 1.5,
    outer: 4,
    painted: { deep: "#c04a2a", high: "#fff8c0", round: 8 },
  },
]

export const weedGlass = [pip, leaves, young, ripe]

/** As large as what is cut and touched. */
const BIG = 0.86
/** So long before it is ripe it shakes, and glows. */
const WARNS = 42

export const weedShots = {
  pip() {
    const view = shotGlass(pip, DANGER)
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        view.scale.set(SCALE * Math.min(1, 0.5 + age / 10))
      },
    }
  },
  sprout() {
    const { under: halo, core } = createHot(ripe)
    const bud = createPart(young).view
    const thistle = new Container({ children: [createPart(ripe).view, core] })
    const inner = new Container({
      children: [halo, createPart(leaves).view, bud, thistle],
    })
    return {
      view: new Container({ children: [inner] }),
      draw({ height, waits = 0, lasts = 0 }, age) {
        const up = Math.min(1, age / 22)
        const left = waits - age
        const isRipe = left <= 0
        const open = Math.min(1, Math.max(0, -left) / 6)
        const near = Math.max(0, Math.min(1, 1 - left / WARNS))
        inner.y = height / 2 + 2
        bud.visible = !isRipe
        thistle.visible = isRipe
        thistle.scale.set(mix(0.5, 1, open) + (1 - open) * open)
        bud.scale.set(1 + near * 0.25)
        halo.visible = near > 0
        halo.alpha = isRipe ? 1 : near * (0.55 + 0.45 * Math.sin(age * 0.5))
        const shakes = isRipe ? 0 : near * Math.sin(age * 1.5) * 0.11
        inner.rotation = shakes + Math.sin(age * 0.05) * 0.03
        const gone = Math.min(1, Math.max(0, lasts - age) / 12)
        inner.scale.set(BIG * up, BIG * up * gone)
      },
    }
  },
} satisfies Record<string, (glow: string) => ShotView>
