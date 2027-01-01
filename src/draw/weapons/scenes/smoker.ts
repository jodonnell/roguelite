import { Container } from "pixi.js"
import {
  CLOUD,
  CLOUD_STEPS,
  type Cloud,
  type SmokerCraft,
} from "@/src/sim/weapons/ways/smoker"
import { line, wash } from "../../glass/brush"
import type { Glass } from "../../glass/paintPart"
import { createPart } from "../../glass/part"
import type { Scene, WeaponLook } from "../weapon"

export const SMOKE = ["#f0e2ff", "#c8b0ec", "#ffe0b0"]

/** One curl of smoke, as a wood-carver would make it. */
const curl = (color: string, high: string): Glass => [
  {
    points: [
      -56, 6, -50, -20, -30, -26, -20, -44, 6, -46, 20, -32, 42, -32, 56, -10,
      48, 14, 30, 22, 12, 36, -14, 32, -30, 24, -50, 24,
    ],
    colors: [color],
    light: 1.15,
    outer: 4.5,
    painted: {
      deep: "#6a50a8",
      high,
      round: 22,
      depth: 0.4,
      strokes: [
        line([-34, 8, -20, -14, 6, -20, 22, -4, 10, 12, -6, 6, -2, -4], 4.4, {
          strength: 0.55,
        }),
        line([30, -18, 42, -8, 34, 6], 3, { strength: 0.45 }),
        wash([-38, -14, -14, -34, 12, -36], 8, 0.5, "light"),
      ],
    },
  },
]
const curls = [
  curl("#9c7ce4", "#f0dcff"),
  curl("#c8a4f4", "#ffffff"),
  curl("#f0b890", "#fff0d0"),
]

/** Where each is in the cloud, as a part of it, and how large. */
const PLACES = [
  { x: -0.66, y: 0.28, size: 0.95 },
  { x: 0.66, y: 0.3, size: 1 },
  { x: -0.34, y: -0.4, size: 1.1 },
  { x: 0.4, y: -0.42, size: 1.05 },
  { x: 0, y: 0.42, size: 1.15 },
  { x: 0.02, y: -0.02, size: 1.25 },
]
const COMES_STEPS = 12
const GOES_STEPS = 34
const SEEN = 0.42

const cloudOf = (craft: unknown) => {
  const smoker = craft as SmokerCraft | null
  return smoker?.of === "smoker" ? smoker.cloud : null
}

const create = (): Scene => {
  const behind = new Container()
  const puffs = PLACES.map((place, i) => {
    const { view } = createPart(curls[i % curls.length])
    behind.addChild(view)
    return { ...place, view }
  })
  /** The last that there was, which is still seen to go. */
  let last: Cloud | null = null
  let gone = 0
  return {
    behind,
    before: new Container(),
    step(run) {
      const cloud = cloudOf(run.hero.craft)
      if (run.events.some(({ type }) => type === "room")) last = null
      if (run.freeze > 0) return
      gone = cloud ? 0 : gone + 1
      last = cloud ? { ...cloud } : last
      if (gone > GOES_STEPS) last = null
    },
    draw(run, alpha) {
      behind.visible = last !== null
      if (!last) return
      const part = run.freeze > 0 ? 1 : alpha
      const time = run.step + part
      const come = Math.min(1, (last.steps + part) / COMES_STEPS)
      // It is thinner the less is left of it.
      const left = 1 - last.steps / CLOUD_STEPS
      const go = Math.min(1, gone / GOES_STEPS)
      behind.alpha = SEEN * Math.min(1, 0.35 + left * 2) * (1 - go)
      const wide = 0.35 + 0.65 * (1 - (1 - come) ** 3) + go * 0.35
      for (const [i, { x, y, size, view }] of puffs.entries()) {
        const sway = Math.sin(time * 0.045 + i * 2.1)
        view.position.set(
          last.x + (x * CLOUD.across + sway * 7) * wide,
          last.y + y * CLOUD.down * wide + Math.cos(time * 0.06 + i) * 5,
        )
        view.rotation = sway * 0.09 + (i % 2 ? 0.14 : -0.1)
        view.scale.set((i % 2 ? -1 : 1) * size * wide, size * wide)
      }
    },
  }
}

export const smokerScene: WeaponLook["scene"] = { pictures: curls, create }
