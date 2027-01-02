import { Container, Graphics } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import { INK } from "@/src/draw/look"
import { words } from "@/src/draw/words"

/*
 * Pictures of single keys, and of the buttons of a gamepad as they are painted on the
 * one in use. Each has its left edge at 0 and its middle at the height 0.
 */

const FACE = "#efe3c2"
const SHINE = "#fffaf0"
const LIP = "#b59a6c"
/** Which way an arrow points, as a turn from pointing right. */
const ARROWS: Readonly<Record<string, number>> = {
  right: 0,
  down: Math.PI / 2,
  left: Math.PI,
  up: -Math.PI / 2,
}
const CAP_HEIGHT = 40
const MIDDLE = CAP_HEIGHT / 2

export type Cap = Container & { long: number }

type Sign = Readonly<{ round: string; color?: string }> | string

const FAMILIES: Readonly<Record<Device["family"], readonly Sign[]>> = {
  letters: [
    { round: "A", color: "#9ad47a" },
    { round: "B", color: "#f0a468" },
    { round: "X", color: "#7ab8f0" },
    { round: "Y", color: "#f5d05a" },
    "LB",
    "RB",
    "LT",
    "RT",
    "View",
    "menu",
    "LS",
    "RS",
  ],
  shapes: [
    { round: "cross" },
    { round: "circle" },
    { round: "square" },
    { round: "triangle" },
    "L1",
    "R1",
    "L2",
    "R2",
    "Share",
    "menu",
    "L3",
    "R3",
  ],
  turned: [
    { round: "B" },
    { round: "A" },
    { round: "Y" },
    { round: "X" },
    "L",
    "R",
    "ZL",
    "ZR",
    "-",
    "+",
    "LS",
    "RS",
  ],
}
const CROSS: Readonly<Record<string, string>> = {
  Pad12: "up",
  Pad13: "down",
  Pad14: "left",
  Pad15: "right",
}

const drawArrow = (
  g: Graphics,
  x: number,
  y: number,
  turn: number,
  size: number,
  color = INK,
) => {
  const cos = Math.cos(turn)
  const sin = Math.sin(turn)
  const corners = [
    [-0.8, -0.85],
    [0.95, 0],
    [-0.8, 0.85],
  ].map(([u, v]) => [u * size, v * size])
  g.poly(
    corners.flatMap(([u, v]) => [x + u * cos - v * sin, y + u * sin + v * cos]),
  ).fill(color)
}

/** The shapes that some gamepads have in place of letters. */
const drawShape = (g: Graphics, name: string) => {
  const line = { color: INK, width: 4, join: "round", cap: "round" } as const
  if (name === "circle") g.circle(MIDDLE, 0, 8)
  if (name === "square") g.rect(MIDDLE - 7, -7, 14, 14)
  if (name === "triangle") {
    g.poly([MIDDLE, -9, MIDDLE + 9, 6, MIDDLE - 9, 6])
  }
  if (name === "cross") {
    g.moveTo(MIDDLE - 7, -7).lineTo(MIDDLE + 7, 7)
    g.moveTo(MIDDLE + 7, -7).lineTo(MIDDLE - 7, 7)
  }
  g.stroke(line)
}

const emptyCap = () => {
  const g = new Graphics()
  const cap: Cap = Object.assign(new Container({ children: [g] }), {
    long: CAP_HEIGHT,
  })
  return { cap, g }
}

const plusCap = () => {
  const { cap } = emptyCap()
  cap.addChild(
    words("+", 9, -1, { size: 29, color: SHINE, hasEdge: true, isFixed: true }),
  )
  cap.long = 18
  return cap
}

/** A key, or a button at the edge of a gamepad, which is flatter. */
const boxCap = (label: string, isKey: boolean) => {
  const { cap, g } = emptyCap()
  const turn = isKey ? ARROWS[label] : undefined
  const isMenu = !isKey && label === "menu"
  const text =
    turn === undefined && !isMenu
      ? words(label, 0, -3, { size: 29, isFixed: true })
      : null
  if (text) cap.long = Math.max(CAP_HEIGHT, text.width + 26)
  const { long } = cap
  const round = isKey ? 9 : 15
  // A dark edge, the front of the key, and its lit top
  g.roundRect(0, -MIDDLE, long, CAP_HEIGHT + 3, round).fill(INK)
  g.roundRect(3, 3 - MIDDLE, long - 6, CAP_HEIGHT - 3, round - 2).fill(LIP)
  g.roundRect(3, 3 - MIDDLE, long - 6, CAP_HEIGHT - 9, round - 2).fill(FACE)
  g.roundRect(round, 5 - MIDDLE, long - round * 2, 3, 1.5).fill(SHINE)
  if (text) {
    text.x = long / 2
    cap.addChild(text)
  } else if (isMenu) {
    for (const y of [-8, -2, 4]) g.rect(MIDDLE - 8, y, 16, 3).fill(INK)
  } else if (turn !== undefined) drawArrow(g, long / 2, 0, turn, 10)
  return cap
}

const roundCap = ({ round, color = FACE }: Exclude<Sign, string>) => {
  const { cap, g } = emptyCap()
  g.circle(MIDDLE, 0, MIDDLE).fill(INK)
  g.circle(MIDDLE, 0, MIDDLE - 4).fill(color)
  if (round.length === 1)
    cap.addChild(words(round, MIDDLE, -2, { size: 29, isFixed: true }))
  else drawShape(g, round)
  return cap
}

/** The whole mouse, to point with. */
export const MOUSE = "Mouse"
/** Which button of a mouse each of these names lights. */
const CLICKS: Readonly<Record<string, number>> = {
  "Left click": -1,
  "Middle click": 0,
  "Right click": 1,
}

/** A mouse from above, with the button that is meant in gold, if there is one. */
const mouseCap = (side: number | null) => {
  const { cap, g } = emptyCap()
  const half = 14
  g.roundRect(MIDDLE - half - 3, -23, half * 2 + 6, 46, 17).fill(INK)
  g.roundRect(MIDDLE - half, -20, half * 2, 40, 14).fill(FACE)
  if (side) {
    // One quarter of it, round at the outer corner
    const outer = MIDDLE + side * half
    g.moveTo(MIDDLE, -20)
      .arcTo(outer, -20, outer, -2, 14)
      .lineTo(outer, -2)
      .lineTo(MIDDLE, -2)
      .fill("#f2a93b")
  }
  g.rect(MIDDLE - half, -3, half * 2, 3).fill(INK)
  g.rect(MIDDLE - 1.5, -20, 3, 18).fill(INK)
  const wheel = side === 0 ? "#f2a93b" : LIP
  g.roundRect(MIDDLE - 5, -16, 10, 12, 5).fill(INK)
  g.roundRect(MIDDLE - 3, -14, 6, 8, 3).fill(wheel)
  return cap
}

/** The cross of a gamepad, with the arm that is meant in light. */
const crossCap = (lit?: string) => {
  const { cap, g } = emptyCap()
  const arm = 7
  const drawCross = (more: number, color: string) => {
    const reach = MIDDLE - 3 + more
    const half = arm + more
    g.rect(MIDDLE - half, -reach, half * 2, reach * 2).fill(color)
    g.rect(MIDDLE - reach, -half, reach * 2, half * 2).fill(color)
  }
  drawCross(3, INK)
  drawCross(0, lit ? "#8d83a0" : FACE)
  if (!lit) return cap
  const turn = ARROWS[lit]
  const [x, y] = [Math.cos(turn) * 12, Math.sin(turn) * 12]
  g.rect(MIDDLE + x - arm, y - arm, arm * 2, arm * 2).fill(FACE)
  drawArrow(g, MIDDLE + x, y, turn, 5)
  return cap
}

const stickCap = () => {
  const { cap, g } = emptyCap()
  // Arrows beside it, as a round button looks much like it from above.
  const middle = 32
  for (const [side, turn] of [
    [-1, ARROWS.left],
    [1, ARROWS.right],
  ]) {
    drawArrow(g, middle + side * 25, 0, turn, 10, INK)
    drawArrow(g, middle + side * 25, 0, turn, 6, FACE)
  }
  g.circle(middle, 0, 17).fill(INK)
  g.circle(middle, 0, 13).fill(LIP)
  g.circle(middle, -2, 11).fill(FACE)
  cap.long = middle * 2
  return cap
}

/**
 * One key or button. `mark` is what `Device` calls it, or "+" between two that are
 * pressed together, or "stick" or "cross" for all of these.
 */
export const capOf = (
  mark: string,
  { kind, family }: Pick<Device, "kind" | "family">,
): Cap => {
  if (mark === "+") return plusCap()
  if (kind === "keys") {
    if (mark === MOUSE) return mouseCap(null)
    return mark in CLICKS ? mouseCap(CLICKS[mark]) : boxCap(mark, true)
  }
  if (mark === "stick") return stickCap()
  if (mark === "cross") return crossCap()
  if (CROSS[mark]) return crossCap(CROSS[mark])
  const number = Number(mark.replace("Pad", ""))
  const sign: Sign = FAMILIES[family][number] ?? String(number + 1)
  return typeof sign === "string" ? boxCap(sign, false) : roundCap(sign)
}
