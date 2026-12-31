import { scatterGold } from "@/src/sim/loot"
import type { ShotLook } from "@/src/sim/shots"
import type { Quirk } from "./quirk"

const LOOSE_CHANGE = 5
/** Coins are seen to fly out before they turn round. */
const TURNS_AFTER = 30
/** How hard it pulls at what is thrown. */
const PULL = 0.3
const PULLS_WITHIN = 700
/**
 * Only what small foes throw is light enough. What a boss or a champion throws has
 * its way, which is how it is dodged: also the great ball of ink stays on it.
 */
const LIGHT: readonly ShotLook[] = ["blot", "chip"]

export const magnetic: Quirk = {
  name: "Magnetic",
  blurb: "All coins come flying, even out of the walls. So does all else.",
  step(run) {
    const { hero, shots } = run
    for (const loot of run.rooms[run.at].loot) {
      if (loot.look === "coin" && loot.age > TURNS_AFTER) loot.isTaken = true
    }
    for (const shot of shots) {
      if (shot.isFriendly || !LIGHT.includes(shot.look)) continue
      const x = hero.x - shot.x
      const y = hero.y - hero.height / 2 - shot.y
      const distance = Math.hypot(x, y)
      if (distance > PULLS_WITHIN || distance < 1) continue
      shot.vx += (x / distance) * PULL
      shot.vy += (y / distance) * PULL
    }
  },
  react(run) {
    const { odd, hero, events, at } = run
    const emptied = (odd.emptied ??= [])
    // There is always some between the stones, but only once.
    if (emptied.includes(at)) return
    emptied.push(at)
    if (!events.some(({ type }) => type === "room")) return
    scatterGold(run, LOOSE_CHANGE, hero.x, hero.y - hero.height / 2)
  },
}
