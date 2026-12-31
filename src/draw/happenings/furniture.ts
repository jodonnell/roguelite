import { along, between, line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { box, ellipse, limb } from "../glass/shapes"
import { brushed } from "../folk/brushed"
import { type ActorArt, breathe, createGaze, group, hung, stride } from "./look"

const WOOD = { deep: "#54285a", high: "#ffd890" }
const DARK = "#2c1644"

const foot = (high: number, wide: number): Glass => [
  brushed(
    [-wide * 0.4, 0, wide * 0.4, 0, wide * 0.3, high * 0.5, wide * 0.7, high,
     -wide * 0.5, high, -wide * 0.3, high * 0.5],
    "#d8944c",
    { outer: 4, painted: WOOD },
  ),
] // prettier-ignore

const FOOT = foot(26, 20)

/** Something with four legs, that rocks as it goes. */
const trot = (
  legs: readonly ReturnType<typeof hung>[],
  now: number,
  pace: number,
) => {
  const { swing, lift } = stride(now, pace)
  legs.forEach((leg, i) => {
    leg.rotation = swing * (i % 2 ? 0.42 : -0.42)
  })
  return { swing, lift }
}

const cabinet: Glass = [
  brushed(box(-70, -186, 140, 164), ["#b8733c"], {
    isSharp: true,
    outer: 6,
    painted: { ...WOOD, round: 16, relief: 0.7 },
  }),
  brushed(box(-16, -166, 32, 128), DARK, {
    isSharp: true,
    light: 0.5,
    outer: 3,
    painted: {},
  }),
  // A sleeve hangs out of it.
  brushed([-8, -64, 12, -66, 18, -34, 14, -8, 0, -10, -2, -36], "#46b0a8", {
    outer: 3.6,
    painted: { deep: "#25507c", high: "#c8ffe0" },
  }),
]
const door: Glass = [
  brushed(box(0, -76, 56, 142), "#d08a48", {
    isSharp: true,
    outer: 4.6,
    painted: {
      ...WOOD,
      round: 9,
      strokes: [
        ...between(
          [16, -50, 14, 0, 16, 50],
          [40, -50, 43, 0, 40, 50],
          4,
          (at) => line(at, 2, { strength: 0.5 }),
        ),
        line([10, -60, 46, -60, 46, 52, 10, 52, 10, -60], 2.4, {
          strength: 0.55,
        }),
      ],
    },
  }),
  brushed(ellipse(9, 0, 5, 5), "#ffd45a", { outer: 2.4, light: 1.4 }),
]
const cornice: Glass = [
  brushed(
    [-84, 0, -78, -16, -40, -20, -18, -38, 0, -44, 18, -38, 40, -20, 78, -16, 84, 0],
    "#e0a058",
    {
      outer: 5.4,
      painted: {
        ...WOOD,
        round: 12,
        strokes: along([-66, -8, 0, -9, 66, -8], 11, (x, y) =>
          line([x - 3, y + 3, x, y - 3, x + 3, y + 3], 2, { strength: 0.6 }),
        ),
      },
    },
  ),
] // prettier-ignore

/** It is tall, and somebody looks out between its doors. */
const wardrobe: ActorArt = {
  high: 246,
  create() {
    const legs = [-54, 54, -34, 34].map((x) => hung(FOOT, x, -26))
    const gaze = createGaze([
      [-1, -134, 8],
      [1, -112, 8],
    ])
    const left = hung(door, -68, -108)
    const right = hung(door, 68, -108)
    const top = hung(cornice, 0, -184)
    const body = group(hung(cabinet), gaze.view, left, right, top)
    return {
      view: group(...legs, body),
      draw({ does, now, mouth, pace }) {
        const { swing, lift } = trot(legs, now, pace)
        const isHasty = does === "runs"
        body.y = -lift * 6 + breathe(now) * 0.8
        body.rotation = swing * (isHasty ? 0.06 : 0.028)
        // It talks with its doors.
        const open = 0.86 - mouth * 0.24 - (isHasty ? 0.12 * lift : 0)
        left.scale.x = open
        right.scale.x = -open
        top.y = -184 - lift * 3
        gaze.draw(isHasty ? "wide" : "tired", now)
      },
    }
  },
}

const CLOTH = { deep: "#28447c", high: "#d0ffe0" }
const chairBack: Glass = [
  brushed(
    [-50, -20, -56, -84, -44, -118, -8, -132, 26, -120, 38, -86, 34, -20],
    "#3fa89c",
    {
      outer: 6,
      painted: {
        ...CLOTH,
        round: 24,
        strokes: [
          [-28, -98],
          [-6, -104],
          [16, -96],
          [-18, -80],
          [6, -80],
        ].flatMap(([x, y]) => [
          line([x - 7, y - 6, x, y, x + 7, y - 6], 2.6, { strength: 0.6 }),
          line([x - 6, y + 7, x, y, x + 6, y + 7], 2.6, { strength: 0.6 }),
        ]),
      },
    },
  ),
  // It is dark where one leans back, and there it looks out.
  brushed(ellipse(8, -60, 32, 15), DARK, {
    light: 0.5,
    outer: 0,
    painted: {},
  }),
]
const chairSeat: Glass = [
  brushed([-40, -20, -42, -44, 0, -50, 50, -46, 54, -20], "#e8b060", {
    outer: 4.6,
    painted: { deep: "#8c3c64", high: "#fff0b0", round: 14 },
  }),
  brushed(
    [-60, -14, -66, -48, -54, -62, -38, -56, -34, -40, 28, -40, 36, -58, 54, -60, 64, -44, 58, -14],
    "#48b8a8",
    {
      outer: 5.4,
      painted: {
        ...CLOTH,
        round: 14,
        strokes: [
          wash([-34, -34, 28, -34], 10, 0.4),
          ...along([-54, -18, 54, -18], 14, (x, y) =>
            line([x, y - 4, x, y + 4], 2, { strength: 0.6 }),
          ),
        ],
      },
    },
  ),
] // prettier-ignore
const antimacassar: Glass = [
  brushed(
    [-34, 0, -10, -8, 16, -2, 20, 16, 10, 22, 2, 16, -8, 24, -18, 17, -28, 24, -38, 16],
    "#fff0d0",
    { outer: 3.4, painted: { deep: "#a890d8", high: "#fffbe8" } },
  ),
] // prettier-ignore

/** It is stout, and never far from a sigh. */
const armchair: ActorArt = {
  high: 172,
  create() {
    const legs = [-46, 44, -30, 28].map((x) => hung(FOOT, x, -24))
    const gaze = createGaze([
      [-4, -60, 8],
      [20, -60, 8],
    ])
    const back = group(hung(chairBack), hung(antimacassar, -6, -124), gaze.view)
    const seat = hung(chairSeat)
    const body = group(back, seat)
    return {
      view: group(...legs, body),
      draw({ does, now, mouth, pace }) {
        const { swing, lift } = trot(legs, now + 9, pace)
        body.y = -lift * 7
        body.rotation = swing * 0.035
        back.y = breathe(now, 1) * 1.6 - mouth * 5
        seat.scale.y = 1 + lift * 0.03
        gaze.draw(does === "runs" ? "wide" : "tired", now + 60)
      },
    }
  },
}

const pole: Glass = [
  brushed(limb([0, -104, 0, -18], [4.4, 4.4]), "#e0b060", {
    outer: 4,
    painted: WOOD,
  }),
  brushed(ellipse(0, -52, 8, 7), "#ffd45a", { outer: 3 }),
]
const lampFoot: Glass = [
  brushed(limb([0, 0, 14, 8, 24, 20], [5, 4.4, 5]), "#d89a50", {
    outer: 3.6,
    painted: WOOD,
  }),
]
const shade: Glass = [
  brushed(
    [-24, -64, 0, -68, 24, -64, 34, -34, 54, -2, 30, 4, 0, 6, -30, 4, -54, -2, -34, -34],
    "#ffc860",
    {
      light: 1.3,
      outer: 5.4,
      painted: {
        deep: "#e07c50",
        high: "#fff6c0",
        round: 18,
        strokes: between(
          [-18, -62, -28, -30, -42, 0],
          [18, -62, 28, -30, 42, 0],
          7,
          (at) => line(at, 2, { strength: 0.45 }),
        ),
      },
    },
  ),
  ...along([-46, 7, 0, 13, 46, 7], 8, (x, y) =>
    brushed(ellipse(x, y, 4, 6), "#7a9cf0", { outer: 2.2 }),
  ),
] // prettier-ignore

/** It is thin, holds its light high, and is always cold. */
const lamp: ActorArt = {
  high: 214,
  create() {
    const legs = [-1, 1].map((side) => {
      const leg = hung(lampFoot, 0, -20)
      leg.scale.x = side
      return leg
    })
    const gaze = createGaze(
      [
        [-13, -24, 8],
        [13, -24, 8],
      ],
      { dark: "#7c3a4c" },
    )
    const head = group(hung(shade), gaze.view)
    head.y = -112
    const body = group(hung(pole), head)
    return {
      view: group(...legs, body),
      draw({ does, now, mouth, pace }) {
        const { swing, lift } = trot(legs, now + 20, pace)
        body.y = -lift * 8
        // It shivers.
        const cold = Math.sin(now * 1.1) * (now % 160 < 26 ? 0.03 : 0)
        body.rotation = swing * 0.05
        head.rotation = -swing * 0.07 + cold + mouth * 0.06
        head.scale.set(1, 1 + breathe(now, 2) * 0.012)
        gaze.draw(does === "runs" ? "wide" : "tired", now + 120)
      },
    }
  },
}

const seat: Glass = [
  brushed([-31, 0, -33, -11, -20, -20, 0, -23, 20, -20, 33, -11, 31, 0], "#a878e0", {
    outer: 4.6,
    painted: {
      deep: "#4c3490",
      high: "#ffd8f0",
      round: 11,
      strokes: [line([-20, -8, 0, -13, 20, -8], 2.4, { strength: 0.5 })],
    },
  }),
  brushed(ellipse(0, -21, 4, 3.6), "#ffd45a", { outer: 2.2, light: 1.4 }),
  brushed([-32, -3, 32, -3, 27, 12, -27, 12], "#e8a050", {
    outer: 4,
    painted: { ...WOOD, round: 6 },
  }),
  brushed(ellipse(0, 18, 21, 11), DARK, { light: 0.5, outer: 3, painted: {} }),
] // prettier-ignore
const stoolLeg: Glass = [
  brushed(limb([0, -4, 2, 14, 6, 32], [6, 5, 4]), "#e8a050", {
    outer: 3.6,
    painted: WOOD,
  }),
]

/** Its legs are the short ones. */
const stool: ActorArt = {
  high: 104,
  create() {
    const legs = [-19, 19].map((x) => {
      const leg = hung(stoolLeg, x, -32)
      leg.scale.x = Math.sign(x)
      return leg
    })
    const gaze = createGaze([
      [-9, 18, 6.6],
      [9, 18, 6.6],
    ])
    const body = group(hung(seat), gaze.view)
    return {
      view: group(...legs, body),
      draw({ does, now, since, mouth, pace }) {
        const { swing, lift } = trot(legs, now * 1.7, pace)
        const hop = does === "hops" ? Math.abs(Math.sin(since * 0.17)) * 26 : 0
        body.y = -36 - lift * 8 - hop - mouth * 4 + breathe(now, 3)
        body.rotation = swing * 0.09
        for (const leg of legs) {
          leg.y = -32 - hop
          if (hop) leg.rotation = -Math.sign(leg.x) * hop * 0.012
        }
        const look =
          does === "runs" ? "wide" : does === "hops" ? "wide" : "calm"
        gaze.draw(look, now + 33)
      },
    }
  },
}

export const furniture = { wardrobe, armchair, lamp, stool }
