import { crowdMight } from "./crowd"
import type { Find } from "./find"
import { foesNear, isRested, nip, putThing, rest, tell } from "./harm"

/** The ring gets so much wider in each step, until it is gone. */
const SPEED = 20
const RING_STEPS = 44
/** It takes this part of a blow, and is as strong for those who hit softly. */
const PART = 0.5
/** However fast the hero hits, one ring follows the other. */
const RESTS = 24
/**
 * Whoever the ring comes to rings as well, each a note higher than the last: it is
 * told by how far that reaches.
 */
export const FIRST_NOTE = 24
const MOST_NOTES = 12

export const tuningFork: Find = {
  name: "The Rude Tuning Fork",
  line: "It knows one note, and thinks that all of you are out of tune.",
  does: "Each hit rings out and hurts other enemies.",
  more: "The ring goes through walls.",
  theme: "crowds",
  on: {
    foeHit(run, { foe, x, y, isCrit }, isOwn) {
      const { finds } = run
      if (!isOwn || !isRested(run, "tuningFork")) return
      rest(run, "tuningFork", RESTS)
      tell(run, "tuningFork", { x, y }, 0)
      putThing(run, {
        find: "tuningFork",
        x,
        y,
        foe,
        damage:
          crowdMight(run) * PART * finds.force * (isCrit ? finds.crit.harm : 1),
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
      tell(run, "tuningFork", { x: foe.x, y: foe.y - foe.height / 2 }, note)
      nip(run, foe, ring.damage, ring.x)
    }
  },
}
