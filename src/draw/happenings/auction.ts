import { along, line, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { box, ellipse, limb } from "../glass/shapes"
import { brushed } from "../folk/brushed"
import { type ActorArt, breathe, createGaze, group, hung } from "./look"

const WOOD = { deep: "#5a2450", high: "#ffdc98" }

const coat: Glass = [
  brushed([-26, 0, -20, -40, -13, -66, 13, -66, 20, -40, 26, 0], ["#3c9c90", "#50b8a4"], {
    outer: 5,
    inner: 2.6,
    cut: (x) => (x > 1 ? 1 : 0),
    painted: {
      deep: "#203c70",
      high: "#dcffd8",
      round: 13,
      strokes: along([7, -48, 9, -12], 3, (x, y) =>
        line([x - 1.5, y, x + 2, y + 1], 4.4, { paint: "light", strength: 1 }),
      ),
    },
  }),
  brushed([0, -64, -13, -58, -12, -70, 0, -66, 12, -70, 13, -58], "#ffd45a", {
    outer: 3,
    light: 1.25,
  }),
] // prettier-ignore
/** His head is the hammer. He strikes with that. */
const mallet: Glass = [
  brushed(limb([0, 14, 0, -16], [6, 6]), "#d89050", { outer: 3.6 }),
  brushed([-40, 0, -44, -20, -40, -42, 40, -42, 44, -20, 40, 0], "#c8783c", {
    outer: 5.4,
    painted: {
      ...WOOD,
      round: 14,
      strokes: [
        line([-34, -34, 0, -37, 34, -34], 2, { strength: 0.45 }),
        line([-34, -7, 0, -5, 34, -7], 2, { strength: 0.45 }),
      ],
    },
  }),
  brushed(box(-41, -43, 10, 44), "#ffd45a", {
    outer: 3.4,
    light: 1.2,
    painted: { deep: "#c06a40" },
  }),
  brushed(box(31, -43, 10, 44), "#ffd45a", {
    outer: 3.4,
    light: 1.2,
    painted: { deep: "#c06a40" },
  }),
  brushed(ellipse(2, -21, 25, 12), "#2c1644", {
    outer: 2.4,
    light: 0.5,
    painted: {},
  }),
]
const block: Glass = [
  brushed([-30, 0, -26, -15, 26, -15, 30, 0], "#b0603c", {
    outer: 4,
    painted: WOOD,
  }),
]
const arm: Glass = [
  brushed(limb([0, 0, 17, 5, 32, -4], [7, 6.4, 5]), "#3c9c90", {
    outer: 3.8,
    painted: { deep: "#203c70", high: "#dcffd8" },
  }),
  brushed(ellipse(36, -6, 6.4, 6), "#ffe0b8", { outer: 3 }),
]

const gavel: ActorArt = {
  high: 168,
  create() {
    const gaze = createGaze([
      [-8, -21, 7.4],
      [13, -21, 7.4],
    ])
    const head = group(hung(mallet), gaze.view)
    head.y = -86
    const hand = hung(arm, 12, -54)
    const body = group(hung(coat), hand, head)
    return {
      view: group(body, hung(block, 58, 0)),
      draw({ does, now, since, mouth }) {
        // He bows, and it is sold.
        const blow =
          does === "strikes"
            ? Math.max(0, Math.sin(Math.min(1, since / 14) * Math.PI))
            : 0
        body.rotation = blow * 1 + 0.02 * breathe(now)
        head.rotation = blow * 0.4 - mouth * 0.08
        head.y = -86 - mouth * 5
        hand.rotation = does === "points" ? -0.7 : 0.5 - mouth * 0.7
        gaze.draw(does === "points" ? "wide" : "calm", now)
      },
    }
  },
}

const BLUE = "#4468d8"
const jar: Glass = [
  brushed(limb([-26, -72, -46, -66, -42, -44, -26, -40], [5, 5, 5, 4]), "#d8e6ff", {
    outer: 3.8,
    painted: { deep: "#6878d0" },
  }),
  brushed(limb([26, -72, 46, -66, 42, -44, 26, -40], [5, 5, 5, 4]), "#d8e6ff", {
    outer: 3.8,
    painted: { deep: "#6878d0" },
  }),
  brushed(
    [-20, 0, -17, -8, -32, -34, -31, -62, -16, -82, -14, -94, -24, -104, 24, -104,
     14, -94, 16, -82, 31, -62, 32, -34, 17, -8, 20, 0],
    "#e8f0ff",
    {
      outer: 5.4,
      light: 1.12,
      painted: {
        deep: "#6878d8",
        high: "#fffbe8",
        round: 20,
        strokes: [
          line([-17, -10, 0, -7, 17, -10], 3.4, { paint: BLUE }),
          line([-15, -88, 0, -86, 15, -88], 3.4, { paint: BLUE }),
          ...[-18, 0, 18].map((x) =>
            spot(ellipse(x, -24, 5, 7, 10), BLUE, { strength: 0.9 }),
          ),
          line([-26, -36, -12, -30, 0, -36, 12, -30, 26, -36], 2.4, {
            paint: BLUE,
          }),
        ],
      },
    },
  ),
  brushed(ellipse(2, -57, 21, 10.5), "#241c5c", { outer: 2.4, light: 0.5, painted: {} }),
] // prettier-ignore
const flowers: Glass = [
  brushed(limb([-4, 6, -14, -14], [2.4, 2]), "#4cac7c", { outer: 2.6 }),
  brushed(limb([4, 6, 16, -10], [2.4, 2]), "#4cac7c", { outer: 2.6 }),
  brushed(limb([0, 6, 2, -24], [2.4, 2]), "#4cac7c", { outer: 2.6 }),
  ...[
    [-16, -18, "#ffd45a"],
    [18, -14, "#ffb0d8"],
    [2, -30, "#ffc070"],
  ].flatMap(([x, y, color]) => [
    brushed(ellipse(Number(x), Number(y), 11, 10), String(color), {
      outer: 3.4,
      light: 1.2,
      painted: { deep: "#b0508c", round: 6 },
    }),
    brushed(ellipse(Number(x), Number(y), 3.6, 3.6), "#fff6dc", { outer: 1.8 }),
  ]),
]
const pieces: Glass = [
  brushed([-46, 0, -38, -20, -20, -10, -10, -30, 6, -8, 20, -24, 34, -12, 48, 0], [
    "#e8f0ff",
    "#b8ccff",
    "#d0e0ff",
  ], {
    isSharp: true,
    outer: 4.4,
    inner: 2.6,
    cut: (x) => Math.floor((x + 60) / 19) % 3,
    painted: { deep: "#6878d8", high: "#fffbe8" },
  }),
] // prettier-ignore

const vase: ActorArt = {
  high: 164,
  create() {
    const gaze = createGaze(
      [
        [-6, -57, 7],
        [12, -57, 7],
      ],
      { dark: "#241c5c" },
    )
    const bunch = hung(flowers, 0, -104)
    const whole = group(bunch, hung(jar), gaze.view)
    const broken = hung(pieces)
    return {
      view: group(whole, broken),
      draw({ does, now, since, mouth }) {
        const isBroken = does === "broken"
        whole.visible = !isBroken
        broken.visible = isBroken
        const fear = does === "trembles" ? 1 : 0
        const nod = does === "bids" ? Math.max(0, 1 - since / 26) : 0
        // On its foot, as vases do before they fall
        whole.rotation =
          fear * 0.06 * Math.sin(now * 0.42) + 0.015 * breathe(now)
        whole.y = -nod * 9
        whole.scale.set(1 + mouth * 0.03, 1 - mouth * 0.02 + nod * 0.05)
        bunch.rotation =
          0.05 * breathe(now, 1) + fear * 0.2 * Math.sin(now * 0.5)
        gaze.draw(fear ? "wide" : "sly", now + 90)
      },
    }
  },
}

const plinth: Glass = [
  brushed(limb([-22, 0, -14, -30], [4.4, 5]), "#c47c40", { outer: 3.6, painted: WOOD }),
  brushed(limb([22, 0, 14, -30], [4.4, 5]), "#c47c40", { outer: 3.6, painted: WOOD }),
  brushed([-36, -28, -34, -40, 34, -40, 36, -28], "#e0a058", {
    outer: 4.4,
    painted: WOOD,
  }),
] // prettier-ignore
const cover: Glass = [
  brushed(
    [-34, 0, -38, 12, -26, 8, -16, 15, -4, 9, 8, 16, 20, 9, 32, 14, 34, 0, 26, -26, 16, -54, 2, -62, -12, -50, -24, -30],
    "#8a68e0",
    {
      outer: 5,
      painted: {
        deep: "#34247c",
        high: "#ffd0f0",
        round: 16,
        strokes: [
          line([-8, -46, -16, -20, -20, 6], 3, { strength: 0.6 }),
          line([4, -52, 4, -20, 2, 8], 3, { strength: 0.55 }),
          line([13, -42, 20, -18, 24, 6], 3, { strength: 0.6 }),
          wash([-24, 2, 24, 2], 8, 0.35),
        ],
      },
    },
  ),
  // Its number
  brushed([-15, -26, 13, -28, 14, -10, -14, -8], "#fff6dc", {
    isSharp: true,
    outer: 3,
    light: 1.3,
    painted: {
      strokes: [
        line([-7, -22, -7, -13], 3.4),
        line([5, -17, 0, -18, 1, -23, 6, -22, 6, -13], 3),
      ],
    },
  }),
] // prettier-ignore
const lot: ActorArt = {
  high: 130,
  create() {
    const over = hung(cover, 0, -40)
    return {
      view: group(hung(plinth), over),
      draw({ does, now, since }) {
        // It hums under there.
        const hum = now % 130 < 40 ? Math.sin(now * 0.9) * 0.02 : 0
        const off = does === "shown" ? Math.min(1, since / 16) : 0
        over.rotation = hum + off * 0.9
        over.position.set(
          off * 60,
          -40 - Math.sin(off * Math.PI) * 60 + off * 30,
        )
        over.alpha = 1 - off
      },
    }
  },
}
export const sale = { gavel, vase, lot }
