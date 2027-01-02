import { foesNear, hit, mightOf, nip } from "@/src/sim/finds/harm"
import type { SetName } from "@/src/sim/gear"
import { SAFE_STEPS } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { powerOf } from "@/src/sim/strike"
import { isCutting } from "@/src/sim/tricks"
import { holdFast } from "@/src/sim/tricks/honey"
import { tellPower } from "./tell"

/*
 * What single pieces do in a fight, each by a stat of its own. They hear of whatever the
 * hero hits with, so that they work for all heroes alike.
 */

/** A ring flies out with every so many swings. */
const QUOIT_EVERY = 3
const QUOIT_SIZE = 50
const QUOIT_SPEED = 19
const QUOIT_STEPS = 40
const QUOIT_FROM = 50

/** So often a fire takes some more, and so long it burns. */
const BURNS_EACH = 30
export const BURN_STEPS = 180

/** How far from the feet a jump blows. */
export const GUST_REACH = 140
/** How far from a foe that falls others are stunned. */
const TOPPLES_WITHIN = 330
/** Every so many hits one is harder. */
export const FIFTH = 5
const FIFTH_FREEZE = 9

const throwQuoit = (run: Run) => {
  const { hero, stats } = run
  if (stats.quoits === 0 || !isCutting(run)) return
  if (hero.swings % QUOIT_EVERY !== 0) return
  launch(run, {
    look: "quoit",
    isFriendly: true,
    size: QUOIT_SIZE,
    damage: powerOf(run) * stats.quoits,
    gravity: 0,
    x: hero.x + (hero.isHigh ? 0 : hero.facing * QUOIT_FROM),
    y: hero.y - (hero.height - QUOIT_SIZE) / 2,
    vx: hero.isHigh ? 0 : hero.facing * QUOIT_SPEED,
    vy: hero.isHigh ? -QUOIT_SPEED : 0,
    lasts: QUOIT_STEPS,
    seeks: true,
    goesOn: true,
  })
}

const burn = (run: Run) => {
  const { powers } = run.gear
  if (powers.burning.length === 0) return
  const each = (mightOf(run) * run.stats.burns * BURNS_EACH) / BURN_STEPS
  powers.burning = powers.burning.filter((fire) => {
    const foe = run.rooms[run.at].foes.find(({ id }) => id === fire.foe)
    if (!foe) return false
    fire.steps -= 1
    if (fire.steps % BURNS_EACH === 0) {
      nip(run, foe, each, run.hero.x, { isSure: true })
      const at = { x: foe.x, y: foe.y - foe.height / 2 }
      tellPower(run, "smallHours", "burn", at, foe.width)
    }
    return fire.steps > 0
  })
}

const blow = (run: Run) => {
  const { hero, stats, events } = run
  if (stats.gust === 0) return
  if (!events.some(({ type }) => type === "jump" || type === "airJump")) return
  tellPower(run, "kiteWeather", "gust", hero, GUST_REACH)
  for (const foe of foesNear(run, hero, GUST_REACH)) {
    hit(run, foe, mightOf(run) * stats.gust, hero.x)
  }
}

export const stepPieces = (run: Run) => {
  throwQuoit(run)
  blow(run)
  burn(run)
}

/** Stuns a foe, and shows it. */
const stun = (run: Run, id: number, steps: number, set: SetName) => {
  const foe = run.rooms[run.at].foes.find((one) => one.id === id)
  if (!foe || !holdFast(foe, Math.round(steps))) return
  const at = { x: foe.x, y: foe.y - foe.height }
  tellPower(run, set, "stun", at, foe.width)
}

/** What becomes of one that the hero has just hit with something of its own. */
const hearHit = (run: Run, id: number, damage: number) => {
  const { stats, gear } = run
  const { powers } = gear
  if (powers.met.room !== run.at) powers.met = { room: run.at, foes: [] }
  const { foes: met } = powers.met
  if (!met.includes(id)) {
    met.push(id)
    if (stats.awe > 0) stun(run, id, stats.awe, "sundayBell")
  }
  if (stats.burns > 0) {
    const fire = powers.burning.find(({ foe }) => foe === id)
    // It goes on for as long as ever, and takes some as often as before.
    if (fire) fire.steps = BURN_STEPS - BURNS_EACH + (fire.steps % BURNS_EACH)
    else powers.burning.push({ foe: id, steps: BURN_STEPS })
  }
  if (stats.fifth === 0) return
  const foe = run.rooms[run.at].foes.find((one) => one.id === id)
  powers.tally = Math.min(FIFTH, powers.tally + 1)
  // One that has fallen already would waste it, so the next one gets it.
  if (powers.tally < FIFTH || !foe) return
  powers.tally = 0
  run.freeze = Math.max(run.freeze, FIFTH_FREEZE)
  const at = { x: foe.x, y: foe.y - foe.height / 2 }
  tellPower(run, "skittleAlley", "fifth", at, 110)
  nip(run, foe, damage * stats.fifth, run.hero.x, { isSure: true })
}

export const hearPieces = (run: Run) => {
  const { hero, stats, gear } = run
  for (const event of run.events) {
    if (event.type === "foeHit" && event.by !== "find") {
      hearHit(run, event.foe, event.damage)
    } else if (event.type === "foeFell" && stats.topples > 0) {
      for (const { id } of foesNear(run, event, TOPPLES_WITHIN)) {
        stun(run, id, stats.topples, "skittleAlley")
      }
    } else if (event.type === "heroHurt" && stats.mercy > 0) {
      hero.safeSteps += Math.round(SAFE_STEPS * stats.mercy)
      tellPower(run, "smallHours", "hush")
    }
  }
  // Whoever comes later may get the number of one that has fallen.
  const { foes } = run.rooms[run.at]
  const { met } = gear.powers
  met.foes = met.foes.filter((id) => foes.some((foe) => foe.id === id))
}
