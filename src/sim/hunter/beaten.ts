import type { Foe } from "@/src/sim/foes/foe"
import { knockDown, vespergilt } from "@/src/sim/foes/vespergilt"
import { scatterGold } from "@/src/sim/loot"
import { openHoard } from "./hoard"
import type { Run } from "@/src/sim/state"

const FREEZE = 26
/** What it held of the family's gold is a sight that nobody forgets. */
const BURST = { most: 64, force: 1.5 }
/** It has saved so much more in each part of the castle. */
const RICHER = 0.35

/** Such a part of its hoard falls out as its purse bursts: the first time, and then. */
const SPILLS = [0.2, 0.1, 0.1]
/** There are always a few coins to crawl after. */
const LEAST = 5
const FLIES_OUT = { most: 10, force: 1.6 }

const hoardOf = ({ stats, part }: Run) =>
  vespergilt.gold * stats.goldShare * (1 + RICHER * part)

/** Its purse has burst, and some of what it has saved flies out. */
export const spillHoard = (run: Run, foe: Foe) => {
  const { x } = foe
  const y = foe.y - foe.height / 2
  const part = SPILLS[foe.flops] ?? 0
  const gold = Math.max(LEAST, Math.round(hoardOf(run) * part))
  foe.flops += 1
  scatterGold(run, gold, x, y, FLIES_OUT)
  run.events.push({ type: "hunter", what: "bursts", x, y, gold })
}

/** The hunter is beaten: its hoard comes down, and it is gone for the rest of the run. */
export const fellHunter = (run: Run, foe: Foe) => {
  if (!run.hunter) return
  // Nobody beats it by chance, as it flies by.
  if (knockDown(foe, run)) return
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
