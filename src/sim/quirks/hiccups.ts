import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Quirk } from "./quirk"

const EVERY_STEPS = 6 * STEPS_PER_SECOND
const HOP_SPEED = 11

export const hiccups: Quirk = {
  name: "Hiccups",
  blurb: "Every few seconds, hic! At least it is good for the heart.",
  change(stats) {
    stats.health = Math.round(stats.health * 1.15)
  },
  step({ hero, step, events }) {
    if (step % EVERY_STEPS !== 0 || !hero.isGrounded) return
    if (hero.move !== "free") return
    hero.vy = -HOP_SPEED
    hero.isGrounded = false
    events.push({ type: "hiccup", x: hero.x, y: hero.y })
  },
}
