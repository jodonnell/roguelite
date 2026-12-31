import { Container } from "pixi.js"
import { pane } from "../finds/look"
import { fan, strips } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { createEyes, createMouth } from "./face"
import type { FolkLook } from "./figure"

const SKIN = ["#2fc0ae", "#48d4bc", "#26a89c"]
const BELLY = ["#ffb45a", "#ffc878"]
const HIP = -104

const tail: Glass = [
  pane(
    limb([4, -6, -30, 4, -58, -10, -66, -38, -50, -56], [15, 13, 10, 7, 3]),
    SKIN,
    { cut: strips(0.4, 22), outer: 4.6, inner: 2.2 },
  ),
]
const torso: Glass = [
  pane([-20, 6, -24, -20, -14, -52, 16, -54, 25, -22, 20, 6], SKIN, {
    cut: strips(1.4, 26),
    outer: 4.8,
    inner: 2.2,
  }),
  pane(ellipse(8, -20, 13, 22), BELLY, {
    cut: strips(1.57, 12),
    light: 1.2,
    outer: 3,
    inner: 2,
  }),
  pane([-16, -52, 18, -54, 26, -44, 4, -38, -18, -42], "#ff8ad0", {
    outer: 3.4,
  }),
]
const gills: Glass = [-0.55, 0, 0.5].map((lean) =>
  pane(
    limb(
      [0, 0, -20, lean * 26 - 5, -36, lean * 48 - 13],
      [7, 6, 2.6],
    ),
    "#ff9a62",
    { outer: 3.4, light: 1.25 },
  ),
) // prettier-ignore
const head: Glass = [
  pane(
    [
      -44, -18, -38, -40, -10, -50, 24, -48, 48, -34, 56, -14, 44, 2, 10, 8,
      -28, 4,
    ],
    SKIN,
    { cut: strips(0.9, 36), light: 1.2, outer: 4.8, inner: 2 },
  ),
  pane(ellipse(-20, -8, 8, 5.4), "#ffb45a", { outer: 2.4, light: 1.25 }),
  pane(ellipse(-28, -26, 4, 4), "#1f8a86", { outer: 1.6 }),
  pane(ellipse(-14, -40, 5, 3.6), "#1f8a86", { outer: 1.6 }),
]
const hat: Glass = [
  pane(
    [-24, 0, -29, -34, -20, -62, 20, -70, 27, -36, 22, 0],
    ["#8a5ad0", "#7648bc", "#9c6ce4"],
    { isSharp: true, cut: strips(0.12, 17), outer: 4.6, inner: 2.2 },
  ),
  pane([-25, 0, -27, -15, 25, -17, 23, 0], "#ffd45a", {
    isSharp: true,
    outer: 3,
    light: 1.25,
  }),
  pane(limb([-42, 3, 0, 0, 42, -2], [4, 6, 4]), "#8a5ad0", { outer: 4 }),
]
const board: Glass = [
  pane(box(-24, -4, 48, 56), "#b8804a", { isSharp: true, outer: 4 }),
  pane(box(-18, 2, 36, 44), "#33444e", {
    isSharp: true,
    outer: 2.4,
    light: 0.9,
  }),
  // A tally: four, and one across
  ...[-11, -4, 3, 10].map((x) =>
    pane(limb([x, 10, x - 1, 28], [1.6, 1.6]), "#f0fbf4", {
      outer: 0,
      light: 1.4,
    }),
  ),
  pane(limb([-15, 26, 14, 12], [1.6, 1.6]), "#f0fbf4", {
    outer: 0,
    light: 1.4,
  }),
]
const arm: Glass = [
  pane(limb([0, 0, 14, 18, 34, 10], [8, 7, 6]), SKIN[1], { outer: 3.6 }),
  pane(ellipse(38, 8, 8, 7), SKIN[1], { outer: 3 }),
]
/** One stilt from the hip down, and the little leg that is tied to it. */
const stilt: Glass = [
  pane(limb([0, -6, 0, 100], [5.4, 4.4]), ["#d8944a", "#c07c3c"], {
    cut: strips(1.57, 34),
    outer: 4,
    inner: 2.4,
  }),
  pane(limb([0, -4, 5, 14, 2, 30], [8, 5, 4.4]), SKIN[0], { outer: 3.4 }),
  pane(limb([-4, 31, 14, 31], [4.6, 4]), "#ff8ad0", { outer: 3 }),
  pane(box(-7, 16, 14, 6), "#fff0cc", { outer: 2.4 }),
  // It wears a shoe, for the look of it.
  pane(limb([-4, 99, 13, 99], [5.6, 5]), "#ff8ad0", { outer: 3.4 }),
]
/** What the castle gave back: it had been walking on them for years. */
const leg: Glass = [
  pane(limb([0, -6, 11, 22, 1, 48, 6, 74, 0, 94], [17, 22, 12, 17, 8]), SKIN, {
    cut: strips(1.4, 30),
    light: 1.2,
    outer: 4.6,
    inner: 2.2,
  }),
  pane(ellipse(5, 48, 11, 9), "#ffc878", { outer: 3.4, light: 1.3 }),
  pane(limb([-4, 97, 20, 98], [8, 7]), "#ff8ad0", { outer: 3.6 }),
]

const moth: Glass = [
  pane(
    [
      0, 6, -30, -52, -74, -50, -80, -10, -50, 14, -62, 46, -36, 60, 0, 22, 36,
      60, 62, 46, 50, 14, 80, -10, 74, -50, 30, -52,
    ],
    ["#e8fff8", "#8ae8dc", "#c8fff0", "#5cd0c4"],
    { cut: fan(0, 4, 12, [40]), light: 1.35 },
  ),
  pane(limb([0, -22, 0, 40], [8, 6]), "#ffc878", { light: 1.3, outer: 6 }),
  pane(limb([-3, -24, -18, -58], [3, 2]), "#ffc878", { outer: 3.4 }),
  pane(limb([3, -24, 18, -58], [3, 2]), "#ffc878", { outer: 3.4 }),
]

/** A newt on stilts, with a hat to make him taller still. */
export const eft: FolkLook = {
  colors: ["#4fd8c4", "#c8fff0", "#2a8fa0"],
  high: 290,
  shy: 148,
  keepsake: moth,
  create() {
    const stilts = [-15, 13].map((x) =>
      Object.assign(createPart(stilt).view, { x, y: HIP }),
    )
    const legs = [-15, 13].map((x) =>
      Object.assign(createPart(leg).view, { x, y: HIP }),
    )
    const eyes = createEyes({ apart: 19, across: 12, down: 13, lid: SKIN[1] })
    eyes.view.position.set(12, -30)
    const mouth = createMouth(17, 9)
    mouth.view.position.set(17, -6)
    const topper = Object.assign(createPart(hat).view, { x: 0, y: -46 })
    const frills = Object.assign(createPart(gills).view, { x: -36, y: -14 })
    const face = new Container({
      children: [frills, createPart(head).view, eyes.view, mouth.view, topper],
      y: -54,
    })
    const slate = Object.assign(createPart(board).view, { x: 40, y: -10 })
    const hand = Object.assign(createPart(arm).view, { x: 10, y: -42 })
    const behind = createPart(tail).view
    const body = new Container({
      children: [behind, createPart(torso).view, face, slate, hand],
      y: HIP,
    })
    const view = new Container({ children: [...stilts, ...legs, body] })
    return {
      view,
      draw(pose) {
        const { now, mouth: open, jolt, isEnded, pace } = pose
        // He is never quite still on them. On his own legs, he does knee bends.
        const sway = isEnded ? 0 : Math.sin(now * 0.037)
        const bend = isEnded ? Math.max(0, Math.sin(now * 0.05)) ** 3 * 0.12 : 0
        const lurch = jolt * Math.sin(now * 0.5) * 0.14
        view.rotation = sway * 0.022 + lurch
        const steps = Math.min(1, Math.abs(pace)) * Math.sin(now * 0.4)
        stilts.forEach((one, i) => {
          one.visible = !isEnded
          const way = i ? 1 : -1
          one.rotation =
            way * (-0.05 + 0.035 * sway + 0.2 * steps) - lurch * 1.5
        })
        legs.forEach((one, i) => {
          one.visible = isEnded
          one.scale.set(i ? 1 + bend : 1 + bend * 0.6, 1 - bend)
          one.y = HIP * (1 - bend)
        })
        body.y = HIP * (1 - bend)
        body.rotation = -sway * 0.03 - lurch * 0.7
        behind.rotation = 0.09 * Math.sin(now * 0.05)
        frills.rotation = 0.08 * Math.sin(now * 0.09) + open * 0.15
        frills.scale.set(1 + open * 0.1 + jolt * 0.3)
        face.rotation = 0.03 * Math.sin(now * 0.043) + open * 0.03
        topper.y = -46 - open * 5 - jolt * 16
        topper.rotation = -0.06 + sway * 0.04
        hand.rotation = slate.rotation = 0.05 * Math.sin(now * 0.04 + 1)
        eyes.draw(pose)
        mouth.draw(pose)
      },
    }
  },
}
