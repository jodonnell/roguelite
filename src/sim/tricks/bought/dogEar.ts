import { CELL } from "@/src/sim/grid"
import { offerSpell } from "@/src/sim/lecterns"
import { type SpellName, spells } from "@/src/sim/spells"
import type { Trick } from "./trick"

/** Farther off than the trunk, so that one thing is read at a time. */
const AHEAD = 5 * CELL

export const dogEar: Trick = {
  begins(run) {
    // It is from home, and there is no other on the way.
    if (run.past) return
    const { hero, at } = run
    // A family reads at home long before it finds anything of the kind in a castle.
    const { unread } = run
    if (unread.length === 0) run.unread = Object.keys(spells) as SpellName[]
    offerSpell(run, at, { x: hero.x + hero.facing * AHEAD, y: hero.y })
    if (unread.length === 0) run.unread = []
  },
}
