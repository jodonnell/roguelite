import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { turnBack } from "@/src/sim/turnBack"
import type { Find } from "./find"
import { hasFind, mightOf, tell } from "./harm"

/** How hard a shot is at least that goes back, counted in plain blows. */
const BLOW = 2.2
const HARDER = 3

/** Sends back a shot that was struck, if the hero has the racket. */
export const serveBack = (run: Run, shot: Shot): boolean => {
  if (!hasFind(run, "cheatingRacket")) return false
  turnBack(run, shot, HARDER)
  shot.damage = Math.max(shot.damage, mightOf(run) * BLOW)
  tell(run, "cheatingRacket", { x: shot.x, y: shot.y - shot.height / 2 }, 60)
  return true
}

/** What it does is in `stepShots.ts`, where shots are cut. */
export const cheatingRacket: Find = {
  name: "A Racket That Cheats",
  line: "It was out. It was clearly out. Ask the racket.",
  does: "Strike a shot out of the air, and it flies back at the nearest foe, three times as hard.",
  about: "shots",
}
