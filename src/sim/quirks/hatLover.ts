import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { FoeName } from "@/src/sim/foes"
import type { Hero } from "@/src/sim/hero"
import { scatterGold } from "@/src/sim/loot"
import type { ShotLook } from "@/src/sim/shots"
import { isDart } from "@/src/sim/spells/paperDart"
import type { Run } from "@/src/sim/state"
import { kindOf, natureOf } from "@/src/sim/stepFoes"
import { burstSoon } from "./burstSoon"
import { placeOfFall } from "./fallen"
import type { Quirk } from "./quirk"

/** The hat of a foe of this kind, or the crown of a champion. */
export type Hat = FoeName | "crown"

/** Hats of foes that it has felled, one on top of the other. */
export type Hats = {
  /** Whose they were, the lowest first. */
  worn: Hat[]
  /** Steps until the next can be knocked off. */
  rest: number
}

const MOST_HATS = 8
/** Each makes a foe worth so much more. */
const GOLD_EACH = 0.09
/** A crown is worth as much as so many hats. */
const CROWN_WORTH = 3
const HAT_WIDTH = 46
export const HAT_HEIGHT = 21
/** Where the head ends, over what can be hurt. */
const HEAD_OVER = 32
const REST_STEPS = 30
const HEAVY: readonly ShotLook[] = ["ball", "gust", "wave", "puddle"]

/** Where the tower can be hit. It hurts nobody, but a hat is a hat. */
const boxOfHats = ({ x, y, height }: Hero, count: number): Box => {
  const bottom = y - height - HEAD_OVER
  return {
    left: x - HAT_WIDTH / 2,
    right: x + HAT_WIDTH / 2,
    top: bottom - count * HAT_HEIGHT,
    bottom,
  }
}

const lose = ({ hero, events }: Run, hats: Hats, count: number) => {
  const lost = hats.worn.splice(hats.worn.length - count, count)
  if (lost.length === 0) return
  hats.rest = REST_STEPS
  events.push({ type: "hatsOff", x: hero.x, y: hero.y, lost })
}

/** Whether something meets the tower now. A shot is stopped by it. */
const isKnocked = (run: Run, hats: Hats): boolean => {
  const box = boxOfHats(run.hero, hats.worn.length)
  const shot = run.shots.find(
    (one) =>
      !one.isFriendly && !HEAVY.includes(one.look) && overlaps(box, boxOf(one)),
  )
  if (shot) burstSoon(shot)
  return (
    !!shot ||
    run.rooms[run.at].foes.some(
      (foe) =>
        foe.safeSteps === 0 &&
        foe.heldSteps === 0 &&
        foe.dazedSteps === 0 &&
        !natureOf(foe).isHarmless?.(foe) &&
        overlaps(box, boxOf(foe)),
    )
  )
}

const worthOf = ({ worn }: Hats) =>
  worn.reduce((sum, hat) => sum + (hat === "crown" ? CROWN_WORTH : 1), 0)

export const hatLover: Quirk = {
  name: "Fond of Hats",
  blurb: "Each hat of a dead enemy: +9% gold. Getting hit knocks some off.",
  change(stats) {
    stats.health = Math.round(stats.health * 0.95)
  },
  step(run) {
    run.odd.hats ??= { worn: [], rest: 0 }
    const { hats } = run.odd
    hats.rest = Math.max(0, hats.rest - 1)
    if (hats.worn.length === 0 || hats.rest > 0 || isDart(run)) return
    if (isKnocked(run, hats)) lose(run, hats, 1)
  },
  react(run) {
    const { odd, events, stats } = run
    const { hats } = odd
    if (!hats) return
    for (const event of events) {
      if (event.type === "heroHurt") {
        lose(run, hats, Math.ceil(hats.worn.length / 2))
      }
      if (event.type !== "foeFell" || event.rank === "copy") continue
      const { x, y } = placeOfFall(run, event)
      const { gold } = kindOf(event.kind)
      const more = gold * stats.goldShare * GOLD_EACH * worthOf(hats)
      scatterGold(run, Math.round(more), x, y)
      const isCrown = event.rank === "champion"
      if (hats.worn.length >= MOST_HATS) {
        if (!isCrown) continue
        // There is always room for a crown.
        hats.worn.pop()
      }
      hats.worn.push(isCrown ? "crown" : event.kind)
      events.push({ type: "hatOn", x, y, hats: hats.worn.length })
    }
  },
}
