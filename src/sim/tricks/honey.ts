import { type Foe, setMood } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { foesAround, isHeavy, middleOf, show } from "./around"

/** How near a foe has to be to one that falls to get stuck. */
const STICKS_WITHIN = 480
/** How far the last of the honey flies. */
const POT_REACH = 420
const HEAVY_PART = 0.4

/** Holds a foe quite still. What it was about to do, it has to begin anew. */
export const holdFast = (foe: Foe, steps: number): boolean => {
  if (kindOf(foe.kind).isBoss || foe.safeSteps > 0) return false
  const lasts = Math.round(steps * (isHeavy(foe) ? HEAVY_PART : 1))
  foe.heldSteps = Math.max(foe.heldSteps, lasts)
  if (!isHeavy(foe)) {
    foe.vx = 0
    foe.vy = 0
    setMood(foe, "idle")
  }
  return true
}

const stick = (run: Run, foe: Foe, steps: number) => {
  if (!holdFast(foe, steps)) return
  foe.isSticky = true
  show(run, "honeyThimble", "stick", middleOf(foe), foe.width)
}

/** Heals the hero, and keeps what is too much if there is something to keep it in. */
export const feed = (run: Run, health: number) => {
  const { hero, stats } = run
  const missing = Math.max(0, stats.health - hero.health)
  hero.health = Math.min(stats.health, hero.health + health)
  const left = Math.max(0, health - missing)
  if (left > 0) hero.honey = Math.min(stats.honeyKept, hero.honey + left)
}

/** Honey drips from a foe that falls onto the one that is nearest. */
export const drip = (run: Run, { x, y }: Foe) => {
  const { stickSteps } = run.stats
  if (stickSteps === 0) return
  const [nearest] = run.rooms[run.at].foes
    .map((foe) => ({ foe, far: Math.hypot(foe.x - x, foe.y - y) }))
    .filter(({ far }) => far <= STICKS_WITHIN)
    .sort((a, b) => a.far - b.far)
  if (nearest) stick(run, nearest.foe, stickSteps)
}

/** Takes as much of a hit as there is honey, and tells what is left of it. */
export const spendHoney = ({ hero, stats }: Run, damage: number): number => {
  if (hero.honey === 0) return damage
  const taken = Math.min(hero.honey, damage)
  hero.honey -= taken
  if (hero.honey === 0 && stats.potBursts) hero.owed = [...hero.owed, "pot"]
  return damage - taken
}

/** The pot breaks, and its honey is all over whoever is near. */
export const breakPot = (run: Run) => {
  show(run, "honeyThimble", "pot", middleOf(run.hero), POT_REACH)
  for (const foe of foesAround(run, POT_REACH)) {
    stick(run, foe, run.stats.stickSteps)
  }
}
