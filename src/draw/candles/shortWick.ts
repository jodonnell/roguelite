import { Container } from "pixi.js"
import { SHUT_FOR, WARNS_FOR } from "@/src/sim/candles/shortWick"
import type { Run } from "@/src/sim/state"
import { clamp01, mix, placeOf, smooth } from "../between"
import { alongLines, line, wash } from "../glass/brush"
import { eyes } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import { DANGER } from "../danger/hot"
import { withHalo } from "../shots/shotView"

/** So many teeth stand around the hero, and between some of them somebody looks on. */
const TEETH = 8
const LOOKS_ON = [0.45, 2.45, 5.45, 7.45]
/** How far their tips are from the middle of the hero: at first, at last, and shut. */
const FAR = 330
const NEAR = 118
const SHUT = 34
const SNAPS_IN = 4

/**
 * A claw of the night, bent as if the whole ring were turning. Its tip is at 0, 0, and it
 * comes from the right. At its root it is so wide that all of them close the ring.
 */
const tooth: Glass = [
  {
    points: [
      0, 0, 34, -22, 78, -50, 124, -74, 172, -88, 196, -30, 190, 34, 168, 84,
      128, 50, 86, 20, 42, 2,
    ],
    colors: ["#1d1656", "#251b68", "#171046"],
    light: 0.68,
    outer: 5.5,
    inner: 2.6,
    cut: alongLines([96, -90, 78, -20, 92, 60], [150, -110, 134, 0, 150, 100]),
    painted: {
      deep: "#0a0626",
      high: "#7f78e0",
      round: 26,
      hatch: 0.14,
      strokes: [
        line([22, -10, 70, -36, 118, -58, 164, -72], 7, { paint: "#9d92f2" }),
        wash([60, 0, 110, 20, 160, 50], 26, 0.5),
      ],
    },
  },
  {
    points: [0, 0, 22, -15, 45, -30, 50, -14, 46, 4, 22, 3],
    colors: ["#fff0c8"],
    light: 1.3,
    outer: 3.6,
    painted: { deep: "#b48ad0", high: "#fffbe0", round: 8 },
  },
]
const GAZE = {
  at: [
    [-15, 0],
    [15, 0],
  ],
  size: 9,
  isHarmless: true,
} as const
const looks = [eyes(GAZE, "tired"), eyes(GAZE, "wide")]

/** The dark around who has no light left: a mouth that comes in from all sides. */
export const createNightJaws = () => {
  preloadGlass([tooth, ...looks])
  const teeth = Array.from({ length: TEETH }, () => withHalo(tooth, DANGER))
  const gazes = LOOKS_ON.map((place) => {
    const [half, open] = looks.map((look) => createPart(look).view)
    const view = new Container({ children: [half, open] })
    return { place, view, half, open }
  })
  const view = new Container({
    children: [...teeth, ...gazes.map((one) => one.view)],
  })
  view.visible = false
  return {
    view,
    draw(run: Run, alpha: number) {
      const { candles, hero, freeze } = run
      const { bite } = candles.wick
      view.visible = bite !== null
      if (bite === null) return
      const age = bite + (freeze > 0 ? 0 : alpha)
      const at = placeOf(hero, alpha)
      view.position.set(at.x, at.y - hero.height / 2)
      const near = clamp01(age / (WARNS_FOR - SNAPS_IN))
      const snap = clamp01((age - WARNS_FOR + SNAPS_IN) / SNAPS_IN)
      const gone = clamp01((age - WARNS_FOR - SHUT_FOR / 2) / (SHUT_FOR / 2))
      const far = mix(mix(FAR, NEAR, smooth(near)), SHUT, snap) + gone * 170
      // It trembles right before it shuts.
      const tremble = near > 0.75 && snap === 0 ? Math.sin(age * 1.9) * 4 : 0
      view.alpha = Math.min(1, age / 10) * (1 - gone)
      teeth.forEach((one, i) => {
        const turn = (i / TEETH) * 2 * Math.PI - Math.PI / 2 + near * 0.22
        const reach = far + (i % 2 ? tremble : -tremble)
        one.position.set(Math.cos(turn) * reach, Math.sin(turn) * reach)
        one.rotation = turn
      })
      for (const { place, view: gaze, half, open } of gazes) {
        const turn = (place / TEETH) * 2 * Math.PI - Math.PI / 2 + near * 0.22
        const reach = far + 150
        gaze.position.set(Math.cos(turn) * reach, Math.sin(turn) * reach)
        gaze.alpha = clamp01((age - 14) / 10)
        half.visible = near < 0.5
        open.visible = near >= 0.5
      }
    },
  }
}
