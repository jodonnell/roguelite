import { sinOf } from "@/src/sim/angles"
import type { Body } from "@/src/sim/body"
import { hasFind, tell } from "@/src/sim/finds/harm"
import type { Run } from "@/src/sim/state"
import type { Toss } from "./load"

/*
 * On a homesick string, whatever was thrown comes back: low over the floor, so that
 * it runs into whoever stands in between, and then up onto the boat.
 */

/** For so long it is on its way. */
export const HOME_STEPS = 44
/** Before that it hits nobody, or it would hit the same one twice where it lies. */
export const HITS_FROM = 10
/** What it does on its way back, as a part of what it did before. */
export const HOME_PART = 0.35
const LOW = 14
const HOPS = 4
const HOP_HIGH = 26
/** From this part of the way on it goes up onto the boat. */
const CLIMBS_FROM = 0.6
const BOAT_TOP = 125
/** So far over it, before it comes down there. */
const OVER = 46

export const turnBack = (run: Run, toss: Toss, { x, y }: Body): boolean => {
  if (!hasFind(run, "homesickString")) return false
  toss.home = { steps: 0, x, y }
  toss.vx = run.hero.x < x ? -1 : 1
  toss.vy = 0
  toss.struck = toss.look === "foe" ? [toss.foe] : []
  tell(run, "homesickString", { x, y: y - 20 }, 0)
  return true
}

const smooth = (part: number) => part * part * (3 - 2 * part)

/** Where it is after so many steps, as the angler goes on meanwhile. */
export const wayHome = (
  { hero }: Run,
  { steps, x, y }: Readonly<{ steps: number; x: number; y: number }>,
) => {
  const part = Math.min(1, steps / HOME_STEPS)
  const low = hero.y - LOW
  const down = y + (low - y) * smooth(Math.min(1, part * 4))
  const climb = Math.max(0, (part - CLIMBS_FROM) / (1 - CLIMBS_FROM))
  const hop = Math.abs(sinOf(part * Math.PI * HOPS)) * HOP_HIGH
  const over = sinOf(climb * Math.PI) * OVER
  return {
    x: x + (hero.x - x) * smooth(part),
    y: down - hop * (1 - climb) - (BOAT_TOP - LOW) * smooth(climb) - over,
  }
}
