import { along, between, line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { box, ellipse, limb } from "../glass/shapes"
import { brushed } from "../folk/brushed"
import { type ActorArt, breathe, group, hung } from "./look"

const WOOD = { deep: "#4c2468", high: "#ffd8a0" }

const chest: Glass = [
  // The lid, with a mirror in it
  brushed([-46, -48, -54, -96, -40, -104, 34, -104, 44, -94, 42, -48], "#a8645c", {
    outer: 5,
    painted: WOOD,
  }),
  brushed([-37, -52, -43, -90, -34, -96, 28, -96, 34, -88, 33, -52], ["#8ab8f0", "#b8e0ff", "#9cc8f8"], {
    outer: 3.4,
    inner: 0,
    light: 1.15,
    cut: (x, y) => (x + y * 0.5 > -20 ? 0 : x + y * 0.5 > -46 ? 1 : 2),
    painted: { deep: "#4c58b8", high: "#fffbe8" },
  }),
  brushed(box(-50, -48, 100, 48), "#c87c60", {
    isSharp: true,
    outer: 5.4,
    painted: {
      ...WOOD,
      round: 11,
      strokes: [
        line([-41, -39, 41, -39, 41, -9, -41, -9, -41, -39], 2.2, { strength: 0.5 }),
        wash([-42, -4, 42, -4], 8, 0.35),
      ],
    },
  }),
  ...along([-30, -24, 30, -24], 3, (x, y) =>
    brushed(ellipse(x, y, 7, 7), "#ffd45a", {
      outer: 3,
      light: 1.2,
      painted: { deep: "#c06a40", strokes: [line([x - 3, y, x + 3, y], 2)] },
    }),
  ),
] // prettier-ignore
const key: Glass = [
  brushed(limb([0, 0, -18, 0], [3.4, 3.4]), "#ffd45a", { outer: 3 }),
  brushed(ellipse(-24, -9, 9, 9), "#ffd45a", { outer: 3.8, light: 1.3 }),
  brushed(ellipse(-24, 9, 9, 9), "#ffd45a", { outer: 3.8, light: 1.3 }),
  brushed(ellipse(-24, -9, 3, 3), "#3c1c50", { outer: 1, light: 0.5 }),
  brushed(ellipse(-24, 9, 3, 3), "#3c1c50", { outer: 1, light: 0.5 }),
]
const musicBox: ActorArt = {
  high: 130,
  create() {
    const wound = hung(key, -52, -24)
    return {
      view: group(wound, hung(chest)),
      draw({ does, now, counts }) {
        wound.visible = does !== "robbed"
        // It runs down, and turns slower and slower.
        const danced = counts.danced ?? 0
        wound.scale.y = does === "plays" ? Math.cos(danced * 0.11 - danced * danced * 0.00005) : 1
        wound.rotation = does === "plays" ? 0 : 0.03 * breathe(now)
      },
    }
  },
} // prettier-ignore

const SKIN = { deep: "#9870c8", high: "#fffbe8" }
const lower: Glass = [
  // On the peg that she turns on
  brushed(limb([0, 0, 0, -9], [4, 3]), "#ffd45a", { outer: 2.6 }),
  brushed(limb([2, -52, 2, -30, 0, -8], [5.6, 4.8, 3]), "#ffe4e4", {
    outer: 3.4,
    light: 1.15,
    painted: SKIN,
  }),
  // The other leg is held behind her, for good.
  brushed(limb([-2, -50, -22, -40, -14, -26], [5.6, 5, 3]), "#ffe4e4", {
    outer: 3.4,
    light: 1.15,
    painted: SKIN,
  }),
]
const skirt: Glass = [
  brushed(
    [0, -14, -20, -10, -42, 2, -34, 6, -26, 2, -17, 8, -8, 3, 0, 9, 9, 3, 18, 8, 26, 2, 35, 6, 42, 1, 20, -10],
    "#c4a4ff",
    {
      outer: 4.4,
      light: 1.15,
      painted: {
        deep: "#5c40b0",
        high: "#ffe8f8",
        round: 10,
        strokes: between([-6, -10, -22, -3, -32, 2], [6, -10, 22, -3, 32, 2], 6, (at) =>
          line(at, 2, { strength: 0.45 }),
        ),
      },
    },
  ),
] // prettier-ignore
const upper: Glass = [
  brushed([-8, 0, -10, -12, -8, -24, 8, -24, 10, -12, 8, 0], "#a888f0", {
    outer: 4,
    painted: { deep: "#4c3498", high: "#ffd8f8", round: 7 },
  }),
  brushed(limb([0, -22, 0, -30], [3.6, 3.6]), "#ffe4e4", { outer: 3 }),
  brushed(ellipse(1, -40, 12, 13), "#ffe8e0", {
    outer: 3.8,
    light: 1.2,
    painted: {
      ...SKIN,
      round: 8,
      strokes: [
        // Her eyes are painted shut, and there is a crack in her cheek.
        line([3, -41, 6, -39, 10, -42], 2),
        line([-2, -41, -4, -39, -7, -41], 1.8),
        line([5, -33, 8, -32], 2, { paint: "#d06890" }),
        line([-8, -36, -4, -33, -5, -29], 1.6, { strength: 0.7 }),
      ],
    },
  }),
  brushed(
    [-12, -40, -11, -52, 2, -56, 13, -48, 12, -42, 2, -49, -8, -45],
    "#8c5078",
    {
      outer: 3.4,
      painted: { deep: "#40206c", high: "#ffb0a8" },
    },
  ),
  brushed(ellipse(-3, -59, 7, 6.4), "#8c5078", {
    outer: 3.2,
    painted: { deep: "#40206c", high: "#ffb0a8" },
  }),
]
const armGlass: Glass = [
  brushed(limb([0, 0, 12, -10, 16, -26, 6, -40], [4.4, 4, 3.6, 2.6]), "#ffe4e4", {
    outer: 3.2,
    light: 1.15,
    painted: SKIN,
  }),
] // prettier-ignore

/** She was made for one tune. */
const dancer: ActorArt = {
  high: 164,
  create() {
    const arms = [-1, 1].map((side) => {
      const arm = hung(armGlass, side * 7, -72)
      arm.scale.x = side
      return arm
    })
    const tutu = hung(skirt, 0, -50)
    const body = group(hung(lower), arms[0], tutu, hung(upper, 0, -52), arms[1])
    let turn = 0
    let wasNow = 0
    return {
      view: body,
      draw({ does, now, since, mouth, pace, counts }) {
        const steps = Math.min(4, Math.max(0, now - wasNow))
        wasNow = now
        const isDancing = does === "dances"
        // Slower and slower, until it is over.
        const danced = counts.danced ?? 0
        const speed = isDancing ? Math.max(0.03, 0.13 - danced * 0.00012) : 0
        turn += steps * speed
        // Stopped in the middle of a turn, she stays so.
        body.scale.x = Math.abs(Math.cos(turn)) < 0.16 ? 0.16 : Math.cos(turn)
        body.rotation = isDancing ? pace * 0.022 : 0
        const up = isDancing ? 0.24 * Math.sin(danced * 0.05) : 0
        arms.forEach((arm, i) => {
          const side = i ? 1 : -1
          const sag = does === "stopped" ? Math.min(1, since / 90) * 0.9 : 0
          arm.rotation = side * (0.45 - up + sag) + 0.02 * breathe(now)
        })
        tutu.scale.x = 1 + (isDancing ? 0.08 : 0)
        body.y = -mouth * 2
      },
    }
  },
}
export const music = { musicBox, dancer }
