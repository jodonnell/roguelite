import type { Foe } from "@/src/sim/foes/foe"
import { scatterGold, spillCake } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"

const FREEZE = 22
/** It has feasted on its luck, and a chase makes hungry. */
const CAKES = 3
/** All of it at once, so that one wades in it. */
const BURST = { most: 30, force: 1.3, isLuckys: true } as const

/** The lucky one is beaten: all the gold comes out of it, and the hats come home. */
export const fellLucky = (run: Run, foe: Foe) => {
  const room = run.rooms[run.at]
  room.foes = room.foes.filter((other) => other !== foe)
  const { lucky } = run
  if (!lucky) return
  const { x } = foe
  const y = foe.y - foe.height / 2
  const { gold } = lucky
  scatterGold(run, gold, x, y, BURST)
  for (let i = 0; i < CAKES; i += 1) spillCake(run, x, y)
  Object.assign(lucky, { mood: "beaten", steps: 0, gold: 0 })
  run.freeze = Math.max(run.freeze, FREEZE)
  // No "foeFell": the room had been won or not without it.
  run.events.push({ type: "lucky", what: "beaten", x, y, pick: gold })
}
