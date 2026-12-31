import { Container, Graphics } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import { INK } from "@/src/draw/look"
import { words } from "@/src/draw/words"

/** Everything that can be done, and what to press for it. */
const KEYS = {
  choose: { keys: ["left", "right"], pad: ["cross"] },
  look: { keys: ["left", "right", "up", "down"], pad: ["cross"] },
  confirm: { keys: ["Enter"], pad: ["A"] },
  move: { keys: ["left", "right"], pad: ["stick"] },
  jump: { keys: ["Space"], pad: ["A"] },
  attack: { keys: ["X"], pad: ["X"] },
  plunge: { keys: ["down", "+", "X"], pad: ["down", "+", "X"] },
  drop: { keys: ["down", "+", "Space"], pad: ["down", "+", "A"] },
  dash: { keys: ["C"], pad: ["B"] },
  spell: { keys: ["V"], pad: ["Y"] },
  conjure: { keys: ["F"], pad: ["LB"] },
  take: { keys: ["up"], pad: ["up"] },
  pause: { keys: ["Esc"], pad: ["Start"] },
  mute: { keys: ["M"], pad: [] },
  light: { keys: ["G"], pad: [] },
} satisfies Record<string, Record<Device, readonly string[]>>

export type Deed = keyof typeof KEYS

const FACE = "#efe3c2"
const SHINE = "#fffaf0"
const LIP = "#b59a6c"
const PAD_COLORS: Readonly<Record<string, string>> = {
  A: "#8fd46a",
  B: "#f0705a",
  X: "#6ab4f0",
  Y: "#f5c84a",
}
/** Which way an arrow points, as a turn from pointing right. */
const ARROWS: Readonly<Record<string, number>> = {
  right: 0,
  down: Math.PI / 2,
  left: Math.PI,
  up: -Math.PI / 2,
}
const HEIGHT = 40

const drawArrow = (g: Graphics, x: number, turn: number, size: number) => {
  const cos = Math.cos(turn)
  const sin = Math.sin(turn)
  const points = [-0.8, -0.85, 0.95, 0, -0.8, 0.85].map((at) => at * size)
  const [a, b, c, d, e, f] = points
  g.poly(
    [
      [a, b],
      [c, d],
      [e, f],
    ].flatMap(([u, v]) => [x + u * cos - v * sin, u * sin + v * cos]),
  ).fill(INK)
}

/** One key, or a button of a gamepad. Its left edge is at 0. */
const capOf = (key: string, device: Device): Container & { long: number } => {
  const cap = Object.assign(new Container(), { long: HEIGHT })
  const g = new Graphics()
  cap.addChild(g)
  if (key === "+") {
    const plus = words("+", 9, -1, { size: 26, color: SHINE, hasEdge: true })
    cap.addChild(plus)
    cap.long = 18
    return cap
  }
  const middle = HEIGHT / 2
  const turn = ARROWS[key]
  if (key === "cross" || key === "stick") {
    g.circle(middle, 0, middle).fill(INK)
    g.circle(middle, 0, middle - 4).fill(FACE)
    if (key === "stick") g.circle(middle, 0, 8).fill(INK)
    else {
      for (const way of Object.values(ARROWS)) {
        const arm = [middle + Math.cos(way) * 9, Math.sin(way) * 9]
        g.circle(arm[0], arm[1], 3.6).fill(INK)
      }
    }
    return cap
  }
  const color = device === "pad" ? PAD_COLORS[key] : undefined
  if (color) {
    g.circle(middle, 0, middle).fill(INK)
    g.circle(middle, 0, middle - 4).fill(color)
    cap.addChild(words(key, middle, -1, { size: 25 }))
    return cap
  }
  const label = turn === undefined ? words(key, 0, -2, { size: 24 }) : null
  cap.long = label ? Math.max(HEIGHT, label.width + 26) : HEIGHT
  const { long } = cap
  // A dark edge, the front of the key, and its lit top
  g.roundRect(0, -middle, long, HEIGHT + 3, 9).fill(INK)
  g.roundRect(3, -middle + 3, long - 6, HEIGHT - 3, 7).fill(LIP)
  g.roundRect(3, -middle + 3, long - 6, HEIGHT - 9, 7).fill(FACE)
  g.roundRect(7, -middle + 5, long - 14, 3, 1.5).fill(SHINE)
  if (label) {
    label.x = long / 2
    cap.addChild(label)
  } else drawArrow(g, long / 2, turn, 10)
  return cap
}

/** The keys for something, side by side, with their left edge at 0. */
export const keysOf = (deed: Deed, device: Device) => {
  const row = Object.assign(new Container(), { long: 0 })
  for (const key of KEYS[deed][device]) {
    const cap = capOf(key, device)
    cap.x = row.long
    row.long += cap.long + 5
    row.addChild(cap)
  }
  row.long = Math.max(0, row.long - 5)
  return row
}

type Hint = readonly [Deed, string]

type Hints = Readonly<{
  view: Container
  draw: (hints: readonly Hint[], device: Device) => void
}>

const GAP = 46

/** A row of keys, each with what it does, around a middle point. */
export const createHints = (x: number, y: number, size = 28): Hints => {
  const view = new Container({ x, y })
  let drawn = ""
  return {
    view,
    draw(hints, device) {
      const now = JSON.stringify([hints, device])
      if (now === drawn) return
      drawn = now
      for (const child of view.removeChildren()) {
        child.destroy({ children: true })
      }
      let long = 0
      for (const [deed, text] of hints) {
        const keys = keysOf(deed, device)
        if (keys.long === 0) continue
        const label = words(text, 0, -1, {
          size,
          color: "#fff4d6",
          hasEdge: true,
        })
        label.anchor.set(0, 0.5)
        keys.x = long
        label.x = long + keys.long + 12
        long = label.x + label.width + GAP
        view.addChild(keys, label)
      }
      for (const child of view.children) child.x -= (long - GAP) / 2
    },
  }
}
