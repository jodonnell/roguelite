import { Container } from "pixi.js"
import {
  POT_HALF as W,
  POT_HIGH as H,
  PUFF_STEPS,
  SOOT,
  SWELL_STEPS,
} from "@/src/sim/furniture/chimneyPot"
import { bricks, fan, shards, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import { dimmed } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lightOf } from "./ready"

const CLAY = ["#d08a58", "#c07c4e", "#de9c68"]
const RIM = ["#e8b060", "#dca050", "#f2c274"]
const STONE = ["#6a6c98", "#5f628c", "#7678a4"]
const DARK = ["#2a1e48"]
/** Not black: a cloud that is lit from within. */
const SHADE = ["#8d7bb8", "#9a88c2"]
const SOOTY = ["#4a3c6c", "#584878", "#40345e"]
const SMOKE = ["#e8dcf0", "#cdbfe2", "#f6ecd8", "#b8a8d6"]

/** 0, 0 is the middle of its foot. */
const pot = cutGlass((cut) => {
  cut(box(-W, -30, W * 2, 30), {
    colors: STONE,
    light: 0.7,
    cut: bricks(44, 16, 2),
    lead: 5,
  })
  cut([-W + 12, -28, -W + 4, -H + 26, W - 4, -H + 26, W - 12, -28], {
    colors: CLAY,
    light: 0.84,
    cut: strips(Math.PI / 2, 27),
    lead: 6,
  })
  cut(box(-W, -H, W * 2, 28), {
    colors: RIM,
    light: 0.95,
    cut: strips(0, 29),
    lead: 6,
  })
  // The little door for the sweep, and its two hinges
  cut(box(-19, -74, 38, 40), { colors: DARK, light: 0.45, lead: 5 })
  for (const y of [-66, -46]) {
    cut(box(-25, y, 13, 7), { colors: RIM, light: 0.85, lead: 2 })
  }
})
/** What it coughs up, from 0, 0. */
const cloud = cutGlass((cut) => {
  const wide = SOOT.half
  const high = SOOT.high
  for (const [x, y, big] of [
    [0, 0.12, 0.45],
    [-0.35, 0.34, 0.5],
    [0.34, 0.4, 0.52],
    [-0.3, 0.62, 0.62],
    [0.36, 0.68, 0.6],
    [0, 0.82, 0.62],
  ]) {
    const [cx, cy, r] = [x * wide, -y * high, big * wide]
    cut(ellipse(cx, cy, r, r * 0.92, 22), {
      colors: SMOKE,
      light: 0.86,
      isSoft: true,
      cut: big > 0.5 ? fan(cx, cy, 7, [r * 0.5]) : shards(34, 3),
      lead: 5,
    })
    // Each is round: light from above lies on it, and its own shade under it.
    cut(ellipse(cx + r * 0.18, cy + r * 0.42, r * 0.62, r * 0.32, 16), {
      colors: SHADE,
      light: 0.7,
      isSoft: true,
      lead: 2,
    })
    cut(ellipse(cx - r * 0.26, cy - r * 0.34, r * 0.42, r * 0.28, 14), {
      colors: ["#fffaf0"],
      light: 1.05,
      isSoft: true,
      lead: 2,
    })
  }
})
/** What is stuck in the one that was struck. */
const plug = cutGlass((cut) => {
  for (const [x, r] of [
    [-W * 0.42, 22],
    [W * 0.44, 20],
    [0, 29],
  ]) {
    cut(ellipse(x, -r * 0.5, r, r * 0.86, 18), {
      colors: SOOTY,
      light: 0.6,
      cut: fan(x, -r * 0.5, 6),
      lead: 5,
    })
  }
})

export const chimneyPot: FurnitureLook = dimmed({
  glasses: [pot, cloud, plug],
  create(piece) {
    const { homeX, homeY } = piece
    const clay = createPart(pot).view
    const smoke = createPart(cloud).view
    const stuck = createPart(plug).view
    clay.position.set(homeX, homeY)
    smoke.position.set(homeX, homeY - H + 14)
    return {
      view: new Container({ children: [smoke, stuck, clay] }),
      trembling: [clay],
      draw(_, alpha) {
        const { state } = piece
        const steps = piece.steps + alpha
        const swells = state === "swells" ? steps / SWELL_STEPS : 0
        const puffs = state === "puffs" ? Math.min(1, steps / PUFF_STEPS) : 0
        // What is on its way to it is felt first.
        const nears =
          state === "waits" ? Math.max(0, 1 - (piece.spin - steps) / 40) : 0
        const gulp =
          state === "chokes"
            ? Math.exp(-steps * 0.05) * Math.sin(steps * 0.6)
            : 0
        // It holds its breath, and grows wide with it.
        clay.scale.set(
          1 + swells * 0.16 + gulp * 0.05,
          1 - swells * 0.07 - gulp * 0.06,
        )
        clay.rotation = Math.sin(steps * 1.9) * (swells * 0.05 + nears * 0.03)
        // The plug pops up, sits there, and goes down as soon as all have coughed.
        const isStuck = state === "chokes"
        const up =
          Math.min(1, steps / 5) * Math.min(1, (piece.spin - steps) / 12)
        stuck.visible = isStuck && up > 0
        stuck.position.set(homeX, homeY - H + 10 + gulp * 6)
        stuck.scale.set(1, Math.max(0.05, up))
        smoke.visible = puffs > 0 || swells > 0.35
        const rises = puffs > 0 ? Math.min(1, steps / 8) : swells * 0.16
        smoke.scale.set(0.35 + rises * 0.65, Math.max(0.05, rises))
        smoke.alpha = puffs > 0 ? Math.min(1, (1 - puffs) * 2.4) : 1
      },
      lights: () =>
        piece.state === "chokes" ? [] : lightOf(piece, homeX, homeY - H, false),
    }
  },
})
