import type { Graphics, PointData } from "pixi.js"
import { mix } from "../../../between"
import { INK } from "../../../look"
import { CREAM, YARN } from "./glass"

/** How far apart the places are that a thread is drawn through. */
const PLY = 13
const LEAD_WIDTH = 10
const THREAD_WIDTH = 6

/** How a stretch of thread hangs now. */
export type Hang = {
  sag: number
  speed: number
  /** How much it trembles, from 0 to 1. */
  shake: number
}
export const createHang = (): Hang => ({ sag: 0, speed: 0, shake: 0 })

/** It swings a little before it hangs as it should. */
export const stepHang = (hang: Hang, sag: number) => {
  hang.speed = (hang.speed + (sag - hang.sag) * 0.16) * 0.8
  hang.sag += hang.speed
  hang.shake *= 0.88
}

/** The places that a thread between two others goes through. */
export const threadBetween = (
  from: PointData,
  to: PointData,
  { sag, shake }: Hang,
  time: number,
): PointData[] => {
  const far = Math.hypot(to.x - from.x, to.y - from.y)
  const count = Math.max(2, Math.ceil(far / PLY))
  // Long threads swing far, and short ones hardly.
  const swing = shake * Math.min(15, far * 0.035)
  const waves = Math.max(1, Math.round(far / 110))
  const aside = {
    x: -(to.y - from.y) / Math.max(1, far),
    y: (to.x - from.x) / Math.max(1, far),
  }
  return Array.from({ length: count + 1 }, (_, i) => {
    const part = i / count
    const bow = 4 * part * (1 - part)
    const wave = Math.sin(part * Math.PI * waves) * Math.cos(time * 1.9) * swing
    return {
      x: mix(from.x, to.x, part) + aside.x * wave,
      y: mix(from.y, to.y, part) + aside.y * wave + sag * bow,
    }
  })
}

const run = (g: Graphics, points: readonly PointData[]) => {
  g.moveTo(points[0].x, points[0].y)
  for (const { x, y } of points.slice(1)) g.lineTo(x, y)
  return g
}

/** Yarn of two plies, as panes that lie slanted across it. */
export const drawThread = (
  g: Graphics,
  points: readonly PointData[],
  /** How much light is in it, from 0 to 1. */
  light = 0,
  wide = 1,
) => {
  if (points.length < 2) return
  const round = { cap: "round", join: "round" } as const
  for (const [width, alpha] of [
    [30, 0.1 + light * 0.16],
    [18, 0.14 + light * 0.22],
  ]) {
    run(g, points).stroke({ color: YARN, width: width * wide, alpha, ...round })
  }
  run(g, points).stroke({ color: INK, width: LEAD_WIDTH * wide, ...round })
  run(g, points).stroke({
    color: light > 0.6 ? "#ffa8e8" : YARN,
    width: THREAD_WIDTH * wide,
    ...round,
  })
  for (let i = 0; i < points.length - 1; i += 2) {
    const [a, b] = [points[i], points[i + 1]]
    const far = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y))
    const [along, down] = [(b.x - a.x) / far, (b.y - a.y) / far]
    const half = (THREAD_WIDTH * wide) / 2
    // Slanted: one side of a ply is further along than the other.
    const corner = (from: number, side: number) => [
      a.x + along * (from + side * 3) - down * half * side,
      a.y + down * (from + side * 3) + along * half * side,
    ]
    g.poly([
      ...corner(1, -1),
      ...corner(8, -1),
      ...corner(8, 1),
      ...corner(1, 1),
    ]).fill(CREAM)
  }
}

/** Foes less high than this are small. */
const SMALL = 75

/** A turn or two of yarn around the lower half of something, with a bow. */
export const drawTurns = (
  g: Graphics,
  { x, y }: PointData,
  width: number,
  height: number,
  light: number,
) => {
  // Around the waist of what is big, and all across what is small.
  const half = Math.min(width / 2 + 3, 62)
  // A small foe would vanish under more than one.
  const turns = [
    { from: 0.06, to: 0.2 },
    { from: 0.22, to: 0.06 },
  ].slice(0, height < SMALL ? 1 : 2)
  for (const { from, to } of turns) {
    const points = Array.from({ length: 9 }, (_, i) => {
      const part = i / 8
      return {
        x: x - half + part * half * 2,
        y:
          y +
          height * mix(from, to, part) +
          Math.sin(part * Math.PI) * height * 0.08,
      }
    })
    drawThread(g, points, light, 0.55)
  }
  // Two loops, as of a shoe.
  const bow = { x, y: y + height * 0.17 }
  for (const side of [-1, 1]) {
    g.poly([
      bow.x,
      bow.y,
      bow.x + side * 11,
      bow.y - 10,
      bow.x + side * 18,
      bow.y - 4,
      bow.x + side * 12,
      bow.y + 5,
    ])
      .fill(side < 0 ? YARN : "#ff96e2")
      .stroke({ color: INK, width: 2.5, join: "round" })
  }
  g.circle(bow.x, bow.y, 4.5).fill(CREAM).stroke({ color: INK, width: 2.5 })
}

/** Stitches that go round above the head of a foe that is dazed. */
export const drawStitches = (
  g: Graphics,
  { x, y }: PointData,
  wide: number,
  time: number,
) => {
  for (let i = 0; i < 3; i += 1) {
    const turn = time * 0.13 + (i * Math.PI * 2) / 3
    const at = { x: x + Math.cos(turn) * wide, y: y + Math.sin(turn) * 7 }
    const size = 7 + Math.sin(turn) * 2
    for (const [width, color] of [
      [8, INK],
      [4, i === 0 ? CREAM : YARN],
    ] as const) {
      g.moveTo(at.x - size, at.y - size)
        .lineTo(at.x + size, at.y + size)
        .moveTo(at.x + size, at.y - size)
        .lineTo(at.x - size, at.y + size)
        .stroke({ color, width, cap: "round" })
    }
  }
}

/** How long each stitch is of those that lead to where a needle would hold. */
const STITCH = 15
const GAP = 13

/**
 * Where a needle would hold, over her: a seam that runs up to an eye to hang on by. It
 * is there only as long as she aims, so that it says what the key would do.
 */
export const drawHold = (
  g: Graphics,
  from: PointData,
  to: PointData,
  time: number,
) => {
  const far = Math.max(1, Math.hypot(to.x - from.x, to.y - from.y))
  const [x, y] = [(to.x - from.x) / far, (to.y - from.y) / far]
  const size = 15 + Math.sin(time * 0.16) * 2
  for (const [width, color] of [
    [8, INK],
    [4, YARN],
  ] as const) {
    for (
      let at = GAP + ((time * 1.2) % (STITCH + GAP));
      at < far - size - STITCH;
      at += STITCH + GAP
    ) {
      g.moveTo(from.x + x * at, from.y + y * at).lineTo(
        from.x + x * (at + STITCH),
        from.y + y * (at + STITCH),
      )
    }
    g.stroke({ color, width, cap: "round" })
  }
  g.circle(to.x, to.y, size).stroke({ color: INK, width: 11 })
  g.circle(to.x, to.y, size).stroke({ color: CREAM, width: 5 })
}
