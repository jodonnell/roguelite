import type { Blow } from "@/src/sim/heroes/knacks/knack"
import { mightOf } from "@/src/sim/finds/harm"
import { launch } from "@/src/sim/shots"
import { show } from "@/src/sim/tricks/around"
import { at, isByKnack, memoryOf, type Trick } from "./trick"

const MOST = [3, 4, 4]
const LASTS = [240, 330, 330]
const EACH = 0.1
const BALL = { size: 34, speed: 16, lasts: 70, part: 1.2 }

/** The ways to hit that count, each for one ball. */
export type Way = "swing" | "plunge" | "knack" | "shot"

export const ballsOf = memoryOf("juggler", () => ({
  /** The balls in the air, by the way of hitting that threw them up. */
  up: [] as Way[],
  /** Until when they stay there. */
  until: 0,
}))

const wayOf = (blow: Readonly<Blow>): Way => {
  if (isByKnack(blow)) return "knack"
  if (blow.kind === "plunge" || blow.kind === "slam") return "plunge"
  return blow.kind === "shot" ? "shot" : "swing"
}

export const juggler: Trick = {
  step(run) {
    const balls = ballsOf(run)
    if (balls.up.length === 0 || run.step < balls.until) return
    balls.up = []
    show(run, "juggler", "drops", run.hero)
  },
  blow: (run) => 1 + EACH * ballsOf(run).up.length,
  hit(run, blow, level) {
    const balls = ballsOf(run)
    const way = wayOf(blow)
    if (balls.up.includes(way)) return
    balls.up = [...balls.up, way].slice(-at(level, MOST))
    balls.until = run.step + at(level, LASTS)
    show(run, "juggler", "up", run.hero, balls.up.length)
    if (level < 3 || balls.up.length < at(level, MOST)) return
    const { hero } = run
    show(run, "juggler", "all", hero)
    balls.up.forEach((_, i) => {
      launch(run, {
        look: "star",
        isFriendly: true,
        isLight: true,
        seeks: true,
        size: BALL.size,
        damage: mightOf(run) * BALL.part,
        gravity: 0,
        x: hero.x + (i - 1.5) * 30,
        y: hero.y - hero.height - 30,
        vx: hero.facing * BALL.speed,
        vy: (i - 1.5) * 3,
        lasts: BALL.lasts,
      })
    })
    balls.up = []
  },
}
