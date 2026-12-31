import type { Foe } from "@/src/sim/foes/foe"
import { vespergilt } from "@/src/sim/foes/vespergilt"
import { scatterGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"

const FREEZE = 26
/** It has saved so much more in each part of the castle. */
const RICHER = 0.35

/** The hunter is beaten: its hoard comes down, and it is gone for the rest of the run. */
export const fellHunter = (run: Run, foe: Foe) => {
  if (!run.hunter) return
  run.hunter.isBeaten = true
  const { x } = foe
  const y = foe.y - foe.height / 2
  const room = run.rooms[run.at]
  room.foes = room.foes.filter((other) => other !== foe)
  const hoard = vespergilt.gold * run.stats.goldShare * (1 + RICHER * run.part)
  scatterGold(run, Math.round(hoard) + foe.purse, x, y)
  run.freeze = Math.max(run.freeze, FREEZE)
  // No "foeFell": the room had been won or not without it.
  run.events.push({ type: "hunter", what: "beaten", x, y })
}
