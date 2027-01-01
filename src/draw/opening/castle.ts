import { Container } from "pixi.js"
import { tollsBy } from "@/src/session/opening"
import { clamp01, mix, smooth } from "../between"
import { cutGlass } from "../furniture/cutGlass"
import { bricks, fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { arch, box, ellipse } from "../glass/shapes"

/*
 * The castle of the opening, in the pieces that it is dealt out in anew: how it once
 * stood, and how it has stood since.
 */

type Spot = readonly [x: number, y: number, angle: number]
type Kind = Readonly<{
  w: number
  h: number
  colors: readonly string[]
  top: "roof" | "teeth" | "none"
  windows?: readonly (readonly [number, number])[]
  isGate?: boolean
  isBelfry?: boolean
  /** Where it once stood, and where after which toll. */
  was: Spot
  is: Spot
  toll: number
}>

const PLUM = ["#6a52b8", "#7660c4", "#5c48a8"]
const SLATE = ["#4a78c0", "#5686cc", "#406cb2"]
const HEATHER = ["#a060b4", "#ac6cbe", "#9054a6"]
const ROOF = ["#48a89c", "#54b4a4", "#3e988e"]
const GOLD = ["#ffd564", "#ffc23e", "#f5ae32"]

export const GATE = { x: 960, y: 800 }
const BELFRY = { w: 156, h: 168 }

const PIECES: readonly Kind[] = [
  {
    w: 112,
    h: 176,
    colors: SLATE,
    top: "roof",
    windows: [[0, -104]],
    was: [690, 800, 0],
    is: [1192, 634, 0.13],
    toll: 1,
  },
  {
    w: 112,
    h: 176,
    colors: SLATE,
    top: "roof",
    windows: [[0, -104]],
    was: [1230, 800, 0],
    is: [716, 640, -0.17],
    toll: 1,
  },
  {
    w: 144,
    h: 138,
    colors: PLUM,
    top: "teeth",
    windows: [
      [-32, -76],
      [32, -76],
    ],
    was: [818, 800, 0],
    is: [1252, 806, 0.08],
    toll: 2,
  },
  {
    w: 144,
    h: 138,
    colors: PLUM,
    top: "teeth",
    windows: [
      [-32, -76],
      [32, -76],
    ],
    was: [1102, 800, 0],
    is: [668, 806, -0.06],
    toll: 2,
  },
  {
    w: 106,
    h: 122,
    colors: HEATHER,
    top: "roof",
    windows: [[0, -66]],
    was: [846, 646, 0],
    is: [1110, 812, -0.05],
    toll: 3,
  },
  {
    w: 106,
    h: 122,
    colors: HEATHER,
    top: "roof",
    windows: [[0, -66]],
    was: [1074, 646, 0],
    is: [820, 700, 0.1],
    toll: 3,
  },
  {
    w: 124,
    h: 128,
    colors: SLATE,
    top: "none",
    windows: [
      [-30, -78],
      [30, -78],
    ],
    was: [960, 636, 0],
    is: [1064, 628, 0.09],
    toll: 4,
  },
  {
    ...BELFRY,
    colors: PLUM,
    top: "roof",
    isBelfry: true,
    was: [960, 510, 0],
    is: [932, 520, -0.08],
    toll: 4,
  },
  {
    w: 154,
    h: 164,
    colors: HEATHER,
    top: "none",
    isGate: true,
    was: [GATE.x, GATE.y, 0],
    is: [GATE.x, GATE.y, 0.02],
    toll: 4,
  },
]

const wall = ({ w, h, colors, top, isBelfry, isGate }: Kind) =>
  cutGlass((cut) => {
    const stone = { colors, light: 0.92, lead: 6, inner: 2.6 }
    if (top === "roof") {
      cut([-w / 2 - 16, -h + 4, 0, -h - w * 0.86, w / 2 + 16, -h + 4], {
        colors: ROOF,
        light: 1.05,
        cut: bricks(4000, 34),
        lead: 6,
      })
      cut(ellipse(0, -h - w * 0.86 - 8, 10, 10, 12), {
        colors: ["#ffd564"],
        light: 1.2,
        lead: 4,
      })
    }
    if (top === "teeth") {
      for (const side of [-1, 0, 1]) {
        cut(box(side * (w / 2 - 14) - 15, -h - 24, 30, 30), stone)
      }
    }
    cut(box(-w / 2, -h, w, h), { ...stone, cut: bricks(52, 34, w + h) })
    cut(box(-w / 2 - 8, -8, w + 16, 14), {
      colors: GOLD,
      light: 1.1,
      cut: strips(0, 44),
      lead: 4.5,
    })
    if (isBelfry) {
      cut(arch(0, -16, 116, 136), {
        colors: ["#2a2454", "#2e285c"],
        light: 0.5,
        cut: strips(0, 30),
        lead: 6,
      })
    }
    if (isGate) {
      cut(arch(0, -6, 78, 116), {
        colors: ["#8a5a3a", "#7c4f34", "#966444"],
        light: 0.8,
        cut: strips(0, 20),
        lead: 6,
      })
    }
  })
const light = (wide: number, high: number) =>
  cutGlass((cut) => {
    cut(arch(0, 0, wide, high), {
      colors: ["#ffe9a0", "#ffd868"],
      light: 1.4,
      cut: (x) => (x < 0 ? 0 : 1),
      lead: 5,
    })
  })
const window = light(30, 52)
const gateLight = cutGlass((cut) => {
  cut(arch(0, -6, 78, 116), {
    colors: ["#fff2c0", "#ffe494", "#ffd76c"],
    light: 1.5,
    cut: fan(0, -6, 11, [50]),
    lead: 4,
  })
})
/** It hangs from 0, 0. */
const bell = cutGlass((cut) => {
  cut(ellipse(0, 86, 11, 11, 12), { colors: ["#c88a3a"], light: 1, lead: 4 })
  cut([-14, 4, 14, 4, 30, 24, 34, 58, 50, 80, -50, 80, -34, 58, -30, 24], {
    colors: ["#ffcc58", "#f4b83e", "#ffdc80"],
    light: 1.2,
    cut: strips(0.05, 22),
    lead: 6,
  })
  cut(box(-52, 74, 104, 12), {
    colors: GOLD,
    light: 1.25,
    cut: strips(0, 26),
    lead: 4,
  })
})
const eye = cutGlass((cut) => {
  cut(ellipse(0, 0, 9, 7, 12), { colors: ["#ff5a48"], light: 1.7, lead: 4 })
})
const ring = cutGlass((cut) => {
  const outer = ellipse(0, 0, 100, 100, 40)
  const inner: number[] = []
  const hole = ellipse(0, 0, 90, 90, 40)
  for (let i = hole.length - 2; i >= 0; i -= 2) inner.push(hole[i], hole[i + 1])
  cut([...outer, ...outer.slice(0, 2), ...inner.slice(-2), ...inner], {
    colors: ["#ffe9a0", "#ffd564"],
    light: 1.3,
    cut: fan(0, 0, 26),
    lead: 3,
  })
})

/** So long a piece is on its way to where it stands now. */
const MOVE_STEPS = 44
/** Light at which the castle stands after each toll. */
const LIGHTS = [1, 0.78, 0.6, 0.46, 0.34]

export const lightAt = (steps: number, tolls: readonly number[]) => {
  const count = tollsBy(steps)
  if (count === 0) return 1
  const part = smooth((steps - tolls[count - 1]) / 26)
  return mix(LIGHTS[count - 1], LIGHTS[count], part)
}

/** From the color of the night to its own. */
export const nightTint = (light: number) => {
  const warm = Math.round(255 * light)
  const cold = Math.round(255 * Math.min(1, light + 0.16 * (1 - light) * 2))
  return (warm << 16) | (Math.round((warm + cold) / 2) << 8) | cold
}

/** A quiet one turns over without a toll that could be seen. */
export const createCastle = (tolls: readonly number[], isQuiet = false) => {
  const view = new Container()
  const bellView = createPart(bell).view
  const eyes = new Container({
    children: [-13, 13].map((x) => {
      const one = createPart(eye).view
      one.x = x
      return one
    }),
  })
  eyes.y = 66
  const hung = new Container({ children: [bellView, eyes] })
  hung.y = -BELFRY.h + 34
  const opened = createPart(gateLight).view
  if (isQuiet) opened.tint = 0xffd98a
  const rings = tolls.map(() => createPart(ring).view)
  const pieces = PIECES.map((kind) => {
    const stone = createPart(wall(kind)).view
    const panes = (kind.windows ?? []).map(([x, y]) => {
      const pane = createPart(window).view
      pane.position.set(x, y + 26)
      return pane
    })
    const piece = new Container({ children: [stone, ...panes] })
    if (kind.isBelfry) piece.addChild(hung)
    if (kind.isGate) piece.addChild(opened)
    view.addChild(piece)
    return { kind, piece, stone, panes }
  })
  view.addChild(...rings)

  return {
    view,
    /** What is put into it hangs in the belfry, from 0, 0, and swings with the bell. */
    hung,
    /** Where the bell hangs now. */
    bell: { x: 960, y: 510 - BELFRY.h + 110 },
    draw(steps: number, eyesOpen: number, gate: number, knock: number) {
      const tint = nightTint(lightAt(steps, tolls))
      for (const { kind, piece, stone, panes } of pieces) {
        const at = tolls[kind.toll - 1]
        const part = clamp01((steps - at) / MOVE_STEPS)
        const go = smooth(part)
        const [x, y, angle] = kind.was
        const [toX, toY, toAngle] = kind.is
        // Each toll shakes also those that stay where they are.
        const since = steps - (tolls[tollsBy(steps) - 1] ?? steps)
        const shake = Math.max(0, 1 - since / 26) * Math.sin(steps * 1.9 + x)
        const land =
          part >= 1 ? Math.max(0, 1 - (steps - at - MOVE_STEPS) / 9) : 0
        const leap = kind.isGate ? 0 : Math.sin(part * Math.PI)
        const goesOver = toX > x ? 1 : 0.7
        piece.position.set(
          mix(x, toX, go) + shake * 3,
          mix(y, toY, go) - leap * 210 * goesOver,
        )
        piece.rotation =
          mix(angle, toAngle, go) +
          leap * (toX > x ? 0.3 : -0.3) +
          shake * 0.012
        piece.scale.set(1 + land * 0.08, 1 - land * 0.1 + leap * 0.06)
        stone.tint = tint
        for (const pane of panes) {
          pane.alpha = 1 - smooth((steps - at) / 14)
        }
      }
      const last = tolls.findLast((toll) => toll <= steps)
      const swing =
        last === undefined
          ? Math.sin(steps / 24) * 0.09
          : Math.sin((steps - last) / 5.4) *
            0.62 *
            Math.exp((last - steps) / 60)
      hung.rotation = swing + knock * Math.sin(steps * 0.9) * 0.2
      bellView.tint = tint
      eyes.visible = eyesOpen > 0
      eyes.scale.set(1, eyesOpen)
      opened.visible = gate > 0
      opened.scale.set(gate, 1)
      rings.forEach((one, i) => {
        const part = (steps - tolls[i]) / 60
        one.visible = !isQuiet && part > 0 && part < 1
        if (!one.visible) return
        one.position.set(960, 510 - BELFRY.h + 90)
        one.scale.set(0.4 + 9 * (1 - (1 - part) ** 2))
        one.alpha = (1 - part) * 0.9
      })
    },
  }
}
