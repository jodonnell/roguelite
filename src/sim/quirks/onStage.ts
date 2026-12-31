import { scatterGold } from "@/src/sim/loot"
import type { Quirk } from "./quirk"

export const MOST_APPLAUSE = 100
const FOR_HIT = 5
const FOR_FALL = 18
const FADES = 0.03
/** For so much applause, one more piece of gold is thrown. */
const FOR_GOLD = 22

export const onStage: Quirk = {
  name: "Takes It for a Play",
  blurb: "Hears applause, and is thrown coins for it. A hit gets a boo.",
  change(stats) {
    stats.health = Math.round(stats.health * 0.9)
  },
  step({ odd }) {
    odd.applause = Math.max(0, (odd.applause ?? 0) - FADES)
  },
  react(run) {
    const { odd, events } = run
    const gain = (by: number) => {
      odd.applause = Math.min(MOST_APPLAUSE, (odd.applause ?? 0) + by)
      return odd.applause
    }
    for (const event of events) {
      const { type, x, y } = event
      if (type === "foeHit") gain(FOR_HIT)
      if (event.type === "foeFell" && event.rank !== "copy") {
        const loud = gain(FOR_FALL)
        events.push({ type: "clap", x, y, loud: loud / MOST_APPLAUSE })
        scatterGold(run, Math.floor(loud / FOR_GOLD), x, y)
      }
      if (type === "heroHurt") {
        odd.applause = 0
        events.push({ type: "boo", x, y })
      }
    }
  },
}
