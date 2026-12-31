import { line, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { brushed } from "../folk/brushed"
import { type ActorArt, breathe, createGaze, group, hung, stride } from "./look"

const CHINA = { deep: "#a04490", high: "#fff4d8" }
const PINK = "#ff9cc0"

const belly: Glass = [
  // A tail like a small spring
  brushed(limb([-50, -52, -62, -58, -60, -70, -52, -66, -58, -56], [3.4, 3.4, 3, 2.6, 2]), PINK, {
    outer: 3,
  }),
  brushed(ellipse(-4, -48, 52, 38), PINK, {
    outer: 5.6,
    light: 1.12,
    painted: {
      ...CHINA,
      round: 32,
      strokes: [
        // One flower, as on all good china
        ...[0, 1.26, 2.51, 3.77, 5.03].map((turn) =>
          spot(ellipse(-14 + Math.cos(turn) * 9, -46 + Math.sin(turn) * 9, 5.4, 5.4, 8), "#5a7ce8"),
        ),
        spot(ellipse(-14, -46, 4, 4, 8), "#ffe08a"),
        line([-22, -36, -30, -28, -40, -30], 3, { paint: "#3f9c8c" }),
        line([-6, -37, 4, -28, 14, -29], 3, { paint: "#3f9c8c" }),
        wash([-34, -18, 26, -18], 14, 0.3),
      ],
    },
  }),
  // The slot
  brushed(limb([-22, -84, 8, -85], [3.6, 3.6]), "#3c1c50", { outer: 3, light: 0.5 }),
] // prettier-ignore
const coin: Glass = [
  brushed(ellipse(0, 0, 12, 13), "#ffd45a", {
    outer: 3.4,
    light: 1.35,
    painted: { deep: "#d08030", high: "#fffac0", round: 5 },
  }),
]
const face: Glass = [
  brushed([-16, -20, -20, -40, -2, -30], PINK, { outer: 4, painted: CHINA }),
  brushed([10, -24, 20, -42, 28, -22], PINK, { outer: 4, painted: CHINA }),
  brushed(ellipse(4, -4, 29, 25), PINK, {
    outer: 4.8,
    light: 1.15,
    painted: { ...CHINA, round: 18 },
  }),
  brushed(ellipse(27, 3, 13, 11), "#ffbcd4", {
    outer: 4,
    light: 1.25,
    painted: {
      ...CHINA,
      round: 6,
      strokes: [line([24, 0, 24, 6], 4), line([31, 0, 31, 6], 4)],
    },
  }),
]
const smirk: Glass = [
  brushed(limb([-7, -1, 2, 3, 11, -3], [1.4, 2.4, 1]), "#3c1c50", {
    outer: 1,
    light: 0.4,
  }),
]
const hoof: Glass = [
  brushed([-9, 0, 9, 0, 10, 15, 8, 20, -8, 20, -10, 15], PINK, {
    outer: 3.8,
    painted: { ...CHINA, strokes: [line([-8, 14, 8, 14], 2.4)] },
  }),
]
const rubble: Glass = [
  brushed([-58, 0, -50, -22, -34, -14, -22, -36, -8, -12, 2, 0], ["#ff9cc0", "#ffbcd4", "#e880b0"], {
    isSharp: true,
    outer: 4.4,
    inner: 2.6,
    cut: (x) => Math.floor((x + 60) / 21),
    painted: CHINA,
  }),
  brushed([4, 0, 10, -20, 26, -30, 40, -16, 58, 0], ["#ffbcd4", "#ff9cc0"], {
    isSharp: true,
    outer: 4.4,
    inner: 2.6,
    cut: (x) => (x > 30 ? 1 : 0),
    painted: CHINA,
  }),
] // prettier-ignore

/** It is made of china, and means well by itself. */
const pig: ActorArt = {
  high: 134,
  create() {
    const hooves = [-30, 20, -14, 34].map((x) => hung(hoof, x, -20))
    const gaze = createGaze([
      [-3, -9, 7],
      [16, -10, 7],
    ])
    const mouth = hung(smirk, 13, 14)
    const head = group(hung(face), gaze.view, mouth)
    head.position.set(38, -56)
    const penny = hung(coin, -7, -88)
    const body = group(penny, hung(belly), head)
    const whole = group(...hooves, body)
    const shards = hung(rubble)
    return {
      view: group(whole, shards),
      draw({ does, now, since, mouth: open, pace }) {
        const isBroken = does === "broken"
        whole.visible = !isBroken
        shards.visible = isBroken
        const { swing, lift } = stride(now, pace, 0.55)
        hooves.forEach((one, i) => {
          one.rotation = swing * (i % 2 ? 0.55 : -0.55)
        })
        const bow = does === "bows" ? Math.sin(Math.min(1, since / 40) * 3.14) : 0
        body.y = -lift * 5 + breathe(now) * 1.2
        body.rotation = swing * 0.04 + bow * 0.12
        head.rotation = bow * 0.3 - open * 0.07
        head.y = -56 - open * 3 + bow * 6
        mouth.scale.y = 1 + open * 1.6
        // It counts, even now.
        penny.y = -86 - Math.max(0, Math.sin(now * 0.045)) * 9
        gaze.draw(bow > 0.2 ? "shut" : "sly", now)
      },
    }
  },
} // prettier-ignore

const pile: Glass = [
  brushed([-52, 0, -40, -14, -20, -24, 4, -31, 26, -22, 42, -13, 52, 0], "#f0b040", {
    outer: 4.8,
    light: 1.15,
    painted: {
      deep: "#a85a40",
      high: "#fff6b0",
      round: 12,
      strokes: [
        [-34, -7],
        [-14, -9],
        [8, -8],
        [30, -7],
        [-22, -17],
        [0, -20],
        [20, -16],
      ].flatMap(([x, y]) => [
        line([x - 9, y + 2, x, y + 5, x + 9, y + 2], 2, { strength: 0.6 }),
        line([x - 8, y - 2, x, y - 5, x + 8, y - 2], 2, {
          paint: "light",
          strength: 0.8,
        }),
      ]),
    },
  }),
  brushed(ellipse(-6, -31, 11, 6), "#ffd45a", { outer: 2.8, light: 1.35 }),
  brushed(ellipse(34, -18, 10, 5), "#ffd45a", { outer: 2.6, light: 1.35 }),
] // prettier-ignore
const heap: ActorArt = {
  high: 60,
  create() {
    const one = hung(pile)
    return {
      view: group(one),
      draw: ({ now }) => one.scale.set(1, 1 + 0.02 * breathe(now)),
    }
  },
}
export const bank = { pig, heap }
