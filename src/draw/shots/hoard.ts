import { Container, Graphics } from "pixi.js"
import type { ShotLook } from "@/src/sim/shots"
import { line, round, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { KEEPSAKE_MIDDLE, KEEPSAKES } from "../hunter/keepsakes"
import { SCALE, type ShotView, shotGlass } from "./shotView"

/*
 * What the hunter throws of the family's own: coins that fall, and the things of heirs.
 */

const coin = (r: number, mark: Glass[number]): Glass => [
  {
    points: round(0, 0, r, r),
    colors: ["#f0a028", "#ffc43a", "#ffd45e"],
    light: 1.45,
    outer: 7,
    inner: 3.4,
    // A rim of four panes around its middle, so that one sees it roll.
    cut: (x, y) =>
      Math.hypot(x, y) < r * 0.62 ? 2 : Number(x > 0) ^ Number(y > 0),
    painted: {
      deep: "#9a3e1c",
      high: "#fffbd0",
      round: 9,
      strokes: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const turn = (i / 8) * Math.PI * 2 + 0.2
        const [x, y] = [Math.cos(turn), Math.sin(turn)]
        return line([x * r * 0.74, y * r * 0.74, x * r * 0.9, y * r * 0.9], 2.6)
      }),
    },
  },
  mark,
]

/** As large as a plate, with a flower on it. */
const florin = coin(27, {
  points: [
    0, -13, 5, -5, 13, -4, 7, 3, 8, 12, 0, 7, -8, 12, -7, 3, -13, -4, -5, -5,
  ],
  colors: ["#2a9aa8"],
  light: 1.35,
  outer: 2.8,
  painted: {
    deep: "#12507a",
    high: "#b0fff0",
    strokes: [spot(round(0, 0, 3, 3), "#fff0a0")],
  },
})

export const hoardShotGlass = [florin, ...Object.values(KEEPSAKES)]

/** It shivers for so long before it falls. */
const SHIVERS = 13
const WAY_DOWN = 1400

export const hoardShots = {
  florin(glow) {
    const piece = shotGlass(florin, glow)
    const way = new Graphics()
      .rect(-18, 0, 36, WAY_DOWN)
      .fill({ color: glow, alpha: 0.12 })
      .rect(-1.5, 0, 3, WAY_DOWN)
      .fill({ color: glow, alpha: 0.5 })
    const view = new Container({ children: [way, piece] })
    return {
      view,
      draw({ waits = 0, y, height, endsAt }, age) {
        const left = waits - age
        way.visible = left > 0
        way.alpha = Math.min(1, age / 8)
        way.scale.y = endsAt ? (endsAt - y + height / 2) / WAY_DOWN : 1
        piece.rotation =
          left < SHIVERS && left > 0 ? Math.sin(age * 1.9) * 0.2 : 0
        // It turns over and over as it comes.
        const turned = left > 0 ? 1 : Math.abs(Math.cos(left * 0.3))
        const grown = SCALE * Math.min(1, age / 8)
        piece.scale.set(grown * Math.max(0.3, turned), grown)
      },
    }
  },
  heirloom(glow) {
    const view = new Container()
    return {
      view,
      draw(shot, age) {
        // Whose it is, one knows by the shot.
        if (view.children.length === 0) {
          const glass = KEEPSAKES[shot.of ?? "bellguard"]
          const thing = shotGlass(glass, glow)
          thing.pivot.set(0, KEEPSAKE_MIDDLE)
          view.addChild(thing)
        }
        view.rotation = age * 0.34 * (shot.isFriendly ? -1.6 : 1)
        view.scale.set(SCALE)
      },
    }
  },
} satisfies Partial<Record<ShotLook, (glow: string) => ShotView>>
