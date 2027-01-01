import type { Foe } from "@/src/sim/foes/foe"
import { vespergilt } from "@/src/sim/foes/vespergilt"
import { scatterGold } from "@/src/sim/loot"
import { loosenHoard, openHoard } from "./hoard"
import type { Run } from "@/src/sim/state"

const FREEZE = 26
/** What it held of the family's gold is a sight that nobody forgets. */
const BURST = { most: 64, force: 1.5 }
/** It has saved so much more in each part of the castle. */
const RICHER = 0.35

/** Such a part of its hoard falls out of it whenever it has to flee. */
const SPILLS = 0.2

const hoardOf = ({ stats, part }: Run) =>
  vespergilt.gold * stats.goldShare * (1 + RICHER * part)

/**
 * It has had enough for now, and not all of its gold goes with it, nor of the family's. So
 * that doesn't lie idle until somebody can beat it.
 */
export const spillHoard = (run: Run, { x, y, height }: Foe) => {
  const middle = y - height / 2
  const gold = loosenHoard(run)
  const own = Math.round(hoardOf(run) * SPILLS)
  scatterGold(run, own + gold, x, middle)
  run.events.push({ type: "hunter", what: "flees", x, y: middle, gold })
}

/** The hunter is beaten: its hoard comes down, and it is gone for the rest of the run. */
export const fellHunter = (run: Run, foe: Foe) => {
  if (!run.hunter) return
  run.hunter.isBeaten = true
  const { x } = foe
  const y = foe.y - foe.height / 2
  const room = run.rooms[run.at]
  room.foes = room.foes.filter((other) => other !== foe)
  scatterGold(run, Math.round(hoardOf(run)) + foe.purse, x, y)
  run.freeze = Math.max(run.freeze, FREEZE)
  // No "foeFell": the room had been won or not without it.
  const gold = openHoard(run)
  scatterGold(run, gold, x, y, BURST)
  run.events.push({ type: "hunter", what: "beaten", x, y, gold })
}
