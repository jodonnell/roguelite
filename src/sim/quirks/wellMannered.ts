import type { Quirk } from "./quirk"

const BOW_STEPS = 40

/** It bows when it stands and has its hands free. Until then it only wants to. */
export type Bow = { isDue: boolean; steps: number }

export const wellMannered: Quirk = {
  name: "Well-Mannered",
  blurb: "Bows to every foe that falls. Nobody would hit a bowing guest.",
  change(stats) {
    stats.goldShare *= 1.25
  },
  step({ odd }) {
    if (odd.bow && odd.bow.steps > 0) odd.bow.steps -= 1
  },
  react({ odd, hero, events, ending }) {
    odd.bow ??= { isDue: false, steps: 0 }
    const { bow } = odd
    if (events.some(({ type }) => type === "foeFell")) bow.isDue = true
    const isFree = hero.isGrounded && hero.move === "free"
    if (!bow.isDue || bow.steps > 0 || !isFree || ending) return
    Object.assign(bow, { isDue: false, steps: BOW_STEPS })
    odd.busySteps = BOW_STEPS
    hero.safeSteps = Math.max(hero.safeSteps, BOW_STEPS)
    events.push({ type: "bow", x: hero.x, y: hero.y })
  },
}
