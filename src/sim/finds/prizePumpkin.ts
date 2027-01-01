import { type Foe, foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { crowdMight, thingsOf } from "./crowd"
import type { Find, Thing } from "./find"
import { foesNear, hasFind, hit, type Place, putThing, tell } from "./harm"
import { letOut } from "./pickledBees"

/** It is ripe when it is so old, and stays so until something hits who has it. */
export const RIPE_STEPS = 110
const REACH = 190
const BURST = 1.3
/** So far it hops to the next one, if its own one falls. */
const HOPS = 700
const FOLLOWS = 0.24
/** So long its rind is seen to fly. It belongs to nobody. */
const RIND_STEPS = 20

export const isRipe = ({ age }: Thing): boolean => age >= RIPE_STEPS

const pumpkinOn = (run: Run, id: number): Thing | undefined =>
  thingsOf(run, "prizePumpkin").find(({ foe }) => foe === id)

const topOf = ({ x, y, height }: Foe) => ({ x, y: y - height })

const plant = (run: Run, foe: Foe, from: Place = topOf(foe)) => {
  if (foe.health <= 0 || pumpkinOn(run, foe.id)) return
  putThing(run, {
    find: "prizePumpkin",
    x: from.x,
    y: from.y,
    foe: foe.id,
    reach: REACH,
    lasts: Infinity,
  })
}

/** Its seeds fly on all around, and grow. */
const burst = (run: Run, pumpkin: Thing) => {
  pumpkin.lasts = 0
  const { x, y, foe: host } = pumpkin
  tell(run, "prizePumpkin", pumpkin, REACH)
  putThing(run, { find: "prizePumpkin", x, y, reach: REACH, lasts: RIND_STEPS })
  if (hasFind(run, "pickledBees")) letOut(run, { x, y }, 3)
  for (const foe of foesNear(run, pumpkin, REACH)) {
    if (foe.id !== host) plant(run, foe, pumpkin)
    hit(run, foe, crowdMight(run) * BURST, x)
  }
}

export const prizePumpkin: Find = {
  name: "The Prize Pumpkin",
  line: "First in its class. It sat on the rest of the class.",
  does: "A pumpkin grows on enemies you hit.",
  more: "Hit it when it glows, and it bursts.",
  theme: "crowds",
  on: {
    foeHit(run, { foe: id }, isOwn) {
      const pumpkin = pumpkinOn(run, id)
      if (pumpkin && isRipe(pumpkin)) {
        burst(run, pumpkin)
        return
      }
      const foe = foeWith(run, id)
      if (isOwn && foe) plant(run, foe)
    },
  },
  move(run, pumpkin) {
    if (pumpkin.foe === null) return
    const host = foeWith(run, pumpkin.foe)
    if (!host) {
      // For a step it is still there, for the blow that felled its own one.
      if (pumpkin.since === null) {
        pumpkin.since = pumpkin.age
        return
      }
      const ringer = foesNear(run, pumpkin, HOPS).find(
        ({ id }) => !pumpkinOn(run, id),
      )
      if (ringer) Object.assign(pumpkin, { foe: ringer.id, since: null })
      else pumpkin.lasts = 0
      return
    }
    const to = topOf(host)
    pumpkin.x += (to.x - pumpkin.x) * FOLLOWS
    pumpkin.y += (to.y - pumpkin.y) * FOLLOWS
  },
}
