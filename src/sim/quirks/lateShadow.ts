import { type Box, boxOf, type Direction, overlaps } from "@/src/sim/body"
import { blowStats } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { powerOf } from "@/src/sim/strike"
import { isCutting } from "@/src/sim/tricks"
import { hurtLightly } from "./hurtLightly"
import type { Quirk } from "./quirk"

/** The shadow does everything so many steps after its ringer. */
export const SHADOW_LATE = 42
const SHARE = 0.45
const OVER = 50
/** On a slope it also gets what is a little under the feet. */
const UNDER = 30

/** Blows that the shadow has seen, and will copy. */
export type ShadowBlow = Readonly<{
  at: number
  box: Box
  direction: Direction
  damage: number
}>

const seenBlow = (run: Run): ShadowBlow => {
  const { hero, step } = run
  const stats = blowStats(hero, run.stats)
  const front = hero.x + hero.facing * stats.reach
  return {
    at: step + SHADOW_LATE,
    direction: hero.facing,
    damage: powerOf(run) * stats.cuts * SHARE,
    box: {
      left: Math.min(hero.x, front),
      right: Math.max(hero.x, front),
      top: hero.y - hero.height - OVER,
      bottom: hero.y + (hero.tilt ? UNDER : 0),
    },
  }
}

export const lateShadow: Quirk = {
  name: "Late Shadow",
  blurb:
    "Your shadow repeats every attack, half as hard. It is late for all else. 15% less health.",
  change(stats) {
    stats.health = Math.round(stats.health * 0.85)
  },
  step(run) {
    const { odd, hero, step } = run
    const blows = (odd.shadowBlows ??= [])
    if (isCutting(run)) {
      blows.push(seenBlow(run))
    }
    if (blows.length === 0 || blows[0].at > step) return
    const [{ box, direction, damage }] = blows.splice(0, 1)
    run.events.push({ type: "echo", x: hero.x, y: hero.y })
    for (const foe of run.rooms[run.at].foes) {
      if (overlaps(box, boxOf(foe))) hurtLightly(run, foe, damage, direction)
    }
  },
  react({ odd, events }) {
    // It comes in by the same door, but what it had seen is left behind.
    if (events.some(({ type }) => type === "room")) odd.shadowBlows = []
  },
}
