import { startBlow, startPlunge } from "@/src/sim/hero"
import type { Stats } from "@/src/sim/stats"
import { steeredByKnack } from "./steeredByKnack"
import type { Style } from "./style"

/*
 * The oar is no weapon: it only gets something onto the boat, and that is what is
 * thrown. So it is one press to take and one to throw, whoever is there.
 */

/** What the oar itself takes and how hard it throws, as parts of a blow. */
const OAR_PART = 0.35
const OAR_PUSH = 0.4

const flip = ({ damage, push }: Stats): Partial<Stats> => ({
  damage: damage * OAR_PART,
  push: push * OAR_PUSH,
})

export const angler: Style = {
  attack: {
    press(now) {
      const { hero, stats } = now
      if (hero.attackWait === 0 || hero.move !== "free") return
      if (hero.held.down && !hero.isGrounded) startPlunge(now, flip(stats))
      else startBlow(now, flip(stats))
    },
  },
  dash: steeredByKnack.dash,
}
