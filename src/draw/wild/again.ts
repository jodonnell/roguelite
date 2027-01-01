import { ColorMatrixFilter, Container, Graphics } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { ROUND, shadowOf } from "@/src/sim/wild/again"
import { clamp01, placeOf } from "../between"
import { glassOf } from "../hero"
import { createFigure } from "../heroes/figure"
import { type HeroFigure, INK } from "../look"

/** It keeps light and dark and loses its colors, or it looks like a second blue hero. */
const VIOLET = [
  [0.3, 0.55, 0.15, 0, -0.04],
  [0.2, 0.37, 0.1, 0, -0.06],
  [0.42, 0.77, 0.21, 0, 0.1],
  [0, 0, 0, 1, 0],
] as const
const SEEN = 0.88
/** Who stands in its own shadow has to see itself, and not that. */
const FAINT = 0.3
const APART = 120
const BEATS = 4
const BEAT_APART = 27

/** The shadow that does it all again, and the four seconds under the feet of the hero. */
export const createAgainView = () => {
  const glow = new Graphics()
  for (const [reach, alpha] of [
    [1, 0.1],
    [0.75, 0.13],
    [0.5, 0.16],
  ]) {
    glow.ellipse(0, -62, 82 * reach, 104 * reach)
    glow.fill({ color: "#a896ff", alpha })
  }
  const violet = new ColorMatrixFilter()
  violet.matrix = VIOLET.flat() as unknown as typeof violet.matrix
  const shade = new Container({ filters: [violet] })
  const beats = new Graphics()
  const view = new Container({ children: [glow, shade, beats] })
  let figure: HeroFigure | null = null
  let isOf: readonly unknown[] = []
  let shown = 0

  const figureOf = (run: Run) => {
    const now = [run.ringer, run.weapon, run.gear.worn]
    if (figure && now.every((one, i) => one === isOf[i])) return figure
    figure?.view.destroy({ children: true })
    figure = createFigure(glassOf(run))
    isOf = now
    shade.addChild(figure.view)
    return figure
  }
  const asShadow = (run: Run): Run | null => {
    const hero = shadowOf(run)
    return hero && { ...run, hero, events: [], ending: null }
  }

  const drawBeats = (run: Run, alpha: number) => {
    const { again } = run.wild ?? {}
    beats.clear()
    if (!again) return
    const isLearning = again.mood === "learns"
    const done = isLearning ? again.frames.length : again.at
    if (again.mood === "waits" || done < 0) return
    const { x, y } = placeOf(run.hero, alpha)
    for (let i = 0; i < BEATS; i += 1) {
      const at = x + (i - (BEATS - 1) / 2) * BEAT_APART
      const full = clamp01((done / ROUND) * BEATS - i)
      const size = 9 + (full > 0 && full < 1 ? 4 * (1 - full) : 0)
      const top = y + 20
      beats.poly([
        at,
        top - size,
        at + size,
        top,
        at,
        top + size,
        at - size,
        top,
      ])
      beats.fill(full > 0 ? (isLearning ? "#fff0b0" : "#b9a8ff") : "#3a3560")
      beats.stroke({ color: INK, width: 4, join: "round" })
    }
  }

  return {
    view,
    step(run: Run) {
      const shadow = asShadow(run)
      if (shadow) figureOf(run).step(shadow)
      shown = clamp01(shown + (shadow ? 0.12 : -0.08))
    },
    draw(run: Run, alpha: number) {
      view.visible = run.wild?.name === "again"
      if (!view.visible) return
      drawBeats(run, alpha)
      const shadow = asShadow(run)
      if (shadow && figure) {
        figure.rim(1)
        figure.draw(shadow, alpha)
        const { x, y } = placeOf(shadow.hero, alpha)
        glow.position.set(x, y)
        const far = Math.hypot(x - run.hero.x, y - run.hero.y) / APART
        shade.alpha = shown * (FAINT + (SEEN - FAINT) * clamp01(far))
      } else shade.alpha = shown * SEEN
      shade.visible = shown > 0
      glow.visible = shade.visible
      glow.alpha = shade.alpha
    },
  }
}
