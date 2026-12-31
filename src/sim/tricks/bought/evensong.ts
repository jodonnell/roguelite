import { foesNear, hit } from "@/src/sim/finds/harm"
import { cutShots } from "@/src/sim/stepShots"
import { middleOf, show } from "@/src/sim/tricks/around"
import { toldBy } from "./ofKnack"
import { at, memoryOf, type Trick } from "./trick"

const RINGS = [2, 4, 6]
const REACH = 270
const PART = 0.6

export const songOf = memoryOf("evensong", () => ({
  /** How many blows still ring. */
  left: 0,
}))

export const evensong: Trick = {
  hit(run, { foe, kind, damage }, level) {
    const song = songOf(run)
    if (song.left === 0 || (kind !== "swing" && kind !== "plunge")) return
    song.left -= 1
    const place = middleOf(foe)
    show(run, "evensong", "rings", place, REACH)
    for (const other of foesNear(run, place, REACH)) {
      if (other !== foe) hit(run, other, damage * PART, place.x)
    }
    if (level < 3) return
    const { x, y } = place
    cutShots(run, {
      left: x - REACH,
      right: x + REACH,
      top: y - REACH,
      bottom: y + REACH,
    })
  },
  hear(run, level) {
    // Only the greatest toll is one: the two before it are only on the way.
    const tolls = toldBy(run, "bellguard", (what) =>
      /^(tolled|mighty) [23]$/.test(what),
    )
    if (tolls.length === 0) return
    songOf(run).left = at(level, RINGS)
    show(run, "evensong", "begins", middleOf(run.hero))
  },
}
