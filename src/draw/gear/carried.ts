import { Container, Graphics, type PointData } from "pixi.js"
import type { Print } from "@/src/sim/gear/arms"
import { wayHomeIn } from "@/src/sim/homeward"
import type { Run } from "@/src/sim/state"
import { clamp01, placeOf } from "../between"
import { pane } from "../finds/look"
import { strips } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import { box } from "../glass/shapes"
import type { Spot } from "../look"
import { createSpring } from "../spring"
import { BLUES, TIER_COLORS } from "./colors"
import { METALS } from "./index"

/*
 * The blueprints on the back of the hero, rolled up: whoever carries one sees it all the
 * time. It trembles once a few more hits would lose it, glows where there is a way home,
 * and flies off and goes dark if the hero falls.
 */

const LONG = 92
const HALF = 13
/** More than that are too many for a back. */
const MOST = 3
const SPREAD = 0.46
/** How it leans, behind the hero that faces right. */
const LEANS = -0.62
/** Under this part of its health, a hero may soon lose all that it carries. */
export const IN_DANGER = 0.35
const COMES = 16
/** Once it is lost: for how long it flies, and how it falls. */
const FLIES = 70
const GRAVITY = 0.34

const SHEET = ["#2456bc", "#2f6fe0", "#3f84f0", "#1f4fb4"]

/** One that is rolled up, with a cap of its metal at each end. Its middle is at 0, 0. */
const rollOf = (tier: number): Glass => [
  pane(box(-HALF, -LONG / 2, HALF * 2, LONG), SHEET, {
    isSharp: true,
    light: 1.2,
    outer: 6,
    inner: 2,
    cut: strips(0, 8),
  }),
  ...[-LONG / 2, LONG / 2 - 11].map((y) =>
    pane(box(-HALF - 4, y, HALF * 2 + 8, 11), METALS[tier], {
      isSharp: true,
      light: 1.35,
      outer: 5,
    }),
  ),
  pane(box(-HALF - 1, -6, HALF * 2 + 2, 9), "#c8e4ff", {
    isSharp: true,
    light: 1.3,
    outer: 3.5,
  }),
]
const ROLLS = TIER_COLORS.map((_, tier) => rollOf(tier))

type Roll = { view: Container; halo: ReturnType<typeof createHalo> }

export const createCarriedView = () => {
  preloadGlass(ROLLS)
  const behind = new Container()
  const glints = new Graphics()
  const sways = createSpring(0, { stiffness: 0.12, damping: 0.84 })
  let shown: readonly Print[] = []
  let seen: Run["ringer"] | null = null
  let rolls: Roll[] = []
  let age = COMES
  /** For how long it has been lost, and where that was. */
  let lost = 0
  let from: PointData = { x: 0, y: 0 }

  const show = (run: Run) => {
    const { ringer, gear } = run
    if (shown === gear.prints && seen === ringer) return
    for (const one of rolls) one.view.destroy({ children: true })
    const isMore = seen === ringer && gear.prints.length > shown.length
    if (isMore) age = 0
    rolls = gear.prints.slice(-MOST).map(({ tier }) => {
      const halo = createHalo(ROLLS[tier], 30)
      halo.tint = BLUES[0]
      const roll = new Container({
        children: [halo, createPart(ROLLS[tier]).view],
      })
      return { view: roll, halo }
    })
    if (rolls.length > 0) behind.addChild(...rolls.map((one) => one.view))
    shown = gear.prints
    seen = ringer
    lost = 0
  }

  return {
    behind,
    /** What goes up from them, before the hero. */
    glints,
    step(run: Run) {
      show(run)
      age = Math.min(COMES, age + 1)
      const { hero } = run
      // It is left behind a little by whoever runs, and jumps with whoever lands.
      sways.step(
        Math.max(-0.5, Math.min(0.5, -hero.vx * 0.022)) +
          Math.max(-0.3, Math.min(0.3, hero.vy * 0.014)) * hero.facing,
      )
      if (run.ending === "fallen") lost += 1
      else lost = 0
    },
    draw(run: Run, alpha: number, back: Spot) {
      glints.clear()
      if (rolls.length === 0) return
      const { hero, stats, step } = run
      const now = step + alpha
      const isNear = !!wayHomeIn(run)
      const danger = clamp01(
        (IN_DANGER - hero.health / stats.health) / IN_DANGER + 0.35,
      )
      const isInDanger = hero.health / stats.health < IN_DANGER
      if (lost === 0) from = placeOf(hero, alpha)
      const comes = clamp01(age / COMES)
      const swell = 1 + 0.5 * Math.sin(comes * Math.PI)
      rolls.forEach(({ view: roll, halo }, i) => {
        // Each more of them sticks out further back, so that one can count them.
        const lean = (LEANS - i * SPREAD) * hero.facing
        if (lost > 0) {
          // Each goes its own way, and its light goes out.
          const time = Math.min(FLIES, lost + alpha)
          const way = -hero.facing * (2.4 + i * 1.3)
          roll.position.set(
            from.x + way * time,
            Math.min(from.y - 8, from.y - 70 - 9 * time + GRAVITY * time ** 2),
          )
          const isDown = roll.y >= from.y - 8
          roll.rotation = isDown ? Math.PI / 2 : lean - way * time * 0.05
          const dark = clamp01(time / 40)
          roll.tint = dark > 0.6 ? "#8088a8" : "#ffffff"
          halo.alpha = 0.8 * (1 - dark)
          roll.scale.set(1)
          return
        }
        const shakes = isInDanger ? Math.sin(now * 1.1 + i) * 0.09 * danger : 0
        roll.position.set(back.x - hero.facing * (10 + i * 5), back.y - 12)
        roll.rotation = lean + sways.now() + shakes
        roll.scale.set(swell)
        const beat = 0.5 + 0.5 * Math.sin(now * (isNear ? 0.16 : 0.05) + i)
        halo.alpha = isNear ? 0.55 + 0.45 * beat : 0.22 + 0.12 * beat
        roll.tint = "#ffffff"
      })
      if (!isNear || lost > 0) return
      // Here it could come home: its light goes up.
      for (let i = 0; i < 5; i += 1) {
        const up = (now * 0.011 + i * 0.21) % 1
        const size = 5 * Math.sin(up * Math.PI)
        const x =
          back.x - hero.facing * 12 + Math.sin(i * 2.1 + now * 0.03) * 26
        const y = back.y - 30 - up * 110
        glints
          .poly([x, y - size, x + size, y, x, y + size, x - size, y])
          .fill({ color: BLUES[1], alpha: 0.9 })
      }
    },
  }
}
