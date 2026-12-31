import { Container } from "pixi.js"
import { fan, strips } from "../glass/cuts"
import { line, ring, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { arch, box, ellipse, limb } from "../glass/shapes"
import { brushed } from "./brushed"
import { createEyes, createMouth } from "./face"
import type { FolkLook } from "./figure"

const WOOD = ["#4a86e0", "#5a98f0", "#3e76cc"]
const BRASS = "#ffd06a"
const LEGS = 24
const WIDE = 86
const HIGH = 122

const leaf: Glass = [
  brushed(arch(0, 0, WIDE, HIGH), WOOD, {
    isSharp: true,
    cut: strips(0, 21),
    light: 1.15,
    outer: 5.4,
    inner: 2.8,
    painted: {
      high: "#c4e4ff",
      deep: "#1c3a90",
      round: 14,
      grain: Math.PI / 2,
      strokes: [
        ...[-36, -29, -12, -6, 10, 15, 27, 36].map((x, i) =>
          line(
            [
              x,
              -6 - (i % 3) * 12,
              x + 2 - (i % 2) * 4,
              -44,
              x,
              -78 - (i % 4) * 8,
            ],
            1.6,
            { strength: 0.42 },
          ),
        ),
        // A knot, and where the paint came off
        spot(ring(-31, -40, 3, 5), "ink", { strength: 0.5 }),
        spot([22, -3, 24, -13, 31, -10, 36, -15, 38, -3], "#c08a58", {
          strength: 0.85,
        }),
      ],
    },
  }),
  brushed(box(-44, -92, 22, 8), BRASS, {
    isSharp: true,
    outer: 3,
    light: 1.25,
  }),
  brushed(box(-44, -26, 22, 8), BRASS, {
    isSharp: true,
    outer: 3,
    light: 1.25,
  }),
  // Its cheeks are what is left of a fresh coat of paint.
  brushed(ellipse(-19, -52, 7, 5), "#8fc0ff", { outer: 0, light: 1.35 }),
  brushed(ellipse(34, -52, 6, 5), "#8fc0ff", { outer: 0, light: 1.35 }),
]
/** Its nose is the knocker. */
const knocker: Glass = [
  brushed(ellipse(0, 12, 11, 12), BRASS, { outer: 3.4, light: 1.3 }),
  brushed(ellipse(0, 13, 5.4, 6), "#3a5ca8", { outer: 2, light: 0.8 }),
  brushed(ellipse(0, 0, 6.6, 6), "#ffe6a4", { outer: 3, light: 1.4 }),
]
const slot: Glass = [
  brushed(box(-19, -10, 38, 20), BRASS, {
    isSharp: true,
    outer: 3.4,
    light: 1.2,
  }),
]
const leg: Glass = [
  brushed(limb([0, -4, 0, 16], [6.4, 6]), BRASS, { outer: 3.4 }),
  brushed(limb([-4, 19, 13, 20], [6.4, 5.4]), "#a8643c", { outer: 3.6 }),
]
/** The light that comes out of it once it is home. */
const inside: Glass = [
  brushed(arch(0, 0, WIDE, HIGH), ["#ffcf6a", "#ffe09a", "#ffbe52"], {
    isSharp: true,
    cut: fan(0, -20, 11, [44]),
    light: 1.45,
    outer: 4,
    inner: 1.8,
  }),
  // A shelf with cups, a ham, and somebody's spoon on its nail
  brushed(box(-34, -76, 68, 7), "#a8643c", { outer: 3 }),
  ...[-24, -6, 13].map((x) =>
    brushed(box(x, -90, 12, 13), "#e8f4ff", { outer: 2.6, light: 1.3 }),
  ),
  brushed(limb([8, -56, 8, -34], [2.4, 2.4]), "#8a6ae0", { outer: 2.4 }),
  brushed(ellipse(8, -28, 7, 9), "#8a6ae0", { outer: 2.6 }),
]
/** Its place in the wall: a frame, and what is seen through it. */
const wall: Glass = [
  brushed(arch(0, 0, WIDE + 46, HIGH + 30), ["#b89a70", "#a8885e", "#c8ac80"], {
    isSharp: true,
    cut: fan(0, -76, 17),
    light: 0.95,
    outer: 6,
    inner: 3.4,
  }),
]

const supper: Glass = [
  brushed(
    [-70, 0, 70, 0, 58, 40, 30, 58, -30, 58, -58, 40],
    ["#5a98f0", "#4a86e0", "#6aa8ff"],
    { cut: strips(0, 32) },
  ),
  brushed(ellipse(0, 0, 72, 17), ["#ffcf6a", "#ffe09a"], {
    cut: strips(0.3, 34),
    light: 1.4,
  }),
  ...[-30, 2, 32].map((x, i) =>
    brushed(
      limb([x, -24, x - 9, -40, x + 7, -56, x - 2, i % 2 ? -84 : -72], [
        3, 7, 7, 2,
      ]),
      "#fff2c8",
      { light: 1.4, outer: 5 },
    ),
  ),
] // prettier-ignore

/** The wall that is empty until it is home. */
export const createWall = () => {
  const warm = createPart(inside).view
  const view = new Container({
    children: [createPart(wall).view, Object.assign(warm, { y: -2 })],
  })
  return {
    view,
    draw(now: number) {
      warm.alpha = 0.86 + 0.14 * Math.sin(now * 0.07) * Math.sin(now * 0.031)
    },
  }
}

/** A small door on two legs. */
export const ajar: FolkLook = {
  colors: ["#6ea8ff", "#ffe09a", "#3c6ec8"],
  high: 160,
  shy: 166,
  keepsake: supper,
  create() {
    const legs = [-22, 18].map((x) =>
      Object.assign(createPart(leg).view, { x, y: -LEGS }),
    )
    const eyes = createEyes({ apart: 17, across: 12, down: 13, lid: WOOD[1] })
    eyes.view.position.set(8, -83)
    const nose = Object.assign(createPart(knocker).view, { x: 10, y: -68 })
    const mouth = createMouth(14, 7)
    const letterbox = new Container({
      children: [createPart(slot).view, mouth.view],
      x: 9,
      y: -36,
    })
    const door = new Container({
      children: [createPart(leaf).view, eyes.view, letterbox, nose],
      pivot: { x: -WIDE / 2, y: 0 },
      x: -WIDE / 2,
      y: -LEGS,
    })
    const view = new Container({ children: [...legs, door] })
    return {
      view,
      draw(pose) {
        const { guest, now, since, mouth: open, jolt, pace } = pose
        const { state } = guest
        const isHome = state === "home"
        const speed = state === "follows" ? Math.min(1, Math.abs(pace) / 5) : 0
        const stride = now * 0.42
        // It waddles from one leg to the other, and hangs back when it sits.
        const sits = state === "sits" ? Math.min(1, since / 10) : 0
        legs.forEach((one, i) => {
          one.visible = !isHome
          const swing = Math.sin(stride + i * Math.PI)
          one.rotation = swing * 0.7 * speed - sits * 1.35
          one.y = -LEGS + sits * 17 - Math.max(0, swing) * 6 * speed
        })
        const hop = Math.abs(Math.sin(stride)) * 9 * speed
        const breath = Math.sin(now * 0.05)
        door.y = isHome ? -2 : -LEGS + sits * 20 - hop
        door.rotation =
          0.09 * Math.sin(stride) * speed + sits * -0.07 + jolt * 0.14
        // Open wide at home, and now and then a crack while it talks.
        const wide = isHome
          ? 1 - 0.66 * Math.min(1, since / 24)
          : 1 - open * 0.06 - 0.02 * Math.max(0, breath)
        door.scale.set(wide, 1 + breath * 0.008)
        door.skew.y = isHome ? 0.16 * Math.min(1, since / 24) : open * 0.03
        nose.rotation = 0.12 * Math.sin(now * 0.06) + hop * 0.03 + jolt * 0.5
        letterbox.scale.y = 0.9 + open * 0.3
        eyes.draw(pose)
        mouth.draw(pose)
      },
    }
  },
}
