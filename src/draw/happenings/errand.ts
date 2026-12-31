import { between, line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { box, ellipse, limb } from "../glass/shapes"
import { brushed } from "../folk/brushed"
import { type ActorArt, breathe, createGaze, group, hung, stride } from "./look"

const WOOD = { deep: "#5a2c60", high: "#ffdc98" }

const post: Glass = [
  brushed(limb([-26, -112, -14, -98, 0, -96, 14, -98, 28, -112], [4, 5, 6, 5, 4]), "#d8904c", {
    outer: 4,
    painted: WOOD,
  }),
  brushed(limb([0, -140, 0, -80, 0, -34], [6.5, 6, 8]), "#c47c40", {
    outer: 4.6,
    painted: { ...WOOD, round: 6 },
  }),
  brushed(ellipse(0, -64, 9, 6), "#e8a85c", { outer: 3.4, painted: WOOD }),
] // prettier-ignore
const shoe: Glass = [
  brushed(limb([0, 0, 1, 14, 0, 26], [4.4, 4, 4]), "#c47c40", {
    outer: 3.4,
    painted: WOOD,
  }),
  brushed([-8, 22, 8, 22, 22, 28, 24, 36, -8, 36], "#6c8cf0", {
    outer: 3.6,
    painted: { deep: "#30308c", high: "#d8f0ff" },
  }),
]
/** The hat that it wears, and in the dark under it, its eyes. */
const topper: Glass = [
  brushed(ellipse(2, 0, 28, 17), "#2c1644", {
    light: 0.5,
    outer: 3.4,
    painted: {},
  }),
  brushed([-28, -10, -30, -52, 0, -58, 34, -54, 30, -10], "#4c9ce0", {
    outer: 5,
    painted: {
      deep: "#30308c",
      high: "#d8f8ff",
      round: 14,
      strokes: [line([-20, -46, -17, -30, -19, -18], 3, { strength: 0.4 })],
    },
  }),
  brushed([-29, -12, 31, -12, 32, -24, -30, -24], "#ffc850", {
    outer: 3,
    light: 1.25,
  }),
  brushed(limb([-46, -8, 0, -12, 48, -8], [5, 6.5, 5]), "#4c9ce0", {
    outer: 4.2,
    painted: { deep: "#30308c", high: "#d8f8ff" },
  }),
]
const bonnet: Glass = [
  brushed([-20, 6, -22, -8, -8, -20, 10, -20, 22, -6, 20, 6], "#ffc48c", {
    outer: 4,
    painted: { deep: "#b05c80", high: "#fff4c0", round: 10 },
  }),
  brushed(ellipse(-10, -2, 6, 6), "#fff4e0", { outer: 2.4, light: 1.3 }),
]
const beret: Glass = [
  brushed([-24, 4, -20, -10, 4, -16, 24, -8, 22, 4, 0, 8], "#70c890", {
    outer: 4,
    painted: { deep: "#28587c", high: "#f0ffb8", round: 9 },
  }),
  brushed(ellipse(2, -17, 3.6, 3.6), "#ffd45a", { outer: 2.2 }),
]
const scarf: Glass = [
  brushed(
    [0, -6, -18, -8, -40, 2, -62, -2, -74, 10, -60, 14, -40, 16, -18, 6, 0, 8],
    "#ffd070",
    {
      outer: 4,
      light: 1.2,
      painted: {
        deep: "#c0605c",
        strokes: between([-24, -6, -24, 8], [-58, -1, -58, 14], 4, (at) =>
          line(at, 3.4, { strength: 0.5 }),
        ),
      },
    },
  ),
] // prettier-ignore

/** It has somewhere else to be. */
const hatstand: ActorArt = {
  high: 224,
  create() {
    const legs = [-9, 9].map((x) => hung(shoe, x, -36))
    const gaze = createGaze([
      [-8, 1, 7.6],
      [13, 1, 7.6],
    ])
    const head = group(hung(topper), gaze.view)
    head.y = -140
    const left = hung(bonnet, -30, -116)
    const right = hung(beret, 32, -116)
    const tail = hung(scarf, -3, -92)
    const body = group(tail, hung(post), left, right, head)
    return {
      view: group(...legs, body),
      draw({ does, now, mouth, pace }) {
        const { swing, lift } = stride(now, pace, 0.62)
        legs.forEach((leg, i) => {
          leg.rotation = swing * (i ? 0.7 : -0.7)
        })
        const isRunning = Math.abs(pace) > 1
        // Out of breath
        const puff = does === "puffs" ? Math.sin(now * 0.28) : 0
        body.y = -lift * 11 + puff * 2
        body.rotation = (isRunning ? 0.13 : 0) + swing * 0.04
        head.rotation = -swing * 0.05 + mouth * 0.05 + (does === "droops" ? 0.2 : 0)
        head.y = -140 - lift * 4 - mouth * 4
        left.rotation = -swing * 0.25 + 0.06 * breathe(now)
        right.rotation = swing * 0.25 - 0.06 * breathe(now)
        tail.rotation = isRunning ? 0.12 * Math.sin(now * 0.5) : -1.15 + 0.05 * breathe(now)
        gaze.draw(does === "droops" ? "tired" : isRunning ? "wide" : "calm", now)
      },
    }
  },
} // prettier-ignore

const PAPER = { deep: "#8c4870", high: "#ffecb0" }
const wrapped: Glass = [
  brushed([-32, 0, -34, -44, 34, -46, 33, 0], "#dca060", {
    isSharp: true,
    outer: 5,
    painted: {
      ...PAPER,
      round: 11,
      strokes: [
        line([-28, -38, -18, -31, 18, -31, 28, -39], 2, { strength: 0.5 }),
        wash([-26, -6, 26, -6], 10, 0.35),
      ],
    },
  }),
  brushed(box(-4.6, -46, 10, 46), "#8ff0d0", { outer: 2.8, light: 1.25 }),
  brushed(box(-33, -27, 66, 8.6), "#8ff0d0", { outer: 2.8, light: 1.25 }),
  brushed([2, -47, -10, -62, -24, -58, -18, -47], "#a8ffe0", { outer: 3.2 }),
  brushed([0, -47, 14, -62, 26, -56, 18, -46], "#a8ffe0", { outer: 3.2 }),
]
const label: Glass = [
  brushed([-3, 0, 12, -5, 34, -2, 34, 14, 12, 14], "#fff6dc", {
    isSharp: true,
    outer: 3,
    light: 1.3,
    painted: {
      strokes: [
        line([15, 3, 30, 3], 2, { strength: 0.7 }),
        line([15, 9, 26, 9], 2, { strength: 0.7 }),
      ],
    },
  }),
]
const lock: Glass = [
  brushed(limb([-8, -9, -7, -21, 7, -21, 8, -9], [2.6, 3, 2.6]), "#d8e0f8", {
    outer: 2.6,
  }),
  brushed(box(-13, -11, 26, 21), "#ffd45a", {
    outer: 3.4,
    light: 1.25,
    painted: { deep: "#c06a40", strokes: [line([0, -4, 0, 4], 5)] },
  }),
]
const torn: Glass = [
  brushed([-36, 0, -40, -20, -26, -13, -14, -24, 2, -12, 18, -25, 27, -12, 40, -22, 35, 0], "#dca060", {
    outer: 4.6,
    painted: PAPER,
  }),
  // All that warmth
  brushed(ellipse(-2, -17, 21, 10), "#ff9a7a", {
    outer: 3.4,
    light: 1.2,
    painted: { deep: "#a04478", high: "#ffe8b0" },
  }),
] // prettier-ignore

/** Hold it straight. */
const parcel: ActorArt = {
  high: 92,
  create() {
    const tag = hung(label, 22, -44)
    const shut = hung(lock, 0, -20)
    const whole = group(hung(wrapped), tag, shut)
    const open = hung(torn)
    return {
      view: group(whole, open),
      draw({ does, now, since, counts }) {
        const isOpen = does === "bursts"
        open.visible = isOpen
        whole.visible = !isOpen
        shut.visible = counts.isLocked === 1
        // Something in there turns over in its sleep.
        const stir = now % 150 < 24 ? Math.sin(now * 0.8) * 0.03 : 0
        const land = Math.max(0, 1 - since / 12) * 0.12
        whole.rotation = stir
        whole.scale.set(1 + land, 1 - land)
        tag.rotation = 0.2 + 0.12 * breathe(now)
      },
    }
  },
}

export const errand = { hatstand, parcel }
/** As it is carried. */
export const errandParcel = wrapped
