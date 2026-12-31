import { carriedOn } from "./crowd"
import type { Find } from "./find"
import { foesNear, isRested, nip, putThing, rest, tell } from "./harm"

/** The ring gets so much wider in each step, until it is gone. */
const SPEED = 20
const RING_STEPS = 44
/** This part of the blow is in it. */
const PART = 0.45
/** However fast the hero hits, one ring follows the other. */
const RESTS = 12
/**
 * Whoever the ring comes to rings as well, each a note higher than the last: it is
 * told by how far that reaches.
 */
export const FIRST_NOTE = 24
const MOST_NOTES = 12

export const dinnerGong: Find = {
  name: "The Dinner Gong",
  line: "Dinner is long over. It takes that as an insult.",
  does: "Each hit rings out and hurts other enemies.",
  more: "Harder hits ring harder.",
  theme: "crowds",
  on: {
    foeHit(run, { foe, x, y, damage }, isOwn) {
      if (!isOwn || !isRested(run, "dinnerGong")) return
      rest(run, "dinnerGong", RESTS)
      tell(run, "dinnerGong", { x, y }, 0)
      putThing(run, {
        find: "dinnerGong",
        x,
        y,
        foe,
        damage: damage * PART,
        lasts: RING_STEPS,
      })
    },
  },
  move(run, ring) {
    ring.reach += SPEED
    for (const foe of foesNear(run, ring, ring.reach)) {
      if (foe.id === ring.foe || ring.struck.includes(foe.id)) continue
      const note = FIRST_NOTE + Math.min(MOST_NOTES, ring.struck.length)
      ring.struck.push(foe.id)
      tell(run, "dinnerGong", { x: foe.x, y: foe.y - foe.height / 2 }, note)
      nip(run, foe, carriedOn(run, ring.damage), ring.x)
    }
  },
}
