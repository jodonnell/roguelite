import { clamp } from "@/src/sim/between"
import type { Hero } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { createSpring } from "../../spring"
import type { Change, Clock, HeroPose } from "../moves"
import { type Body, isCutting } from "./acting"
import {
  type Face,
  faceOf,
  type Faces,
  type Foe,
  foeNear,
  type Seldom,
} from "./faces"
import { createWeight, type Weight } from "./weight"

/*
 * What makes a pose alive. `moves.ts` says where a body wants to be, and this says how heavy
 * it is on the way there, what its face shows, and what nobody but this hero does. All nine
 * have the same base, in `weight.ts`, `loose.ts` and `faces.ts`, and a file each for the rest.
 *
 * While a blow cuts, neither body nor weapon is touched, as they are where it hits.
 */

/** What a hero is in the middle of. All is counted in steps. */
export type Moment = Before & Readonly<{ face: Face | Seldom }>
/** All but what its face shows, as that comes of it. */
export type Before = Clock &
  Readonly<{
    run: Run
    hero: Hero
    /** What `aimOf` calls it, and for how long that has gone on. */
    key: string
    at: number
    sinceHurt: number
    /** How fast it goes ahead, and down, and how much faster than a step ago. */
    ahead: number
    down: number
    aheadBy: number
    downBy: number
    /** How far all that is loose on it lags behind, as it gets faster or slower. */
    pushX: number
    pushY: number
    /** From 0 to 1: on its way up, at the top of a jump, and on its way down. */
    rise: number
    top: number
    fall: number
    /** For how long it has been in the air, and how far down it is by now. */
    aired: number
    fallen: number
    /** The one that it minds most, if any is near. */
    foe: Foe | null
  }>

/** All that is its own. */
type Character = Readonly<{
  weight: Weight
  /** How it holds itself when a foe is near, if not as all do. */
  ready?: (time: number) => Change
  /** What only it does, laid over its pose. */
  own?: (pose: Body, moment: Moment) => void
  /** A face that it makes for itself, if nothing else happens. */
  face?: (moment: Before) => Face | Seldom | null
}>
/** Each figure makes one of its own, as it remembers what was. */
export type Life = () => Character

/** What the figure knows, and this doesn't find out by itself. */
type Seen = Readonly<{
  key: string
  clock: Clock
  sinceHurt: number
  fallen: number
}>

/** What of a pose is free while a blow cuts: all that is neither body nor weapon. */
const FREE = new Set(
  ["helmX", "helmY", "helmTurn", "hatY", "hatTurn", "capeTurn"].concat(
    ["nearLegX", "nearLegY", "nearLegTurn"],
    ["farLegX", "farLegY", "farLegTurn", "weaponWide"],
  ),
)
const MOST_TILT = 0.7
/** How far its upper body, or its head too, is turned: what hangs there stays upright. */
export const tiltOf = (
  { run }: Moment,
  { lean, bodyTurn, helmTurn }: HeroPose,
  withHead = true,
) =>
  // Whoever lies there lies on it.
  run.ending === "fallen"
    ? 0
    : clamp(lean + bodyTurn + (withHead ? helmTurn : 0), -MOST_TILT, MOST_TILT)

/** So fast it is all there is to being on its way up, or down. */
const FAST = 14

export const createLife = (life: Life, eyes: Faces) => {
  const character = life()
  const weight = createWeight(character.weight, character.ready)
  const lagX = createSpring(0, { stiffness: 0.26, damping: 0.66 })
  const lagY = createSpring(0, { stiffness: 0.3, damping: 0.66 })
  let key = ""
  let at = 0
  let aired = 0
  let wasAhead = 0
  let wasDown = 0
  return (run: Run, plain: HeroPose, seen: Seen) => {
    const { hero } = run
    at = key === seen.key ? at + 1 : 0
    ;({ key } = seen)
    const inAir = hero.isGrounded ? 0 : 1
    aired = inAir * (aired + 1)
    const ahead = hero.vx * hero.facing
    const down = inAir * hero.vy
    if (seen.clock.sinceTurn === 0) {
      lagX.set(-lagX.now())
      wasAhead = -wasAhead
    }
    const before: Before = {
      ...seen.clock,
      run,
      hero,
      key,
      at,
      sinceHurt: seen.sinceHurt,
      ahead,
      down,
      aheadBy: ahead - wasAhead,
      downBy: down - wasDown,
      pushX: lagX.step(ahead) - ahead,
      pushY: lagY.step(down) - down,
      rise: inAir * clamp(-hero.vy / FAST, 0, 1),
      top: inAir * Math.max(0, 1 - (Math.abs(hero.vy) * 2) / FAST),
      fall: inAir * clamp(hero.vy / FAST, 0, 1),
      aired,
      fallen: seen.fallen,
      foe: foeNear(run),
    }
    const face = faceOf(before, eyes, character.face)
    const moment: Moment = { ...before, face }
    wasAhead = ahead
    wasDown = down
    const pose: Body = { ...plain }
    weight.before(pose, moment)
    character.own?.(pose, moment)
    weight.after(pose, moment)
    if (isCutting(key)) {
      for (const name in pose) {
        const one = name as keyof Body
        if (!FREE.has(one)) pose[one] = plain[one]
      }
    }
    return { pose, moment }
  }
}
