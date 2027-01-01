import type { Quirk } from "./quirk"

const RUNS_FOR_STEPS = 10 * 60
const WOUND_BY_BLOW = 0.16
const WOUND_BY_JAR = 0.25
/** Run down, it is as slow as anybody. */
const FASTER = 0.32
const [WEAKEST, STRONGEST] = [0.9, 1.25]

export const clockwork: Quirk = {
  name: "Goes by Clockwork",
  blurb:
    "Keep hitting to stay fast and strong. Ten seconds without a hit, and the spring runs down.",
  step({ odd, hero, events }) {
    const before = odd.wound ?? 1
    const wound = Math.max(0, before - 1 / RUNS_FOR_STEPS)
    odd.wound = wound
    odd.pace *= 1 + FASTER * wound
    odd.blow *= WEAKEST + (STRONGEST - WEAKEST) * wound
    if (wound === 0 && before > 0) {
      events.push({ type: "ranDown", x: hero.x, y: hero.y })
    }
  },
  react({ odd, events }) {
    for (const { type } of events) {
      const by =
        type === "foeHit"
          ? WOUND_BY_BLOW
          : type === "propHit"
            ? WOUND_BY_JAR
            : 0
      odd.wound = Math.min(1, (odd.wound ?? 1) + by)
    }
  },
}
