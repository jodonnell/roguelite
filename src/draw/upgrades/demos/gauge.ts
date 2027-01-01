import { Container, Graphics } from "pixi.js"
import { statsOf } from "@/src/sim/heirs"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"
import { INK } from "@/src/draw/look"

/*
 * The health of whoever shows an upgrade that is about health: one sees the bar get longer,
 * fill up, or lose less than it did before.
 */

const ABOUT_HEALTH = ["health", "harm", "mending", "pie"]
const WIDTH = 250
const HEIGHT = 20
/** It is as long as before for so many steps, and then grows. */
export const GROWS_AT = 30
const GROWS_FOR = 14
/** For so long it is seen what was lost, and what was not. */
const TELLS_FOR = 80
const COLORS = { lit: "#f03044", ground: "#2a2452", lost: "#ffe9c9" }
const NEW = "#ffd45a"
/** What would have been lost without this step. */
const KEPT = "#8fe6da"

export const isAboutHealth = (name: UpgradeName): boolean => {
  const { shows }: Upgrade = upgrades[name]
  return shows !== undefined && ABOUT_HEALTH.includes(shows)
}

/** What the hero of a demo was before this step was bought. */
export const withoutStep = (run: Run, name: UpgradeName): Stats => {
  const { [name]: level = 1 } = run.levels
  return statsOf(run.heir, { ...run.levels, [name]: level - 1 })
}

export const createGauge = () => {
  const bar = new Graphics()
  const view = new Container({ children: [bar] })
  let last = 0
  /** The newest loss or gain: from where to where, and how much was kept of a hit. */
  let told = { from: 0, to: 0, kept: 0, age: TELLS_FOR }

  return {
    view,
    begin(run: Run) {
      last = run.hero.health
      told = { from: 0, to: 0, kept: 0, age: TELLS_FOR }
    },
    draw(run: Run, name: UpgradeName, at: number) {
      view.visible = isAboutHealth(name)
      if (!view.visible) return
      const before = withoutStep(run, name)
      const { stats, hero } = run
      // In its first step it is made what it was before.
      if (at <= 1) last = hero.health
      if (hero.health !== last) {
        const harm = (now: Stats) => now.harm * now.tender
        const lost = Math.max(0, last - hero.health)
        const kept = lost * (harm(before) / harm(stats) - 1)
        told = { from: last, to: hero.health, kept, age: 0 }
        last = hero.health
      }
      told.age += 1
      const pixels = WIDTH / stats.health
      const grown = Math.max(0, Math.min(1, (at - GROWS_AT) / GROWS_FOR))
      const most =
        before.health + (stats.health - before.health) * (1 - (1 - grown) ** 3)
      const long = most * pixels
      bar.clear()
      bar.rect(-5, -5, long + 10, HEIGHT + 10).fill(INK)
      bar.rect(-2, -2, long + 4, HEIGHT + 4).fill("#c89a3c")
      bar.rect(0, 0, long, HEIGHT).fill(COLORS.ground)
      const lit = Math.min(hero.health, most) * pixels
      bar.rect(0, 0, lit, HEIGHT).fill(COLORS.lit)
      if (most > before.health) {
        const from = before.health * pixels
        bar.rect(from, 0, Math.max(0, lit - from), HEIGHT).fill(NEW)
      }
      if (told.age < TELLS_FOR) {
        const { from, to, kept } = told
        if (to > from && from > 0) {
          bar.rect(from * pixels, 0, lit - from * pixels, HEIGHT).fill(NEW)
        } else if (to < from) {
          bar.rect(lit, 0, (from - to) * pixels, HEIGHT).fill(COLORS.lost)
          const safe = Math.min(to, kept) * pixels
          bar.rect(lit - safe, 0, safe, HEIGHT).fill(KEPT)
        }
      }
      for (let pane = 16; pane < most; pane += 16) {
        bar.rect(pane * pixels - 1, 0, 2, HEIGHT).fill(INK)
      }
    },
  }
}
