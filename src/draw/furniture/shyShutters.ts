import { Container, Graphics } from "pixi.js"
import { SHUTTERS } from "@/src/sim/furniture/shyShutters"
import { fan, strips } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { arch, box, ellipse, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"

const W = SHUTTERS.wide
const H = SHUTTERS.tall

/** Around its middle: what is behind the shutters. */
const window: Glass = [
  {
    points: arch(0, H + 9, 2 * W + 26, 2 * H + 24),
    colors: ["#c9963a", "#b8852e", "#dcae54"],
    light: 0.72,
    outer: 5,
    cut: fan(0, 0, 17),
  },
  {
    points: arch(0, H, 2 * W, 2 * H),
    colors: OPAL,
    light: 1.12,
    outer: 4,
    cut: fan(0, H * 0.3, 11, [40]),
  },
  {
    points: box(-W - 18, H + 2, 2 * W + 36, 14),
    colors: ["#dcae54", "#c9963a"],
    isSharp: true,
    light: 0.8,
    outer: 4,
    cut: strips(0, 31),
  },
]
/** One shutter, hinged at 0, and closed to the right of it. An eye is painted on it. */
const shutter: Glass = [
  {
    points: [0, H, 0, -H * 0.12, 9, -H * 0.5, 26, -H * 0.82, W, -H, W, H],
    colors: ["#4a8a9a", "#5698a8", "#407c8c"],
    isSharp: true,
    light: 0.72,
    outer: 4.6,
    cut: (_, y) => Math.floor((y + H) / 19),
  },
  {
    points: limb([12, 8, 26, 17, 41, 8], [2.4, 4, 2.4]),
    colors: ["#1c2c4c"],
    light: 0.3,
    outer: 1,
  },
  ...[14, 26, 38].map((x) => ({
    points: limb([x, x === 26 ? 19 : 14, x + (x - 26) * 0.3, 27], [2, 1.4]),
    colors: ["#1c2c4c"],
    light: 0.3,
    outer: 0.6,
  })),
]
/** What looks out as long as nobody looks in. */
const eyes: Glass = [-1, 1].flatMap((way) => [
  {
    points: ellipse(way * 17, 4, 13, 15, 16),
    colors: ["#fffaf0"],
    light: 1.1,
    outer: 3.4,
  },
])

export const shyShutters = secretLook({
  glasses: [window, shutter, eyes],
  create(piece) {
    const halo = createHalo(window.slice(1, 2), 46)
    halo.blendMode = "add"
    const leaves = [-1, 1].map((way) => {
      const leaf = createPart(shutter).view
      leaf.x = -way * -W
      return { leaf, way }
    })
    const pupils = new Graphics()
      .circle(-17, 4, 6)
      .circle(17, 4, 6)
      .fill("#2c1c48")
    const face = new Container({ children: [createPart(eyes).view, pupils] })
    const view = new Container({
      children: [
        halo,
        createPart(window).view,
        face,
        ...leaves.map(({ leaf }) => leaf),
      ],
    })
    view.position.set(piece.x, piece.y - SHUTTERS.high)
    let was = piece.turn
    let now = piece.turn
    let blush = 0
    let look = 0
    return {
      view,
      step({ hero }) {
        was = now
        now = piece.turn
        blush = Math.max(0, blush - 1)
        look += (Math.sign(hero.x - piece.x) * 5 - look) * 0.1
      },
      told({ what }) {
        if (what === "slams") blush = 20
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const open = was + (now - was) * alpha
        for (const { leaf, way } of leaves) {
          // Open, they lie flat against the wall on either side.
          leaf.scale.x = -way * (1 - open * 1.72)
        }
        const isOpen = piece.state === "open"
        // At last it only shines, and whoever it was has gone to tell the others.
        face.visible = open > 0.05
        face.alpha = isOpen ? Math.max(0, 1 - piece.steps / 40) : 1
        pupils.x = look
        const blinks = Math.floor(time) % 170 < 6 ? 0.1 : 1
        face.scale.y = blinks * Math.min(1, 0.4 + open)
        view.x = piece.x + Math.sin(blush * 2.2) * blush * 0.2
        halo.tint = opalTint(time)
        halo.alpha = open * 0.4
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - SHUTTERS.high,
          0.12 + piece.turn * 0.8,
          piece.steps,
        ),
      ],
    }
  },
})
