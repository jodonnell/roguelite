import { Container } from "pixi.js"
import { mix } from "@/src/draw/between"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { INK } from "@/src/draw/look"
import {
  KNIFE_ASIDE,
  KNIFE_FALLS,
  KNIFE_STANDS,
  knifeOf,
  knifeReady,
} from "@/src/sim/tricks/bought/butterKnife"
import { drawToken } from "./token"
import type { TrickView } from "./look"

const STEEL = ["#f6fbff", "#dcecfa", "#bcd6ee"]
const WOOD = ["#c07a4a", "#d8925a", "#a8643a"]

/** It stands on its edge at 0, 0, as wide as it cuts. */
const knife: Glass = [
  {
    points: [
      -44, -376, -58, -470, -52, -590, -30, -636, 0, -648, 30, -636, 52, -590,
      58, -470, 44, -376,
    ],
    colors: WOOD,
    light: 1,
    outer: 6,
    cut: (_, y) => Math.floor((y + 700) / 90),
  },
  {
    points: [-54, -398, 54, -398, 58, -362, -58, -362],
    colors: ["#ffd45a", "#ffe48c"],
    light: 1.2,
    outer: 6,
    cut: (x) => (x < 0 ? 0 : 1),
  },
  {
    points: [
      -52, -364, 52, -364, 78, -300, 104, -180, 118, -90, 114, -44, 88, -14, 48,
      -3, 0, 0, -48, -3, -88, -14, -114, -44, -118, -90, -104, -180, -78, -300,
    ],
    colors: STEEL,
    light: 1.15,
    outer: 6,
    inner: 3,
    cut: (x, y) =>
      Math.floor((y + x * 0.5 + 900) / 120) * 2 + (x + y * 0.12 < 0 ? 0 : 1),
  },
]
const FROM = 1500

export const createButterKnife = (): TrickView => {
  const { view: glass } = createPart(knife)
  const before = new Container({ children: [glass] })
  return {
    before,
    draw({ run, alpha, now, over, spots, x, y }, level) {
      const falling = knifeOf(run).knife
      before.visible = falling !== null
      if (!falling) {
        drawToken(over, "knife", knifeReady(run, level), { x, y, now, spots })
        return
      }
      const age = falling.age + alpha
      const at = { x: mix(falling.wasX, falling.x, alpha), y: falling.y }
      if (age < KNIFE_FALLS) {
        // Its shadow says where, as wide as it will be.
        const near = age / KNIFE_FALLS
        const wide = KNIFE_ASIDE * (0.35 + 0.65 * near)
        over
          .ellipse(at.x, at.y - 3, wide, 6 + 8 * near)
          .fill({ color: INK, alpha: 0.35 + 0.4 * near })
          .stroke({ color: "#ffe48c", width: 4 })
        glass.position.set(at.x, at.y - FROM * (1 - near ** 2))
        glass.scale.set(1, 1.06)
        glass.rotation = 0
        glass.alpha = 1
        return
      }
      // It trembles as it stands there, and then goes, or scrapes along.
      const since = age - KNIFE_FALLS
      const shaken = Math.exp(-since / 5)
      // What it stands before is seen through it.
      const clear = 1 - 0.45 * Math.min(1, Math.max(0, since - 7) / 6)
      glass.position.set(at.x, at.y + 6)
      glass.scale.set(1 + 0.1 * shaken, 1 - 0.12 * shaken)
      glass.rotation = Math.sin(since * 1.9) * 0.05 * shaken
      const goes = since - KNIFE_STANDS
      if (level > 2) {
        glass.rotation +=
          falling.way * 0.22 * Math.min(1, Math.max(0, goes) / 6)
        glass.alpha = clear * Math.min(1, Math.max(0, (34 - goes) / 8))
      } else glass.alpha = clear * Math.min(1, Math.max(0, -goes / 8))
    },
  }
}
