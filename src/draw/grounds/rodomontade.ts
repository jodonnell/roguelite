import type { Graphics } from "pixi.js"
import type { Bolt } from "@/src/sim/foes/rodomontade"
import { INK } from "../look"
import type { Ground } from "./ground"

const DANGER = "#ff3a1e"
const PALE = "#ffe0b0"
/** The lightning is cut into panes that are about so long. */
const PANE = 74
/** A thread of it feels its way down, and another one every so many steps. */
const FLICKERS = 4
const GROPING = 40
const COMING_STEPS = 16

/** The same for the same two, from -1 to 1. */
const chanceOf = (a: number, b: number) => {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5
  return (value - Math.floor(value)) * 2 - 1
}

/** Where its bends are, from the top down. */
const bendsOf = (
  { box: { left, right, top } }: Bolt,
  to: number,
  wide: number,
  seed: number,
) => {
  const count = Math.max(2, Math.round((to - top) / PANE))
  return Array.from({ length: count + 1 }, (_, i) => ({
    x:
      (left + right) / 2 +
      (i === count ? 0 : chanceOf(i, seed) * wide * 0.5 + (i % 2 ? 1 : -1) * 6),
    y: top + ((to - top) * i) / count,
  }))
}

/** Whoever is the highest now wears this over the head. */
const drawMark = (g: Graphics, x: number, to: number, isSet: boolean) => {
  const y = to - (isSet ? 12 : 20)
  g.poly([x - 17, y - 25, x, y - 15, x + 17, y - 25, x, y])
    .fill(isSet ? DANGER : "#ff8a2e")
    .stroke({ color: INK, width: 4.5, join: "round" })
}

const drawComing = (g: Graphics, bolt: Bolt, steps: number, time: number) => {
  const { left, right, top, bottom } = bolt.box
  const seed = Math.floor(time / FLICKERS)
  const coming = Math.min(1, steps / COMING_STEPS)
  const x = (left + right) / 2
  if (bolt.isSet) {
    // From now on it is known where, and only this is hit.
    const pulse = 0.2 + 0.1 * Math.sin(time * 0.5)
    const count = Math.max(1, Math.round((bottom - top) / PANE))
    const high = (bottom - top) / count
    for (let i = 0; i < count; i += 1) {
      g.rect(left, top + i * high, right - left, high)
        .fill({ color: DANGER, alpha: i % 2 ? pulse : pulse + 0.1 })
        .stroke({ color: INK, width: 4, alpha: 0.6 })
    }
    for (const edge of [left, right]) {
      g.moveTo(edge, top).lineTo(edge, bottom)
      g.stroke({ color: DANGER, width: 6 })
      g.moveTo(edge, top).lineTo(edge, bottom)
      g.stroke({ color: PALE, width: 1.8 })
    }
  }
  const to = top + (bolt.to - 30 - top) * coming
  if (to - top > 20) {
    const bends = bendsOf(bolt, to, GROPING, seed)
    for (const [color, width] of [
      [INK, 12],
      [bolt.isSet ? DANGER : "#ff8a2e", 7],
      [PALE, 2.6],
    ] as const) {
      g.moveTo(bends[0].x, bends[0].y)
      for (const bend of bends.slice(1)) g.lineTo(bend.x, bend.y)
      g.stroke({ color, width, join: "round" })
    }
  }
  if (coming === 1) drawMark(g, x, bolt.to, bolt.isSet)
}

/** All of it at once, as panes of cream and gold that are as wide as what it hits. */
const drawBolt = (g: Graphics, bolt: Bolt, steps: number) => {
  const { left, right, bottom } = bolt.box
  const wide = right - left
  const seed = 5 + Math.floor(steps / 3)
  const bends = bendsOf(bolt, bottom, wide * 0.3, seed)
  const alpha = Math.min(1, (15 - steps) / 6)
  g.rect(left, bolt.box.top, wide, bottom - bolt.box.top).fill({
    color: "#ffd45a",
    alpha: 0.22 * alpha,
  })
  const half = (i: number) => wide * (i % 2 ? 0.27 : 0.42)
  for (let i = 0; i + 1 < bends.length; i += 1) {
    const [a, b] = [bends[i], bends[i + 1]]
    const [from, to] = [half(i), half(i + 1)]
    g.poly([a.x - from, a.y, a.x + from, a.y, b.x + to, b.y, b.x - to, b.y])
      .fill({ color: i % 2 ? "#ffd45a" : "#ffe894", alpha })
      .stroke({ color: INK, width: 6, join: "round", alpha })
    const [c, d] = [from * 0.4, to * 0.4]
    g.poly([a.x - c, a.y, a.x + c, a.y, b.x + d, b.y, b.x - d, b.y]).fill({
      color: "#fffdf0",
      alpha,
    })
  }
}

/** The lightning that a Rodomontade calls. */
export const rodomontade = (): Ground => ({
  draw({ mood, moodSteps, bolt }, { paint, time }) {
    if (!bolt) return
    if (mood === "windup") drawComing(paint, bolt, moodSteps, time)
    if (mood === "strike") drawBolt(paint, bolt, moodSteps)
  },
})
