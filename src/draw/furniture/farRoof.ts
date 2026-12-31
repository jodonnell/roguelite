import { Container, Graphics } from "pixi.js"
import { DORMER, HAT_FAR } from "@/src/sim/furniture/farRoof"
import { clamp01, mix } from "../between"
import { line, ring, spot, wash } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { overshoot } from "../pose"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK, TIMBER } from "../secrets/paint"

const W = DORMER.wide
const H = DORMER.tall
/** So much smaller all is over there. */
const FAR = 84 / HAT_FAR
/** Where that one stands, under the middle of the window. */
const ROOF = 46
const HAT = { x: 84, y: -36 }
/** How large somebody is who can still be told from a chimney. */
const SIZE = 1.25
const INK = "#2a1450"

const frame: Glass = [
  {
    points: [-W, H, -W, -H + 26, -W + 34, -H, W - 34, -H, W, -H + 26, W, H],
    colors: ["#b8785a", "#c88a64", "#a8684e", "#c08060"],
    isSharp: true,
    light: 0.94,
    outer: 5.5,
    inner: 2.4,
    cut: (x, y) =>
      Math.abs(x) / W > Math.abs(y) / H ? (x < 0 ? 0 : 1) : y < 0 ? 2 : 3,
    painted: { ...TIMBER, round: 12 },
  },
  {
    points: box(-W - 12, H - 4, 2 * W + 24, 14),
    colors: ["#ffd564", "#ffc23e"],
    isSharp: true,
    light: 1,
    outer: 4.4,
    cut: (x) => (x < 20 ? 0 : 1),
    painted: GILT,
  },
]
const IN = { wide: W - 13, tall: H - 11 }
/** The night, and the roofs that are only seen from here. */
const night: Glass = [
  {
    points: box(-IN.wide, -IN.tall, 2 * IN.wide, 2 * IN.tall),
    colors: ["#33509e", "#3f60b4", "#2b4488", "#4a6ec4"],
    isSharp: true,
    light: 0.94,
    outer: 3.6,
    inner: 2,
    cut: (x, y) => Math.floor((y + x * 0.25 + 200) / 34),
    painted: {
      deep: "#161e60",
      high: "#a8d0ff",
      round: 20,
      strokes: [
        spot(ring(-70, -44, 2.6), "light"),
        spot(ring(-22, -52, 2), "light"),
        spot(ring(34, -40, 2.4), "light"),
        spot(ring(4, -26, 1.8), "light"),
      ],
    },
  },
  {
    points: [
      -113, 67, -113, 14, -92, -4, -70, 14, -70, 26, -44, 26, -26, 8, -8, 26,
      20, 26, 40, 4, 62, 24, 90, 18, 113, 30, 113, 67,
    ],
    colors: ["#3c3c86", "#46469a", "#343478"],
    isSharp: true,
    light: 0.8,
    outer: 3,
    inner: 1.8,
    cut: (x) => Math.floor((x + 120) / 44),
    painted: {
      deep: "#1a1650",
      high: "#8a9ae8",
      strokes: [
        spot(box(-96, 16, 8, 11), "#ffd070"),
        spot(box(36, 18, 7, 10), "#ffd070"),
      ],
    },
  },
  // The one that somebody lives on
  {
    points: box(-113, ROOF, 226, 21),
    colors: ["#7a8ad8", "#8a9ce8", "#6c7ac8"],
    isSharp: true,
    light: 0.95,
    outer: 3.6,
    inner: 2,
    cut: (x) => Math.floor((x + 120) / 23),
    painted: { deep: "#2c2c80", high: "#e0ecff", round: 6 },
  },
]
/** What the hat hangs on, to the right. */
const vane: Glass = [
  {
    points: limb([HAT.x + 4, ROOF, HAT.x + 4, HAT.y + 6], [2.4, 2.2]),
    colors: ["#e8b85c"],
    light: 0.95,
    outer: 2.6,
    painted: GILT,
  },
  {
    points: limb([HAT.x - 10, HAT.y + 26, HAT.x + 18, HAT.y + 26], [2, 2]),
    colors: ["#e8b85c"],
    light: 0.95,
    outer: 2.4,
  },
]
const hat: Glass = [
  {
    points: [-9, 0, -7, -19, 9, -22, 9, 0],
    colors: [OPAL[1], OPAL[5]],
    isSharp: true,
    light: 1.4,
    outer: 3,
    cut: (_, y) => (y < -7 ? 0 : 1),
    painted: MILK,
  },
  {
    points: limb([-16, 0, 16, 0], [3, 3]),
    colors: [OPAL[0]],
    light: 1.4,
    outer: 3,
    painted: MILK,
  },
]
/** Feet at 0. In a nightshirt, and quite bald without the hat. */
const body: Glass = [
  {
    points: [-6, -1, -6, -9, -1, -9, -1, -1],
    colors: ["#f0c8a0"],
    light: 1.05,
    outer: 2.6,
  },
  {
    points: [2, -1, 2, -9, 7, -9, 7, -1],
    colors: ["#f0c8a0"],
    light: 1.05,
    outer: 2.6,
  },
  {
    points: [-13, -7, -8, -30, 8, -30, 13, -7],
    colors: ["#fff0d0", "#ffe2b0"],
    light: 1.12,
    outer: 3.2,
    inner: 1.8,
    cut: (x) => (x < 0 ? 0 : 1),
    painted: { deep: "#a08ac0", high: "#ffffff", round: 6 },
  },
  {
    points: ellipse(0, -39, 11, 11, 18),
    colors: ["#f6d0ac"],
    light: 1.16,
    outer: 3.2,
    painted: {
      deep: "#a8607c",
      high: "#fff8e0",
      round: 7,
      strokes: [
        spot(ring(3, -40, 1.8, 2.4), INK),
        spot(ring(8, -40, 1.6, 2.2), INK),
        line([2, -33, 5, -32, 8, -33], 2, { width: [1.4, 2, 1.4] }),
        wash([0, -35, 1, -34], 4, 0.5, "#e07a8a"),
      ],
    },
  },
]
const arm: Glass = [
  {
    points: limb([0, 0, 5, 8, 9, 14], [3.4, 3, 2.6]),
    colors: ["#ffe2b0"],
    light: 1.12,
    outer: 2.8,
    painted: { deep: "#a08ac0", high: "#ffffff" },
  },
]

export const farRoof = secretLook({
  glasses: [frame, night, vane, hat, body, arm],
  create(piece) {
    const own = createPart(hat).view
    const arms = [createPart(arm).view, createPart(arm).view]
    arms[0].position.set(-7, -26)
    arms[1].position.set(7, -26)
    const neighbor = new Container({
      children: [arms[0], createPart(body).view, arms[1]],
    })
    const pole = createPart(vane).view
    pole.scale.x = piece.vx
    const glow = createHalo(hat, 20)
    glow.blendMode = "add"
    const topper = new Container({ children: [glow, own] })
    const mask = new Graphics()
      .rect(-IN.wide, -IN.tall, 2 * IN.wide, 2 * IN.tall)
      .fill("#ffffff")
    const outside = new Container({
      children: [createPart(night).view, pole, neighbor, topper],
    })
    outside.mask = mask
    const halo = createHalo(frame, 30)
    halo.blendMode = "add"
    const view = new Container({
      children: [halo, createPart(frame).view, outside, mask],
    })
    view.position.set(piece.x, piece.y - DORMER.high)
    const at = { x: piece.turn, wasX: piece.turn, up: 0, wasUp: 0 }
    let facing = piece.vx
    let waves = 0
    let walks = 0
    return {
      view,
      trembling: [outside],
      told({ what }) {
        if (what === "waves") waves = 70
      },
      step({ hero }) {
        at.wasX = at.x
        at.wasUp = at.up
        const isDone = piece.state === "hatted"
        at.x += (Math.max(-255, Math.min(255, piece.turn)) - at.x) * 0.5
        at.up = isDone ? at.up * 0.8 : piece.spin
        const goes = Math.abs(at.x - at.wasX)
        walks += goes * 0.05
        waves = Math.max(0, waves - 1)
        if (piece.state === "copies" && waves === 0) facing = -hero.facing
        // Left alone, it looks up at what it can't have.
        if (piece.state === "") facing = piece.vx
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const isDone = piece.state === "hatted"
        const x = mix(at.wasX, at.x, alpha) * FAR
        const up = mix(at.wasUp, at.up, alpha) * FAR
        const joy = isDone ? Math.abs(Math.sin(time / 9)) * 8 : 0
        neighbor.position.set(x, ROOF + 2 - up - joy)
        neighbor.scale.set(facing * SIZE, SIZE)
        neighbor.rotation = Math.sin(walks) * 0.09
        const isWaving = waves > 0 || isDone
        const wave = isWaving ? -2.5 + Math.sin(time * 0.4) * 0.45 : 0
        // It reaches for it as long as nobody looks.
        const reaches = piece.state === "" ? -2 + Math.sin(time / 20) * 0.2 : 0
        arms[1].rotation =
          wave || reaches || (up > 2 ? -2.6 : Math.sin(walks) * 0.7)
        arms[0].rotation = 1.1 + (up > 2 ? 1.6 : -Math.sin(walks) * 0.7)
        const lands = isDone ? overshoot(clamp01(piece.steps / 18)) : 0
        topper.position.set(
          mix(HAT.x * piece.vx, x, lands),
          mix(HAT.y, ROOF - 47 * SIZE - up - joy, clamp01(lands)),
        )
        topper.rotation = isDone
          ? 0.12 * facing
          : piece.vx * 0.25 + Math.sin(time / 23) * 0.12
        glow.tint = opalTint(time)
        glow.alpha = isDone ? 0.5 : 0.45 + Math.sin(time / 18) * 0.25
        halo.tint = opalTint(time)
        halo.alpha = isDone ? 0.4 : 0.14
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - DORMER.high,
          piece.state === "hatted" ? 0.6 : 0.3,
          piece.steps,
          350,
        ),
      ],
    }
  },
})
