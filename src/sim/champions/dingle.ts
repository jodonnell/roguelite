import { cosOf, sinOf } from "@/src/sim/angles"
import { launch } from "@/src/sim/shots"
import type { Champion } from "./champion"

const NOTES = 6
const NOTE_SPEED = 5.4
const NOTE_STEPS = 170
const PEALS = 2

/**
 * It rings so loud that the notes can be seen: they fly out like the points of a
 * star, twice. Stand between them, and step over for the second star.
 */
export const dingle: Champion = {
  name: "Madam Carillon",
  greeting: "Silence! I'm about to be loud.",
  size: 2.55,
  crown: 14,
  health: 47,
  gold: 45,
  wants(_, run) {
    // Alone, it makes up for all the others.
    return run.rooms[run.at].foes.length > 1 ? null : true
  },
  trick: {
    windupSteps: 54,
    againSteps: 30,
    restSteps: 100,
    prepare(foe) {
      foe.vx *= 0.85
      foe.vy *= 0.85
    },
    strike(foe, run) {
      const beat = foe.reign?.beat ?? 0
      const y = foe.y - foe.height / 2
      if (foe.moodSteps === 1) {
        run.events.push({ type: "ring", x: foe.x, y })
        for (let i = 0; i < NOTES; i += 1) {
          // One straight down first, and the second star between the first.
          const way = Math.PI * (0.5 + (2 * i + beat) / NOTES)
          launch(run, {
            look: "note",
            size: 30,
            damage: 10,
            gravity: 0,
            x: foe.x,
            y: y + 15,
            vx: cosOf(way) * NOTE_SPEED,
            vy: sinOf(way) * NOTE_SPEED,
            lasts: NOTE_STEPS,
          })
        }
      }
      if (foe.moodSteps < 8) return "on"
      return beat < PEALS - 1 ? "again" : "done"
    },
  },
}
