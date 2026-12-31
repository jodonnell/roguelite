import type { GiftKind } from "./gift"
import { heal, tellOf } from "./give"

/** What is in it, what each knock takes from that, and what is always left. */
const WARMTH = 50
const PER_KNOCK = 6
const LEAST = 14
/** It opens when so much of the hero's health is left. */
const OPENS_AT = 0.5

export const parcel: GiftKind = {
  title: "Hold This a Moment",
  does: "Don't get it knocked about. It opens at the lord's, when you need it.",
  counts: { holds: WARMTH },
  step(run, gift) {
    const { hero, stats, at, castle } = run
    const { counts } = gift
    if (run.events.some(({ type }) => type === "heroHurt")) {
      counts.holds = Math.max(LEAST, counts.holds - PER_KNOCK)
      tellOf(run, gift, "rattles")
    }
    if (at !== castle.boss || hero.health > stats.health * OPENS_AT) return
    if (hero.health <= 0) return
    gift.isOver = true
    tellOf(run, gift, "opens", { health: heal(run, counts.holds) })
  },
}
