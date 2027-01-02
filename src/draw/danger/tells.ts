import type { Graphics } from "pixi.js"
import type { Box, Direction } from "@/src/sim/body"
import { clamp01, mix, smooth } from "../between"
import { EDGE, EMBER, RING } from "./hot"
import { scatter } from "../glass/noise"
import { INK } from "../look"

/*
 * How a thing tells by itself that it is about to do something: what hangs casts a shadow
 * that grows, what is loose drops crumbs, what gets hot steams, and what starts to move
 * raises dust. Each `part` is how much of its wind-up is over, from 0 to 1.
 */

const FLAT = 0.13
const LEAST = 0.5

/** What comes down casts its shadow, which grows, and is as hot at its rim as it is. */
export const drawShadow = (
  g: Graphics,
  { left, right, bottom }: Pick<Box, "left" | "right" | "bottom">,
  part: number,
) => {
  if (part <= 0) return
  const half = ((right - left) / 2) * mix(LEAST, 1, smooth(part))
  const high = Math.min(17, 5 + half * FLAT)
  const middle = (left + right) / 2
  for (const [color, out, alpha] of [
    [EMBER, 9, 0.25 + 0.75 * part],
    [EDGE, 5, 0.4 + 0.6 * part],
    [RING, 0, 0.55 + 0.4 * part],
  ] as const)
    g.ellipse(middle, bottom - 4, half + out, high + out * 0.7).fill({
      color,
      alpha,
    })
}

const CRUMBS_APART = 30
const FALLS_IN = 38

/** Crumbs that fall from what gets loose, more and more of them. */
export const drawCrumbs = (
  g: Graphics,
  { left, right, top, bottom }: Box,
  part: number,
  time: number,
  colors: readonly string[],
) => {
  const most = Math.min(16, Math.ceil((right - left) / CRUMBS_APART))
  const count = Math.ceil(most * Math.sqrt(part))
  for (let i = 0; i < count; i += 1) {
    const turn = time / FALLS_IN + scatter(i, 3)
    const down = turn % 1
    const x = mix(left, right, scatter(i, Math.floor(turn)))
    const y = top + Math.min(260, bottom - top) * down ** 2
    const size = 4 + 5 * scatter(i, 5)
    const spin = time * 0.13 + i
    g.poly(
      [0, 2.3, 4.2].flatMap((at) => [
        x + Math.cos(spin + at) * size,
        y + Math.sin(spin + at) * size,
      ]),
    )
      .fill({ color: colors[i % colors.length], alpha: 1 - down ** 4 })
      .stroke({ color: INK, width: 2, alpha: 1 - down ** 4, join: "round" })
  }
}

const PUFFS_APART = 110
const DUST = "#cdbfae"
const PUFF_LASTS = 30
/** A puff is three round ones: how far aside and up each is, and how large. */
const CLOUD = [
  [-0.9, 0, 0.6],
  [0, 0.35, 0.85],
  [0.9, 0, 0.55],
] as const

/** Dust that goes along the floor, in front of what is about to come that way. */
export const drawDust = (
  g: Graphics,
  { x, y, long }: Readonly<{ x: number; y: number; long: number }>,
  way: Direction,
  part: number,
  time: number,
) => {
  if (part <= 0) return
  const count = Math.min(12, 3 + Math.round(long / PUFFS_APART))
  const strong = Math.min(1, part * 2.5)
  const puffs = Array.from({ length: count }, (_, i) => {
    const age = (time / PUFF_LASTS + scatter(i, 2)) % 1
    // The cloud gets on with the wind-up, and each puff goes a little way with it.
    const far = long * Math.min(1, part * 1.4) * ((i + 0.6 * age) / count)
    const size = 17 * Math.sin(age * Math.PI) * strong
    return { x: x + way * far, y: y - 4 - 10 * age, size }
  })
  // All of its edge lies behind, so those that touch are one cloud.
  for (const [color, more] of [
    [INK, 3],
    [DUST, 0],
  ] as const)
    for (const puff of puffs) {
      if (puff.size < 3) continue
      for (const [aside, up, much] of CLOUD)
        g.circle(
          puff.x + aside * puff.size,
          puff.y - up * puff.size,
          puff.size * much + more,
        )
      g.fill({ color, alpha: 0.9 })
    }
}
const STEAM = "#fff4dc"
const WISPS_APART = 75
const WISP_LASTS = 50
const BITS = 10

/** Wisps of steam that get as high as what comes out there. */
export const drawSteam = (
  g: Graphics,
  { x, top, bottom }: Readonly<{ x: number; top: number; bottom: number }>,
  part: number,
  time: number,
) => {
  if (part <= 0) return
  const high = (bottom - top) * clamp01(part * 1.6)
  const count = Math.max(2, Math.round(high / WISPS_APART))
  const long = Math.min(120, high * 0.7)
  for (let i = 0; i < count; i += 1) {
    const age = (time / WISP_LASTS + i / count + scatter(x, 3)) % 1
    const from = bottom - (high - long) * age
    const wide = 5 + 9 * age
    const at = (bit: number, side: number) => {
      const up = bit / BITS
      const bend = Math.sin(up * 6 - time / 9 + i * 2) * 11 * (0.4 + up)
      return [
        x + bend + side * wide * Math.sin(Math.PI * up) * (1.3 - 0.6 * up),
        from - long * up,
      ]
    }
    const bits = Array.from({ length: BITS + 1 }, (_, bit) => bit)
    g.poly([
      ...bits.flatMap((bit) => at(bit, 1)),
      ...bits.toReversed().flatMap((bit) => at(bit, -1)),
    ]).fill({
      color: STEAM,
      alpha: 0.6 * Math.min(1, part * 3) * Math.sin(Math.PI * age),
    })
  }
}

const SCRAPS = 9

/** What is light flies out ahead of what soon comes there, as far as that will get. */
export const drawScraps = (
  g: Graphics,
  from: Readonly<{ x: number; y: number }>,
  far: number,
  time: number,
  color: string,
) => {
  for (let i = 0; i < SCRAPS; i += 1) {
    const age = (time / 34 + i / SCRAPS) % 1
    const [x, y] = [
      from.x + far * age,
      from.y + Math.sin(time / 7 + i * 2.4) * 15,
    ]
    const turn = time / 6 + i
    const alpha = 1 - age ** 3
    g.poly(
      [0, 1.9, 3.1, 5].flatMap((at) => [
        x + Math.cos(turn + at) * 16,
        y + Math.sin(turn + at) * 11,
      ]),
    )
      .fill({ color, alpha })
      .stroke({ color: INK, width: 2.5, alpha })
  }
}
