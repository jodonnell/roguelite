import { foesNear, foeOf, hit, mightOf } from "@/src/sim/finds/harm"
import { BOOM_REACH } from "@/src/sim/flour"
import { middleOf, show } from "@/src/sim/tricks/around"
import { toldBy } from "./ofKnack"
import { at, isByKnack, memoryOf, type Trick } from "./trick"

const DUSTY_STEPS = 420
const REACHES = [160, 230, 230]
const DAMAGE = 1.3
/** The bang comes a moment after the blow. */
const FUSE = 7

export const dustOf = memoryOf("bakersDozen", () => ({
  /** Until when each foe is white with flour, by number. */
  dusty: {} as Record<number, number>,
  bangs: [] as { x: number; y: number; left: number; foe: number }[],
}))

export const bakersDozen: Trick = {
  hit(run, blow) {
    const { dusty, bangs } = dustOf(run)
    const { foe } = blow
    if (isByKnack(blow) || (dusty[foe.id] ?? -1) < run.step) return
    delete dusty[foe.id]
    bangs.push({ ...middleOf(foe), left: FUSE, foe: foe.id })
  },
  step(run, level) {
    const memory = dustOf(run)
    if (run.events.some(({ type }) => type === "room")) {
      Object.assign(memory, { dusty: {}, bangs: [] })
    }
    for (const bang of memory.bangs) {
      bang.left -= 1
      const foe = foeOf(run, bang.foe)
      if (foe) Object.assign(bang, middleOf(foe))
      if (bang.left > 0) continue
      memory.bangs = memory.bangs.filter((other) => other !== bang)
      const reach = at(level, REACHES)
      show(run, "bakersDozen", "bang", bang, reach)
      for (const other of foesNear(run, bang, reach)) {
        if (level > 2 && other.id !== bang.foe) {
          memory.dusty[other.id] = run.step + DUSTY_STEPS
        }
        hit(run, other, mightOf(run) * DAMAGE, bang.x)
      }
    }
  },
  hear(run) {
    const { dusty } = dustOf(run)
    for (const boom of toldBy(run, "miller", (what) => what === "boom")) {
      for (const { id } of foesNear(run, boom, BOOM_REACH)) {
        dusty[id] = run.step + DUSTY_STEPS
      }
    }
  },
}
