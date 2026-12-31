import { Container } from "pixi.js"
import { JARS_FROM, puzzleOf } from "@/src/sim/folk/nearly"
import { fan, strips } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import { between, line } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { words } from "../words"
import { brushed, furOf } from "./brushed"
import { createEyes, createMouth } from "./face"
import type { FolkLook } from "./figure"

const ROBE = ["#9a5ce0", "#8648cc", "#ac70f0"]
const WHITE = ["#fff6ea", "#f4ecf4"]
const DARK = ["#4c4468", "#3e3858"]

const robe: Glass = [
  brushed(limb([-16, -8, -16, -4, 0, -4], [10, 9, 6]), "#a8643c", {
    outer: 3.6,
  }),
  brushed(limb([18, -8, 18, -4, 34, -4], [10, 9, 6]), "#a8643c", {
    outer: 3.6,
  }),
  brushed(
    [
      -26, -76, -42, -46, -54, -14, -20, -8, 8, -10, 34, -8, 52, -14, 44, -48,
      28, -76,
    ],
    ROBE[0],
    {
      light: 1.1,
      outer: 5,
      painted: {
        high: "#e4b8ff",
        deep: "#40187c",
        hatch: 0.14,
        strokes: between(
          [-22, -60, -34, -36, -44, -18],
          [24, -60, 34, -36, 42, -18],
          8,
          (at) => line(at, 2.8, { strength: 0.6 }),
        ),
      },
    },
  ),
  // Ermine, with the spots put on by hand
  brushed(limb([-52, -14, 0, -9, 51, -14], [9, 9, 9]), WHITE, {
    cut: strips(0, 40),
    light: 1.25,
    outer: 3.8,
    inner: 1.4,
  }),
  ...[-40, -21, -2, 17, 37].map((x) =>
    brushed(limb([x, -16, x + 1, -8], [2.6, 1.6]), DARK[0], { outer: 0 }),
  ),
  brushed(
    [-32, -80, 34, -80, 40, -64, 20, -56, 2, -52, -20, -56, -38, -64],
    WHITE,
    { cut: fan(0, -96, 9), light: 1.25, outer: 4, inner: 1.6 },
  ),
]
const head: Glass = [
  brushed(ellipse(-26, -36, 12, 12), DARK[0], { outer: 4 }),
  brushed(ellipse(22, -40, 11, 11), DARK[0], { outer: 4 }),
  brushed(
    [
      -38, -10, -34, -32, -10, -46, 18, -44, 38, -28, 52, -12, 58, 2, 46, 11,
      12, 12, -22, 10,
    ],
    WHITE[0],
    {
      light: 1.25,
      outer: 4.8,
      painted: {
        deep: "#8c80b8",
        round: 22,
        strokes: furOf(
          [
            [-26, -28],
            [-18, -38],
            [-4, -42],
            [8, -42],
            [-28, -14],
            [8, -28],
            [8, -16],
            [-26, 2],
            [4, 2],
            [18, 6],
            [32, 7],
          ],
          [-8, 7],
          { strength: 0.42 },
        ),
      },
    },
  ),
  // The stripe over each eye
  brushed(
    [-32, 6, -28, -22, -12, -39, 2, -34, 0, -16, -8, 6, -20, 10],
    DARK[0],
    {
      outer: 3,
      painted: { high: "#8c80c0", relief: 0.6 },
    },
  ),
  brushed([16, 2, 14, -20, 22, -36, 36, -26, 44, -12, 36, 0, 26, 5], DARK[0], {
    outer: 3,
    painted: { high: "#8c80c0", relief: 0.6 },
  }),
  brushed(ellipse(56, -3, 9, 7.6), "#2c2040", { light: 0.6, outer: 2.6 }),
]
const crown: Glass = [
  brushed(
    [
      -28, 2, -34, -26, -18, -14, -9, -36, 3, -15, 17, -36, 22, -13, 38, -24,
      31, 2,
    ],
    ["#ffd45a", "#ffe48a", "#ffc83e"],
    { isSharp: true, cut: strips(0.1, 13), light: 1.25, outer: 4, inner: 2 },
  ),
]
const toque: Glass = [
  brushed(
    [
      -20, 2, -24, -14, -40, -26, -34, -50, -12, -52, 2, -62, 20, -53, 40, -46,
      42, -26, 25, -14, 22, 2,
    ],
    WHITE,
    { cut: strips(0.05, 17), light: 1.3, outer: 4.4, inner: 2 },
  ),
  brushed(box(-23, -9, 48, 12), "#dcd4f0", { outer: 3.4, light: 1.2 }),
]
/** It is painted on wood, and hangs on a string. */
const moustache: Glass = [
  brushed(
    [
      0, -3, 14, -8, 28, -2, 40, -12, 37, 5, 22, 12, 6, 7, 0, 4, -7, 8, -22, 11,
      -36, 4, -39, -12, -27, -3, -13, -8,
    ],
    "#6a3c2c",
    {
      light: 1,
      outer: 3.8,
      painted: {
        high: "#d89a6a",
        round: 8,
        strokes: [
          line([4, 1, 18, 2, 36, -3], 1.8, { strength: 0.7 }),
          line([6, 5, 20, 7, 34, 3], 1.6, { strength: 0.6 }),
          line([-4, 1, -18, 3, -36, -3], 1.8, { strength: 0.7 }),
        ],
      },
    },
  ),
]
const string: Glass = [
  brushed(limb([-36, 0, -58, -8, -74, -22], [1.6, 1.6, 1.6]), "#ffe9b0", {
    outer: 2,
  }),
]
const ladle: Glass = [
  brushed(limb([0, 22, 0, -52], [4, 4]), "#ffd45a", { outer: 3.4, light: 1.2 }),
  brushed(ellipse(0, -62, 16, 14), ["#ffd45a", "#ffe48a"], {
    cut: strips(0, 16),
    outer: 4,
    light: 1.25,
  }),
  brushed(ellipse(0, 6, 9, 8), WHITE[0], { outer: 3.4, light: 1.25 }),
]

const JAR_COLORS = [
  ["#3fbca4", "#54d0b8", "#34a892"],
  ["#5a98f0", "#6eaaff", "#4a86dc"],
  ["#e48ac8", "#f4a0d8", "#d07ab4"],
]
const jarOf = (colors: readonly string[]): Glass => [
  brushed(
    [
      -34, -118, 34, -118, 38, -104, 58, -84, 62, -40, 50, -6, 34, 0, -34, 0,
      -50, -6, -62, -40, -58, -84, -38, -104,
    ],
    colors,
    {
      cut: (x, y) => Math.floor((x + 80) / 32) * 5 + (y < -92 ? 1 : 0),
      light: 0.95,
      outer: 5,
      inner: 2.4,
    },
  ),
  brushed(
    [-54, -78, 53, -80, 55, -17, -53, -15],
    ["#fff4d8"],
    { isSharp: true, light: 1.2, outer: 3.4 },
  ),
] // prettier-ignore
const lid: Glass = [
  brushed([-32, -114, -28, -134, 28, -134, 32, -114], ["#c08450", "#a87040"], {
    isSharp: true,
    cut: strips(0, 21),
    outer: 4.4,
    inner: 2.2,
  }),
  brushed(ellipse(0, -140, 8, 7), "#d8a060", { outer: 3.4 }),
]
/** The middle of it, over the floor. */
const CORK = -124
const button: Glass = [
  brushed(ellipse(0, 0, 22, 22), ["#8ad0ff", "#a8e0ff"], {
    cut: strips(0.7, 22),
    light: 1.3,
    outer: 4,
    inner: 2,
  }),
  ...[
    [-6, -6],
    [6, -6],
    [-6, 6],
    [6, 6],
  ].map(([x, y]) =>
    brushed(ellipse(x, y, 3, 3), "#2c3a6c", { outer: 0, light: 0.5 }),
  ),
]

const realCrown: Glass = [
  brushed(
    [
      -66, 46, -78, -26, -44, 2, -24, -60, 0, -8, 24, -60, 44, 2, 78, -26, 66,
      46,
    ],
    ["#ffd45a", "#ffe48a", "#ffc02e"],
    { isSharp: true, cut: fan(0, 60, 13), light: 1.35 },
  ),
  brushed(limb([-68, 50, 0, 58, 68, 50], [10, 11, 10]), "#ffe48a", {
    light: 1.3,
    outer: 7,
  }),
  ...[-40, 0, 40].map((x, i) =>
    brushed(
      ellipse(x, i === 1 ? 24 : 20, 9, 12),
      ["#5a98f0", "#9a5ce0"][i % 2],
      {
        light: 1.4,
        outer: 5,
      },
    ),
  ),
]

/** One of his jars, with what he wrote on it. */
const createJar = (i: number) => {
  const glass = jarOf(JAR_COLORS[i])
  const halo = createHalo(glass, 40)
  halo.tint = "#ffe9a0"
  const label = words("", 0, -48, {
    size: 23,
    color: "#3c2450",
    wrap: 100,
    isFixed: true,
  })
  label.style.lineHeight = 21
  const cork = Object.assign(createPart(lid).view, { pivot: { x: 0, y: CORK } })
  const find = createPart(button).view
  const jar = new Container({ children: [createPart(glass).view, label] })
  const view = new Container({
    children: [halo, find, jar, cork],
    x: JARS_FROM[i],
    sortableChildren: true,
  })
  return {
    view,
    draw(said: string, isPointed: boolean, lifted: number, isRight: boolean) {
      if (label.text !== said) label.text = said
      const wanted = isPointed ? 1 : 0
      halo.alpha += (wanted * 0.8 - halo.alpha) * 0.2
      jar.y += (-wanted * 7 - jar.y) * 0.25
      const isOpen = lifted >= 0
      const part = Math.min(1, lifted / 26)
      // It hops off, and comes to lie on its head beside the jar.
      cork.x = 80 * part
      cork.y = isOpen
        ? CORK - 84 * Math.sin(part * Math.PI) - (CORK + 13) * part ** 2
        : CORK + jar.y
      cork.rotation = part * Math.PI
      find.visible = isOpen && !isRight
      // Up it goes, turns once for all to see, and lies down before its jar.
      const up = Math.min(1, lifted / 24)
      const down = Math.max(0, Math.min(1, (lifted - 70) / 26))
      const isOut = down > 0
      find.zIndex = isOut ? 1 : 0
      find.x = -56 * down
      find.y = -118 - 56 * Math.sin(up * 1.57) + 152 * down ** 2
      find.rotation = lifted > 0 ? up * 0.5 - down * 3.4 : 0
    },
  }
}

/** A badger in a robe that belongs to a curtain. */
export const nearly: FolkLook = {
  colors: ["#b07aff", "#ffe38a", "#e8e0f4"],
  high: 184,
  shy: 166,
  keepsake: realCrown,
  create() {
    const eyes = createEyes({ apart: 17, across: 9, down: 10, lid: DARK[0] })
    eyes.view.position.set(9, -14)
    const mouth = createMouth(9, 7)
    mouth.view.position.set(36, 14)
    const wood = createPart(moustache).view
    const lip = new Container({
      children: [createPart(string).view, wood],
      x: 40,
      y: 5,
    })
    const paper = Object.assign(createPart(crown).view, { x: -2, y: -42 })
    const cooks = Object.assign(createPart(toque).view, { x: -2, y: -40 })
    const face = new Container({
      children: [
        createPart(head).view,
        eyes.view,
        mouth.view,
        lip,
        paper,
        cooks,
      ],
      y: -92,
    })
    const scepter = Object.assign(createPart(ladle).view, { x: 46, y: -52 })
    const him = new Container({
      children: [createPart(robe).view, scepter, face],
    })
    const view = new Container({ children: [him] })
    const jars = JARS_FROM.map((_, i) => createJar(i))
    const row = new Container({ children: jars.map((jar) => jar.view) })
    view.addChildAt(row, 0)
    let slip = 0
    return {
      view,
      draw(pose) {
        const { guest, now, since, mouth: open, jolt, isEnded, side } = pose
        const { labels, prize } = puzzleOf(guest)
        const { lifted } = guest.counts
        // The jars stand where they are, however he turns.
        view.scale.x = 1
        him.scale.x = side
        row.visible = guest.state !== "supper"
        row.x = -pose.aside
        jars.forEach((jar, i) => {
          const isLifted = guest.state === "lifted" && lifted === i
          jar.draw(
            labels[i],
            pose.pointed === i,
            isLifted ? since : -1,
            i === prize,
          )
        })
        // Once a jar is open, so is he.
        const wanted = guest.state === "lifted" ? 1 : 0
        slip += (wanted - slip) * 0.09
        lip.visible = !isEnded
        lip.rotation = slip * 0.62 + open * 0.05 * Math.sin(now * 0.7)
        lip.y = 5 + slip * 15 + open * 2
        paper.visible = !isEnded
        cooks.visible = isEnded
        paper.rotation = -0.1 + slip * 0.24 + jolt * 0.3
        paper.y = -42 - jolt * 14
        const breath = Math.sin(now * 0.048)
        him.scale.y = 1 + breath * 0.012
        face.y = -92 - breath * 1.4 - open * 3
        face.rotation = 0.03 * Math.sin(now * 0.037) - open * 0.04
        scepter.rotation = 0.14 + 0.05 * Math.sin(now * 0.044) + open * 0.08
        eyes.draw(pose)
        mouth.draw(pose)
      },
    }
  },
}
