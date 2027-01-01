import type { Quirk } from "./quirk"

const BOW_STEPS = 40
/** Nobody hits it while it looks up either: others may have come meanwhile. */
const LOOKS_UP_STEPS = 20

/** It bows when it stands and has its hands free. Until then it only wants to. */
export type Bow = { isDue: boolean; steps: number }

export const wellMannered: Quirk = {
  name: "Well-Mannered",
  blurb:
    "Bows after each kill. Nothing hurts you while you bow. 25% more gold.",
  change(stats) {
    stats.goldShare *= 1.25
  },
  step({ odd }) {
    if (odd.bow && odd.bow.steps > 0) odd.bow.steps -= 1
  },
  react({ odd, hero, events, ending }) {
    odd.bow ??= { isDue: false, steps: 0 }
    const { bow } = odd
    // Nobody bows to a copy.
    const hasFelled = events.some(
      (event) => event.type === "foeFell" && event.rank !== "copy",
    )
    if (hasFelled) bow.isDue = true
    const isFree = hero.isGrounded && hero.move === "free"
    if (!bow.isDue || bow.steps > 0 || !isFree || ending) return
    Object.assign(bow, { isDue: false, steps: BOW_STEPS })
    odd.busySteps = BOW_STEPS
    hero.safeSteps = Math.max(hero.safeSteps, BOW_STEPS + LOOKS_UP_STEPS)
    events.push({ type: "bow", x: hero.x, y: hero.y })
  },
}
