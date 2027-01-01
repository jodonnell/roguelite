import { middleOf } from "@/src/sim/body"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import type { Harm } from "@/src/sim/heroes/knacks/knack"
import { swingPhase } from "@/src/sim/hero"
import { hitIn } from "@/src/sim/hits"
import { takeAway } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { canCut } from "@/src/sim/stepShots"
import { isHeavy } from "./heavy"
import { tellCraft, type Way } from "./way"

/*
 * The offended gong is held before the hero while it strikes, and takes whatever hits it
 * there from the front. Each time it gets angrier. The next hit gives all of that back at
 * once: to whom it hits, and as a sound to all who stand around. It minds as well when the
 * hero is hurt, so nothing is ever only bad.
 */

export type GongCraft = {
  of: "gong"
  /** How often it was hit since it last hit back. */
  hum: number
  /** Whom it has just told so. The sound goes out from there. */
  told: Readonly<{ x: number; y: number }> | null
}

export const LOUDEST = 3
/** What each time adds to the hit, as a part of it. */
const LOUDER = 0.55
/** What the sound takes, in blows, and how far it is heard. */
const SOUND = { least: 0.6, each: 0.5 }
const HEARD = { least: 130, each: 50, high: 0.7 }
/** After it took a hit, there is time to give it back. */
const SAFE_STEPS = 22
const FREEZE = 7
const SLIDE = 5
/** Whoever ran into it has a ringing head. */
const THROWN = 12
const STUN_STEPS = 34
/** A little behind the middle of the hero still counts as before it. */
const BEHIND = 12

const gongAt = ({ hero, stats }: Run) => ({
  x: hero.x + hero.facing * stats.reach * 0.6,
  y: middleOf(hero).y,
})

/** So far a sound of this strength is heard. */
const heardFrom = (hum: number) => HEARD.least + HEARD.each * hum

const offend = (state: GongCraft, run: Run, what: string) => {
  state.hum = Math.min(LOUDEST, state.hum + 1)
  const force = state.hum / LOUDEST
  tellCraft(run, "gong", what, gongAt(run), { force })
}

const isBefore = ({ hero, stats }: Run, { fromX, by }: Harm) => {
  const phase = swingPhase(hero, stats)
  if (by === "spikes" || (phase !== "windup" && phase !== "active"))
    return false
  return (fromX - hero.x) * hero.facing > -BEHIND
}

const ringHead = (foe: Foe, way: 1 | -1) => {
  if (isHeavy(foe)) return
  foe.vx = way * THROWN
  foe.stunSteps = Math.max(foe.stunSteps, STUN_STEPS)
  setMood(foe, "idle")
}

export const gong: Way<GongCraft> = {
  create: () => ({ of: "gong", hum: 0, told: null }),
  takes(state, run, harm) {
    if (!isBefore(run, harm)) return false
    const { hero } = run
    const { by } = harm
    hero.safeSteps = SAFE_STEPS
    if (hero.isGrounded) hero.vx = -hero.facing * SLIDE
    run.freeze = Math.max(run.freeze, FREEZE)
    if (typeof by === "object" && "foe" in by) ringHead(by.foe, hero.facing)
    offend(state, run, "rings")
    return true
  },
  meets(state, run, shot) {
    if (!canCut(shot)) return false
    offend(state, run, "rings")
    if (run.stats.returnsShots) return false
    takeAway(run, shot)
    return true
  },
  hurt(state, run) {
    offend(state, run, "minds")
  },
  strike({ hum }, _, blow) {
    blow.damage *= 1 + LOUDER * hum
  },
  hit(state, _, { foe }) {
    if (state.hum > 0) state.told ??= middleOf(foe)
  },
  step(state, run) {
    const { told, hum } = state
    if (!told) return
    // It is calm again before all others hear of it, so that they hear it once.
    state.told = null
    state.hum = 0
    const { x, y } = told
    const reach = heardFrom(hum)
    const force = hum / LOUDEST
    tellCraft(run, "gong", "booms", told, { force, reach })
    const around = {
      left: x - reach,
      right: x + reach,
      top: y - reach * HEARD.high,
      bottom: y + reach * HEARD.high,
    }
    const damage = run.stats.damage * (SOUND.least + SOUND.each * hum)
    hitIn(run, around, () => damage, {
      kind: "throw",
      struck: [...run.hero.struck],
      wayTo: (foe) => (foe.x < x ? -1 : 1),
    })
  },
}
