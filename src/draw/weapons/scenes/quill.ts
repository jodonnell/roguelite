import { Container, Graphics } from "pixi.js"
import { NIB_AT, WRITTEN_STEPS } from "@/src/sim/weapons/ways/quill"
import { clamp01, placeOf } from "../../between"
import { INK } from "../../look"
import type { Scene, WeaponLook } from "../weapon"

export const WRITING = ["#a8bcff", "#e4ecff", "#7a8cf4"] as const
const PALE = "#fbf6e4"
/** The oldest part of a line gets thinner over so many places. */
const DRIES = 8

type Place = Readonly<{ x: number; y: number }>

const strokeAlong = (
  drawing: Graphics,
  line: readonly Place[],
  wide: number,
  color: string,
  alpha = 1,
) => {
  for (let i = 1; i < line.length; i += 1) {
    const width = wide * Math.min(1, (i + 2) / DRIES)
    drawing
      .moveTo(line[i - 1].x, line[i - 1].y)
      .lineTo(line[i].x, line[i].y)
      .stroke({ width, color, alpha, cap: "round" })
  }
}

/** What the line has closed in: a window of a few large panes. */
const drawWindow = (
  drawing: Graphics,
  line: readonly Place[],
  left: number,
) => {
  const middle = {
    x: line.reduce((sum, { x }) => sum + x, 0) / line.length,
    y: line.reduce((sum, { y }) => sum + y, 0) / line.length,
  }
  const every = Math.max(1, Math.round(line.length / 7))
  const corners = line.filter(
    (_, i) => i % every === 0 || i === line.length - 1,
  )
  const apart = left * 46
  corners.forEach((from, i) => {
    const to = corners[(i + 1) % corners.length]
    const way = Math.atan2(
      (from.y + to.y) / 2 - middle.y,
      (from.x + to.x) / 2 - middle.x,
    )
    // It bursts from its middle.
    const [dx, dy] = [Math.cos(way) * apart, Math.sin(way) * apart]
    drawing
      .poly([middle, from, to].flatMap(({ x, y }) => [x + dx, y + dy]))
      .fill({
        color: i % 3 === 1 ? PALE : WRITING[i % 3],
        alpha: 0.85 * (1 - left),
      })
      .stroke({ color: INK, width: 5, join: "miter", alpha: 1 - left })
  })
}

const create = (): Scene => {
  const behind = new Container()
  const before = new Container()
  const drawing = new Graphics()
  behind.addChild(drawing)
  return {
    behind,
    before,
    step() {},
    draw(run, alpha) {
      const { hero } = run
      const { craft } = hero
      drawing.clear()
      if (craft?.of !== "quill") return
      if (craft.isWriting && craft.line.length > 0) {
        const { x, y } = placeOf(hero, alpha)
        const line = [...craft.line, { x, y: y - NIB_AT }]
        strokeAlong(drawing, line, 15, INK)
        strokeAlong(drawing, line, 8, WRITING[0])
        strokeAlong(drawing, line, 3, PALE)
      }
      const { written } = craft
      if (!written) return
      const left = clamp01(
        (written.age + (run.freeze > 0 ? 0 : alpha)) / WRITTEN_STEPS,
      )
      drawWindow(drawing, written.line, left)
      // The line itself is cut, as wide as it hits.
      strokeAlong(drawing, written.line, 52 * (1 - left) + 4, INK, 1 - left)
      strokeAlong(drawing, written.line, 42 * (1 - left), WRITING[0], 1 - left)
      strokeAlong(drawing, written.line, 20 * (1 - left), PALE, 1 - left)
    },
  }
}

export const quillScene: WeaponLook["scene"] = { pictures: [], create }
