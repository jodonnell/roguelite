import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { crestOf, edgeOf, poolOf, RISES } from "@/src/sim/traps/blot"
import type { Trap } from "@/src/sim/traps/trap"
import { clamp01, mix, smooth } from "../between"
import { line, spot, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import { scatter } from "../glass/noise"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { drawRope, redHalo, type TrapLook, warningOf, WARM } from "./figure"
import { EMBER } from "../danger/hot"

const LEAD = "#0a0418"
const DEEP = "#100726"
const HOT = "#ffd0a0"
const PALE = "#b9b4ff"
/** The panes of the wave: those at its front are the lightest. */
const PANES = [
  ["#4350c8", "#3a45b4", "#5254cc"],
  ["#33349a", "#3d38a4", "#2b2d8a"],
  ["#262270", "#2e277c", "#201c62"],
  ["#1a1450", "#201a5c", "#170f46"],
] as const

/** The pot hangs over the line at which its page begins. */
const POT = { y: 7.1 * CELL, hang: 60 }

const pot: Glass = [
  {
    points: [-26, -52, 26, -52, 22, -30, -22, -30],
    colors: ["#d8a040"],
    light: 1.05,
    outer: 5,
    painted: { deep: "#7a3a4a", high: "#fff0a8", round: 8, hatch: 0.12 },
  },
  {
    points: [
      -20, -34, 20, -34, 40, -22, 58, 6, 54, 36, 30, 52, -30, 52, -54, 36, -58,
      6, -40, -22,
    ],
    colors: ["#3a56b0"],
    light: 1,
    outer: 6,
    painted: {
      deep: "#1c1258",
      high: "#a8d4ff",
      round: 26,
      hatch: 0.12,
      strokes: [
        spot(
          [-46, 8, -16, 2, 18, 6, 46, 2, 48, 32, 26, 45, -26, 45, -47, 32],
          "ink",
        ),
        line([28, -14, 42, 2, 45, 16], 6, { paint: "light" }),
        wash([-34, 38, 0, 45, 34, 38], 10, 0.5),
      ],
    },
  },
  {
    points: [-34, -60, 34, -60, 34, -50, -34, -50],
    colors: ["#e8b850"],
    isSharp: true,
    light: 1.1,
    outer: 4.4,
  },
]

/** They look to the right, and out of nothing but ink. */
const gaze = (look: Look): Glass =>
  ([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * 34,
        y: side * 3,
        size: side > 0 ? 21 : 25,
        color: look === "angry" ? "#ff5a24" : "#ffc23a",
        high: look === "angry" ? "#ffd080" : "#fff8c0",
        inward: side > 0 ? -1 : 1,
        dark: DEEP,
      },
      look,
    ),
  )
const gazes = {
  angry: gaze("angry"),
  wide: gaze("wide"),
  shut: gaze("shut"),
  tired: gaze("tired"),
}

/** It comes in lobes, each of about this height, which slide down its front. */
const LOBE = 146
const SLIDES = 0.55
/** A lobe is so far behind the place that the rules say at its ends, and before it in its middle. */
const HOLLOW = 15
const SAMPLES = 8
/** How far behind the front its panes are cut. */
const CUTS = [0, 66, 168, 310, 480]

const shardsOf = (seed: number) => scatter(seed, 17) - 0.5

type Stretch = readonly [left: number, right: number]

/** Where there is no ground over the lowest cells of the page. */
const pitsOf = ({ box }: Trap, ceiling: (x: number, y: number) => number) => {
  const pits: [number, number][] = []
  for (let x = box.left; x < box.right; x += CELL) {
    if (ceiling(x + CELL / 2, box.bottom - 1) >= box.bottom) continue
    const last = pits.at(-1)
    if (last?.[1] === x) last[1] = x + CELL
    else pits.push([x, x + CELL])
  }
  return pits as readonly Stretch[]
}

export const blot: TrapLook = {
  glasses: [pot, ...Object.values(gazes)],
  splinters: ["#4a4cc4", "#2a2a80", "#b9b4ff"],
  create(trap, ceiling) {
    const { box } = trap
    const bottom = box.bottom + 2 * CELL
    const pits = pitsOf(trap, ceiling)
    const surface = poolOf(trap)
    const below = new Graphics()
    const ropes = new Graphics()
    const wave = new Graphics()
    const stream = new Graphics()

    const pots = ([1, -1] as const).map((way) => {
      const x = way > 0 ? box.left : box.right
      const part = createPart(pot).view
      const halo = redHalo(pot)
      const view = new Container({ children: [halo, part] })
      view.position.set(x, POT.y)
      drawRope(ropes, x, ceiling(x + way, POT.y - POT.hang), POT.y - 50)
      return { way, view, halo, tip: 0 }
    })
    const eyes = Object.entries(gazes).map(([look, glass]) => ({
      look,
      view: createPart(glass).view,
    }))
    const face = new Container({ children: eyes.map(({ view }) => view) })
    let looksAt = POT.y
    let light = { x: 0, y: 0 }
    let glare = 0

    /** The ink in the pits, from where it is still wet. */
    const drawPools = (level: number, time: number, isHot: boolean) => {
      below.clear()
      if (surface === null || level <= 0) return
      for (const [left, right] of pits) {
        const y = mix(box.bottom, surface, level)
        const foot = mix(box.bottom, box.bottom + 24, level)
        const steps = Math.max(2, Math.round((right - left) / 46))
        const line = Array.from({ length: steps + 1 }, (_, i) => {
          const x = left + ((right - left) * i) / steps
          return [x, y + 5 * Math.sin(x / 37 + time / 16) * level] as const
        })
        below
          .poly([...line.flat(), right, foot, left, foot])
          .fill({ color: DEEP })
        line.slice(1).forEach(([x, at], i) => {
          const [from, was] = line[i]
          const [a, b] = [shardsOf(i + left) * 24, shardsOf(i + 1 + left) * 24]
          below
            .poly([
              from,
              was,
              x,
              at,
              x + (i + 1 === steps ? 0 : b),
              foot,
              from + (i === 0 ? 0 : a),
              foot,
            ])
            .fill({ color: PANES[1][(i + Math.round(left / CELL)) % 3] })
            .stroke({ color: LEAD, width: 4, join: "round" })
        })
        const edge = line.flat()
        below.poly(edge, false).stroke({ color: LEAD, width: 11 })
        below
          .poly(edge, false)
          .stroke({ color: isHot ? EMBER : PALE, width: 5 })
        if (isHot) below.poly(edge, false).stroke({ color: HOT, width: 1.6 })
      }
    }

    const drawWave = (
      now: Trap,
      at: number,
      time: number,
      { sunk, isHot }: Readonly<{ sunk: number; isHot: boolean }>,
    ) => {
      wave.clear()
      if (at <= 0) return
      const { way } = now
      const from = edgeOf(now, 0)
      const top = crestOf(now, at) - (at >= RISES ? 2 * CELL : 0)
      const crest = mix(top, bottom, sunk)
      const put = (far: number, y: number) => [
        edgeOf(now, Math.max(0, at - far)),
        Math.max(crest, Math.min(bottom, y)),
      ]
      const slid = time * SLIDES
      const first = Math.floor(-slid / LOBE) - 3
      const last = Math.ceil((bottom - slid) / LOBE)
      const startOf = (lobe: number) =>
        lobe * LOBE + slid + 88 * shardsOf(lobe * 3)
      /** The front of one lobe, from its top to its foot. */
      const frontOf = (lobe: number) => {
        const [a, b] = [startOf(lobe), startOf(lobe + 1)]
        const full = 14 + 15 * scatter(lobe, 4) + 3 * Math.sin(time / 13 + lobe)
        return Array.from({ length: SAMPLES + 1 }, (_, i) => {
          const part = i / SAMPLES
          const far = HOLLOW - full * Math.sin(Math.PI * part)
          return { far, y: mix(a, b, part) }
        })
      }
      const lobes = Array.from({ length: last - first }, (_, i) => first + i)
      const fronts = lobes
        .flatMap(frontOf)
        .filter(({ y }) => y >= crest && y <= bottom)
      const rim = fronts.flatMap(({ far, y }) => put(far, y))
      if (rim.length < 4) return
      wave
        .poly([
          from,
          crest,
          ...put(8, crest),
          ...rim,
          ...put(8, bottom),
          from,
          bottom,
        ])
        .fill({ color: DEEP })
      /** Where two lobes part, so far behind the front: they are combed back and up. */
      const seam = (lobe: number, far: number) =>
        startOf(lobe) -
        far * 0.42 +
        13 * Math.sin(time / 23 + lobe * 2 + far / 90)
      for (let column = CUTS.length - 2; column >= 0; column -= 1) {
        for (const lobe of lobes) {
          const farAt = (one: number, cut: number) =>
            CUTS[cut] + (cut > 0 ? shardsOf(one * 7 + cut) * 74 : HOLLOW)
          const near =
            column === 0
              ? frontOf(lobe).flatMap(({ far, y }) => put(far, y))
              : [
                  ...put(farAt(lobe, column), seam(lobe, farAt(lobe, column))),
                  ...put(
                    farAt(lobe + 1, column),
                    seam(lobe + 1, farAt(lobe + 1, column)),
                  ),
                ]
          const [up, down] = [
            farAt(lobe, column + 1),
            farAt(lobe + 1, column + 1),
          ]
          if (startOf(lobe + 1) < crest) continue
          const tint = Math.floor(scatter(lobe, column) * 3)
          wave
            .poly([
              ...near,
              ...put(down, seam(lobe + 1, down)),
              ...put(up, seam(lobe, up)),
            ])
            .fill({ color: PANES[column][tint] })
            .stroke({ color: LEAD, width: 6 - column * 0.8, join: "round" })
        }
      }
      // Each lobe is round, and has the light of the room on its shoulder.
      for (const lobe of lobes) {
        const shoulder = frontOf(lobe).slice(1, 5)
        if (shoulder[0].y < crest + 8 || shoulder[3].y > bottom) continue
        for (const [far, width, alpha] of [
          [24, 13, 0.22],
          [20, 4.5, 0.75],
        ]) {
          wave
            .poly(
              shoulder.flatMap((one) => put(one.far + far, one.y)),
              false,
            )
            .stroke({ color: PALE, width, alpha, cap: "round", join: "round" })
        }
      }
      // Words that it has taken up, and that go under in it.
      for (let i = 0; i < 9; i += 1) {
        const age = (time / 210 + i / 9) % 1
        const far = 90 + age * 420
        if (far > at - 70) continue
        const y = box.top + 60 + scatter(i, 9) * (bottom - 330) + age * 90
        if (y < crest + 40) continue
        const [x] = put(far, y)
        const lean = (scatter(i, 5) - 0.5) * 1.2 + age * way * 0.9
        const long = 34 + scatter(i, 7) * 26
        const script = Array.from({ length: 17 }, (_, n) => {
          const u = (n / 16 - 0.5) * 2 * long
          const v = (n % 4 < 2 ? -1 : 1) * (n === 2 || n === 11 ? 19 : 6)
          return [
            x + u * Math.cos(lean) - v * Math.sin(lean),
            y + u * Math.sin(lean) + v * Math.cos(lean),
          ]
        }).flat()
        wave.poly(script, false).stroke({
          color: PALE,
          width: 4.5,
          alpha: 0.7 * Math.min(1, age * 6) * (1 - age),
          cap: "round",
          join: "round",
        })
      }
      // Its top is round as well, while that can be seen.
      if (crest > 0) {
        const wide = Math.min(at + 4, 1600)
        const count = Math.max(1, Math.round(wide / 96))
        const swells = Array.from({ length: count * 6 + 1 }, (_, i) => {
          const part = i / (count * 6)
          const swell = Math.abs(Math.sin(part * count * Math.PI))
          return [
            edgeOf(now, at - 4 - wide * part),
            crest + 9 - 30 * swell - 3 * Math.sin(time / 11 + i),
          ]
        }).flat()
        wave
          .poly([...swells, ...put(wide, crest + 26), ...put(0, crest + 26)])
          .fill({ color: PANES[0][0] })
        wave
          .poly(swells, false)
          .stroke({ color: LEAD, width: isHot ? 14 : 8, join: "round" })
        if (isHot) {
          wave
            .poly(swells, false)
            .stroke({ color: EMBER, width: 7, join: "round" })
        }
      }
      if (!isHot) return
      wave.poly(rim, false).stroke({ color: LEAD, width: 14, join: "round" })
      wave.poly(rim, false).stroke({ color: EMBER, width: 7, join: "round" })
      wave.poly(rim, false).stroke({ color: HOT, width: 2, join: "round" })
    }

    /** What pours out of the pot, down to the line, and spreads there. */
    const drawStream = (now: Trap, warned: number, time: number) => {
      stream.clear()
      if (warned < 0.3) return
      const { way } = now
      const x = edgeOf(now, 0)
      const ground = floorAt(x + way * 30)
      const falls = clamp01((warned - 0.3) / 0.3)
      const { tip } = pots[way > 0 ? 0 : 1]
      const lip = {
        x: x + way * 58 * Math.sin(tip),
        y: POT.y - 58 * Math.cos(tip),
      }
      const foot = mix(lip.y, ground, falls * falls)
      const wide = 9 + 15 * warned
      const wag = 4 * Math.sin(time / 3)
      const body = [
        lip.x - wide * 0.7,
        lip.y,
        lip.x + wide * 0.7,
        lip.y,
        lip.x + wide + wag,
        foot,
        lip.x - wide + wag,
        foot,
      ]
      stream
        .poly(body)
        .fill({ color: PANES[0][0] })
        .stroke({ color: LEAD, width: 9, join: "round" })
      stream.poly(body).stroke({ color: EMBER, width: 4, join: "round" })
      const spread = clamp01((warned - 0.6) / 0.4)
      if (spread <= 0) return
      const swell = 90 * spread
      const puddle = [
        x,
        ground,
        x + way * 6,
        ground - swell * 0.5,
        x + way * (62 - 34 * spread),
        ground - swell - 6 * Math.sin(time / 4),
        x + way * (62 + 40 * spread),
        ground - swell * 0.6,
        x + way * (62 + 96 * spread),
        ground,
      ]
      stream
        .poly(puddle)
        .fill({ color: PANES[1][0] })
        .stroke({ color: LEAD, width: 10, join: "round" })
      stream.poly(puddle).stroke({ color: EMBER, width: 5, join: "round" })
    }
    /** The ground under a place, by where it is no longer free. */
    const floorAt = (x: number) => {
      let y = POT.y
      while (y < box.bottom && ceiling(x, y + 1) <= y) y += CELL / 4
      return y
    }

    return {
      view: new Container({
        children: [below, ropes, ...pots.map(({ view }) => view)],
      }),
      front: new Container({ children: [stream, wave, face] }),
      draw(now, at, time) {
        const { mood, moodSteps, isSpent, goal, count, way } = now
        const warned = warningOf(now)
        const isOut = mood === "strike"
        const dries = mood === "rest" ? moodSteps / 70 : 0
        const sunk = dries ** 2
        glare = isOut ? 1 : warned
        for (const one of pots) {
          const isIts = one.way === way && (warned > 0 || isOut)
          const wanted = isIts ? 1.75 * smooth(isOut ? 1 : warned * 2.4) : 0
          one.tip += (wanted - one.tip) * 0.3
          const sway = 0.05 * Math.sin(time / 34 + one.way)
          const shakes = warned > 0 && isIts ? 0.05 * Math.sin(time * 1.7) : 0
          one.view.rotation = one.way * one.tip + sway + shakes
          one.halo.alpha = isIts ? warned : 0
        }
        const level = isSpent ? (mood === "rest" ? 1 - smooth(dries) : 0) : 1
        drawPools(level, time, !isSpent)
        const isWave = isOut || mood === "rest"
        drawWave(now, isWave ? at : 0, time, { sunk, isHot: isOut })
        drawStream(now, warned, time)
        // Its eyes come after whoever it is after, and are never quite as high.
        const x = edgeOf(now, at)
        face.visible = isWave && at > 200 && sunk < 0.8
        const look = !isOut
          ? "tired"
          : goal > 0
            ? "shut"
            : count > 0
              ? "wide"
              : "angry"
        for (const one of eyes) one.view.visible = one.look === look
        const [, ground = POT.y] = now.order
        looksAt += (ground - 100 - looksAt) * 0.05
        face.scale.set(way * 1.25, 1.25)
        face.position.set(
          x - way * (118 + 8 * Math.sin(time / 23)),
          mix(looksAt, bottom, sunk) + 9 * Math.sin(time / 15),
        )
        light = { x: isOut ? x : edgeOf(now, 0), y: isOut ? looksAt : POT.y }
      },
      lights: () =>
        glare > 0
          ? [{ ...light, reach: 430, color: WARM, strength: 0.75 * glare }]
          : [],
    }
  },
}
