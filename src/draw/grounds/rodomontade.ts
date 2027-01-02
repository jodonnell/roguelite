import type { Graphics } from "pixi.js"
import { clamp } from "@/src/sim/between"
import {
  type Bolt,
  LAST_STEPS,
  SET_STEPS,
  WINDUP_STEPS,
} from "@/src/sim/foes/rodomontade"
import { INK } from "../look"
import type { Ground } from "./ground"

/** Its light is that of the sky. Who stands in it will be struck. */
const SKY = "#ffd45a"
const PALE = "#fff3c8"
/** The lightning is cut into panes that are about so long. */
const PANE = 74
/** A thread of it feels its way down, and another one every so many steps. */
const FLICKERS = 4
const GROPING = 40
const COMING_STEPS = 16
const OVER_HEAD = 14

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

/**
 * Once it is set, the light comes down pane by pane, as wide as what it will hit. It is
 * down just as the Rodomontade shuts its lid, and then it only gets brighter.
 */
const drawShaft = (g: Graphics, { box }: Bolt, left: number, time: number) => {
  const { left: from, right, top, bottom } = box
  const wide = right - from
  const count = Math.max(1, Math.round((bottom - top) / PANE))
  const high = (bottom - top) / count
  const down = clamp((SET_STEPS - left) / (SET_STEPS - LAST_STEPS), 0, 1)
  const swells = clamp(1 - left / LAST_STEPS, 0, 1)
  let lit = 0
  for (let i = 0; i < count; i += 1) {
    const since = down * (count + 1) - i
    if (since <= 0) break
    const fresh = Math.max(0, 1 - Math.abs(since - 1)) * (1 - swells)
    const own = i % 2 ? 0.05 : 0
    const flickers = 0.03 * Math.sin(time * 0.9 + i)
    const alpha = 0.16 + own + flickers + fresh * 0.3 + swells * 0.34
    const y = top + i * high
    lit = i + 1
    g.rect(from, y, wide, high).fill({
      color: SKY,
      alpha: alpha * Math.min(1, since),
    })
  }
  if (lit === 0) return
  const until = top + lit * high
  for (let i = 1; i <= lit; i += 1)
    g.moveTo(from, top + i * high).lineTo(right, top + i * high)
  g.stroke({ color: INK, width: 3.5, alpha: 0.5 })
  g.moveTo(from, top)
    .lineTo(from, until)
    .moveTo(right, top)
    .lineTo(right, until)
  g.stroke({ color: PALE, width: 2.5 + swells * 2.5, alpha: 0.75 })
}

const drawComing = (g: Graphics, bolt: Bolt, steps: number, time: number) => {
  const { left, right, top } = bolt.box
  const seed = Math.floor(time / FLICKERS)
  const coming = Math.min(1, steps / COMING_STEPS)
  const to = top + (bolt.to - OVER_HEAD - top) * coming
  if (!bolt.isSet) {
    // A first ray, which goes along with whoever is the highest.
    const middle = (left + right) / 2
    g.poly([middle - 7, top, middle + 7, top, right - 8, to, left + 8, to])
    g.fill({ color: SKY, alpha: 0.13 })
  } else drawShaft(g, bolt, WINDUP_STEPS - steps, time)
  if (to - top <= 20) return
  const bends = bendsOf(bolt, to, GROPING, seed)
  const wide = bolt.isSet ? 1.3 : 1
  for (const [color, width] of [
    [INK, 11],
    [SKY, 6.5],
    [PALE, 2.6],
  ] as const) {
    g.moveTo(bends[0].x, bends[0].y)
    for (const bend of bends.slice(1)) g.lineTo(bend.x, bend.y)
    g.stroke({ color, width: width * wide, join: "round" })
  }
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
