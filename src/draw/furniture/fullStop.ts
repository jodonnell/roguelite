import { Container, Graphics, Text } from "pixi.js"
import { STOP, WRITES_FOR } from "@/src/sim/furniture/fullStop"
import { mix } from "../between"
import { line, ring, spot, wash } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse } from "../glass/shapes"
import { lineOf } from "../pages/felledLines"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK, TIMBER } from "../secrets/paint"
import { FONT } from "../stage"

const W = 188
const HIGH = 292
const LOW = 22
const INK = "#3a1a6c"
const SIZE = 28

/** A page as high as a door, out of a book that nobody can lift. */
const page: Glass = [
  {
    points: box(-W, -HIGH, 2 * W, HIGH - LOW),
    colors: ["#dcc49a", "#d4ba8e", "#e2cca4"],
    isSharp: true,
    light: 0.86,
    outer: 5,
    inner: 2,
    // No lead runs through what is to be read.
    cut: (x, y) => (y < -HIGH + 48 ? (x < -40 ? 0 : 1) : y > -34 ? 2 : 3),
    painted: {
      deep: "#7a5a78",
      high: "#fff4d4",
      round: 16,
      strokes: [
        wash([-W + 8, -HIGH + 20, -W + 8, -LOW - 20], 16, 0.3),
        line([-60, -HIGH + 26, 0, -HIGH + 20, 60, -HIGH + 26], 4, {
          width: [1.4, 4, 1.4],
        }),
        spot(ring(0, -HIGH + 23, 5), "ink"),
      ],
    },
  },
  {
    points: box(-W - 14, -HIGH - 10, 2 * W + 28, 15),
    colors: ["#b8785a", "#c88a64"],
    isSharp: true,
    light: 0.95,
    outer: 4.5,
    cut: (x) => (x < -30 ? 0 : 1),
    painted: TIMBER,
  },
  ...[-W - 14, W + 14].map((x) => ({
    points: ellipse(x, -HIGH - 3, 10, 10, 16),
    colors: ["#ffd564"],
    light: 1,
    outer: 4,
    painted: GILT,
  })),
]
const R = STOP.round
/** It is very sure of itself. */
const stop: Glass = [
  {
    points: ellipse(0, 0, R, R, 24),
    colors: ["#5a3aa8", "#6a48bc", "#4c3096"],
    light: 0.95,
    outer: 5,
    cut: (x, y) => (x + y < -8 ? 0 : x + y < 8 ? 1 : 2),
    painted: { deep: "#1c0c58", high: "#e8d0ff", round: 12 },
  },
]
const sure: Glass = [
  {
    points: ellipse(0, 0, 13, 9, 20),
    colors: ["#fff2d8"],
    light: 1.3,
    outer: 2.6,
    painted: {
      deep: "#b8a0d0",
      high: "#ffffff",
      strokes: [
        spot(ring(-5, 0, 2.6, 3.4), "#2a1450"),
        spot(ring(5, 0, 2.6, 3.4), "#2a1450"),
        line([-11, -6, -5, -4, -1, -3], 3),
        line([11, -6, 5, -4, 1, -3], 3),
      ],
    },
  },
]
/** What it is once nobody needs it at the end any more. */
const pearl: Glass = [
  {
    points: ellipse(0, 0, R, R, 24),
    colors: OPAL,
    light: 1.35,
    outer: 5,
    inner: 2,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < 0 ? 0 : 2),
    painted: MILK,
  },
]

const firstName = (name: string) => name.split(" ")[0]

const written = (text: string, y: number, isEnd: boolean) => {
  const made = new Text({
    text,
    style: {
      fontFamily: FONT,
      fontSize: SIZE,
      fill: INK,
      align: isEnd ? "right" : "left",
      lineHeight: SIZE * 1.3,
      wordWrap: true,
      wordWrapWidth: STOP.aside + W - 34,
    },
  })
  made.anchor.set(isEnd ? 1 : 0, 1)
  made.position.set(isEnd ? STOP.aside - R - 5 : -W + 26, y)
  return made
}

export const fullStop = secretLook({
  glasses: [page, stop, sure, pearl],
  create(piece, run) {
    const last = run.left?.last
    const told = lineOf(last?.felledBy ?? null, last?.name ?? "Somebody")
    const end = written(told.replace(/\.$/, ""), -STOP.up + 16, true)
    const after = `And ${firstName(run.heir.name)} was told how.`
    const more = written(after, -LOW - 28, false)
    const halo = createHalo(stop, 26)
    halo.blendMode = "add"
    const eyes = createPart(sure).view
    const bead = createPart(pearl).view
    const dark = createPart(stop).view
    const ball = new Container({ children: [halo, dark, bead, eyes] })
    const sheet = new Container({
      children: [createPart(page).view, end, more],
    })
    sheet.position.set(piece.homeX, piece.homeY)
    const pen = new Graphics()
    const view = new Container({ children: [sheet, pen, ball] })
    let frowns = 0
    return {
      view,
      trembling: [ball],
      told({ what }) {
        if (what === "bumps") frowns = 16
      },
      step: () => (frowns = Math.max(0, frowns - 1)),
      draw({ step }, alpha) {
        const time = step + alpha
        const { state } = piece
        const isOpen = state === "open"
        const isHome = state === ""
        const x = mix(piece.wasX, piece.x, alpha)
        const y = mix(piece.wasY, piece.y, alpha)
        // It wobbles where it hangs, as it is loose.
        const loose = isHome ? Math.max(0, Math.sin(time / 30)) ** 6 : 0
        ball.position.set(x + Math.sin(time * 0.9) * loose * 3, y)
        const turn = mix(piece.wasTurn, piece.turn, alpha)
        dark.rotation = turn
        bead.rotation = turn
        eyes.rotation = isHome ? Math.sin(time * 0.9) * loose * 0.2 : 0
        eyes.y = frowns > 0 ? 3 : 0
        eyes.x =
          state === "returns" ? Math.sign(piece.homeX + STOP.aside - x) * 3 : 0
        bead.visible = isOpen
        eyes.visible = !isOpen
        halo.tint = opalTint(time)
        halo.alpha = isOpen ? 0.6 : 0.3 + loose * 0.4
        const part = isOpen ? 1 : isHome ? 0 : piece.spin / WRITES_FOR
        const count = Math.floor(after.length * Math.min(1, part * 1.05))
        const now = after.slice(0, count)
        if (more.text !== now) more.text = now
        pen.clear()
        if (!isHome && !isOpen) {
          // Whatever writes on is only a light.
          const at = {
            x: piece.homeX + more.x + (count > 0 ? more.width : 0) + 8,
            y: piece.homeY - LOW - 44 + Math.sin(time * 0.5) * 4,
          }
          pen
            .circle(at.x, at.y, 9)
            .fill({ color: opalTint(time * 3), alpha: 0.5 })
            .circle(at.x, at.y, 4.5)
            .fill({ color: "#ffffff" })
        }
      },
      lights: () => [
        opalLight(
          piece.homeX,
          piece.homeY - 160,
          piece.state === "open" ? 0.55 : 0.24,
          piece.steps,
          360,
        ),
      ],
    }
  },
})
