import { boxOf, type Direction } from "./body"
import type { Foe } from "./foes/foe"
import { mightOf } from "./finds/harm"
import { strengthen } from "./gear/powers"
import { CELL, cellAt } from "./grid"
import { blowStats } from "./hero"
import { hasPointed } from "./heroes/knacks/bees/order"
import { spillGold } from "./loot"
import { powerOf } from "./strike"
import { launch } from "./shots"
import { returnShot } from "./shotWays"
import { sendFireflies } from "./spell"
import type { Run } from "./state"
import { usualDamage } from "./stats"
import { kindOf } from "./stepFoes"
import { canCut } from "./stepShots"
import { hitIn } from "./hits"
import { hitAround, middleOf, show } from "./tricks/around"
import { breakPot, holdFast } from "./tricks/honey"
import { endHops } from "./tricks/hops"
import { biteWithCoins, payRoom } from "./tricks/purse"

/*
 * What the upgrades add to a fight that no hero can do by itself. Each does nothing
 * as long as its stat is 0, and works with whatever the hero holds.
 */

const HELM_REACH = 250
/** How far the porridge splashes. */
const SCALD_REACH = 230
const SHELL_REACH = 340
const KICK_UNDER = 150
const KICK_ASIDE = 34
/** What falls out of a pocket, as a part of what the foe leaves in the end. */
const POCKET_PART = 0.4
/** For how long one has to stand still, and what still counts as that. */
export const CALM_STEPS = 40
const STILL_SPEED = 1
/** For how long after the swing it still counts, for what was thrown in it. */
const MEANT_STEPS = 45
const CHARM_SIZE = 90
const CHARM_FROM = 60
const CHARM_SPEED = 24
/** How far from the hero the first flame is, and each next one from the last. */
const FLAME_FROM = 78
const FLAME_APART = 74
const FLAME_SIZE = 46
/** What a flame takes, as a part of the damage, and how long it burns. */
const FLAME_PART = 0.7
const FLAME_STEPS = 170
/** So long a jar is quiet, whatever is swung, and what one that got out takes. */
const STRAY_REST = 75
const STRAY_PART = 0.8
/** Thorns stand off a little on both sides. */
const AROUND = 22

/** The helm rings back at all who are near, with so much of its strength. */
export const ringBack = (run: Run, part: number) => {
  const { hero, stats, events } = run
  if (stats.answer === 0 || run.ending) return
  const y = hero.y - hero.height / 2
  events.push({ type: "helm", x: hero.x, y })
  hitAround(run, HELM_REACH, usualDamage(stats) * stats.answer * part)
  if (!stats.answersShots) return
  for (const shot of run.shots.filter(canCut)) {
    const far = Math.hypot(shot.x - hero.x, shot.y - shot.height / 2 - y)
    if (far > HELM_REACH) continue
    returnShot(run, shot, shot.x < hero.x ? -1 : 1)
  }
}

/** Once the hero has been hit, the helm says so. */
const answer = (run: Run) => {
  if (run.hero.isStung) ringBack(run, 1)
  run.hero.isStung = false
}

/** Hits all that the hero dashes through, each once in a dash. */
const scratch = (run: Run) => {
  const { hero, stats } = run
  if (hero.move !== "dash" || stats.dashDamage === 0) return
  if (hero.moveSteps === 0) hero.struck = []
  const { left, right, top, bottom } = boxOf(hero)
  const around = { left: left - AROUND, right: right + AROUND, top, bottom }
  const before = [...hero.struck]
  hitIn(run, around, () => usualDamage(stats) * stats.dashDamage, {
    kind: "find",
  })
  if (stats.thornSteps === 0) return
  for (const foe of run.rooms[run.at].foes) {
    if (before.includes(foe.id) || !hero.struck.includes(foe.id)) continue
    if (!holdFast(foe, stats.thornSteps)) continue
    show(run, "brambleGarters", "thorns", middleOf(foe), foe.width)
  }
}

/** Leaves flames where a plunge has landed. Those of the last one go out. */
const kindle = (run: Run) => {
  const { hero, stats } = run
  if (!hero.hasSlammed || stats.flames === 0) return
  run.shots = run.shots.filter(({ look }) => look !== "flame")
  const { grid } = run.rooms[run.at]
  const row = Math.floor(hero.y / CELL)
  for (const side of [-1, 1]) {
    for (let i = 0; i < stats.flames; i += 1) {
      const x = hero.x + side * (FLAME_FROM + i * FLAME_APART)
      const column = Math.floor(x / CELL)
      const isFloor = !["empty", "spikes"].includes(cellAt(grid, column, row))
      // A flame doesn't jump over a gap, nor up a step.
      if (!isFloor || cellAt(grid, column, row - 1) !== "empty") break
      launch(run, {
        look: "flame",
        isFriendly: true,
        size: FLAME_SIZE,
        damage: usualDamage(stats) * FLAME_PART,
        gravity: 0,
        x,
        y: hero.y,
        vx: 0,
        vy: 0,
        lasts: FLAME_STEPS,
        goesOn: stats.flamesLast,
      })
    }
  }
}

/** Whether a swing begins to hit in this step. */
export const isCutting = (run: Run) => {
  const { hero, stats } = run
  const { windup } = blowStats(hero, stats)
  return (hero.move === "swing" && hero.moveSteps === windup) || hasPointed(run)
}

/** Lets every third swing fly on by itself. */
const flyOn = (run: Run) => {
  const { hero, stats } = run
  if (!isCutting(run) || stats.charm === 0 || hero.swings % 3 !== 0) return
  launch(run, {
    look: "charm",
    isFriendly: true,
    size: CHARM_SIZE,
    damage: powerOf(run) * stats.charm,
    gravity: 0,
    x: hero.x + (hero.isHigh ? 0 : hero.facing * CHARM_FROM),
    y: hero.y - (hero.height - CHARM_SIZE) / 2,
    vx: hero.isHigh ? 0 : hero.facing * CHARM_SPEED,
    vy: hero.isHigh ? -CHARM_SPEED : 0,
    lasts: stats.charmSteps,
    goesOn: stats.charmGoesOn,
  })
}

/** Shakes fireflies out of the jar with a swing, if they have rested. */
const shakeJar = (run: Run) => {
  const { hero, stats, events } = run
  hero.strayRest = Math.max(0, hero.strayRest - 1)
  if (!isCutting(run) || stats.strays === 0 || hero.strayRest > 0) return
  // They stay in while there is nobody to fly to.
  if (run.rooms[run.at].foes.length === 0) return
  hero.strayRest = STRAY_REST
  const from = { x: hero.x, y: hero.y - hero.height }
  const helpings = stats.helpings + stats.strayHelpings
  sendFireflies(run, stats.strays, mightOf(run) * STRAY_PART, from, helpings)
  events.push({ type: "stray", ...from })
}

/** Gathers strength for as long as the hero stands still. A swing spends it. */
const calmDown = (run: Run) => {
  const { hero, stats, events } = run
  if (stats.patience === 0) return
  if (hero.move === "swing") {
    if (hero.moveSteps > 0) return
    hero.meantSteps = hero.calmSteps >= CALM_STEPS ? MEANT_STEPS : 0
    hero.calmSteps = 0
    return
  }
  hero.meantSteps = Math.max(0, hero.meantSteps - 1)
  const isStill =
    hero.move === "free" && hero.isGrounded && Math.abs(hero.vx) < STILL_SPEED
  hero.calmSteps = isStill ? hero.calmSteps + 1 : 0
  if (hero.calmSteps !== CALM_STEPS) return
  events.push({ type: "calm", x: hero.x, y: hero.y })
}

/** Lets the gold fall out of a foe's pocket, if nobody has been there before. */
const pick = (run: Run, foe: Foe) => {
  if (foe.isPicked) return
  foe.isPicked = true
  const y = foe.y - foe.height / 2
  const gold = kindOf(foe.kind).gold * POCKET_PART
  const value = spillGold(run, gold, foe.x, y)
  run.events.push({ type: "pocket", x: foe.x, y, value })
  if (!run.stats.pocketDash) return
  run.hero.dashRest = 0
  run.hero.dashes = run.stats.dashes
}

/** What a blow of the hero's takes from this foe, with all that adds to it. */
export const blowOn = (
  run: Run,
  foe: Foe,
  damage: number,
  direction: Direction,
): number => {
  const { hero, stats } = run
  const isBehind = stats.backstab > 0 && direction === foe.facing
  if (isBehind) pick(run, foe)
  const patience = hero.meantSteps > 0 ? stats.patience : 0
  const risen = hero.hasRisen ? stats.leaven : 0
  const behind = isBehind ? stats.backstab : 0
  const all = damage * (1 + patience) * (1 + behind) * (1 + risen)
  return strengthen(run, foe, all)
}

/** What rose in one swing is gone in the next. */
const settleDough = ({ hero }: Run) => {
  const isSwinging = hero.move === "swing" || hero.move === "knack"
  if (!isSwinging || hero.moveSteps === 0) hero.hasRisen = false
}

/** Kicks whoever is under a jump in the air. */
const kick = (run: Run) => {
  const { hero, stats, events } = run
  if (stats.airKick === 0) return
  if (!events.some(({ type }) => type === "airJump")) return
  const { left, right } = boxOf(hero)
  const under = {
    left: left - KICK_ASIDE,
    right: right + KICK_ASIDE,
    top: hero.y,
    bottom: hero.y + KICK_UNDER,
  }
  show(run, "cloudBoots", "kick", hero, KICK_UNDER)
  const damage = usualDamage(stats) * stats.airKick
  hitIn(run, under, () => damage, { kind: "find", struck: [] })
}

/** What a hit has set loose comes as soon as all moves again. */
const burstOut = (run: Run) => {
  const { hero, stats } = run
  const { owed } = hero
  if (owed.length === 0) return
  hero.owed = []
  if (run.ending) return
  if (owed.includes("scald")) {
    show(run, "porridge", "scald", middleOf(hero), SCALD_REACH)
    hitAround(run, SCALD_REACH, usualDamage(stats) * stats.scald)
  }
  if (owed.includes("shell")) {
    show(run, "spareEgg", "shell", middleOf(hero), SHELL_REACH)
    hitAround(run, SHELL_REACH, usualDamage(stats) * stats.shellDamage)
  }
  if (owed.includes("pot")) breakPot(run)
}

/** What comes after all blows of a step. */
export const settleTricks = (run: Run) => {
  payRoom(run)
}

export const stepTricks = (run: Run) => {
  burstOut(run)
  biteWithCoins(run)
  settleDough(run)
  kick(run)
  endHops(run)
  calmDown(run)
  flyOn(run)
  shakeJar(run)
  kindle(run)
  scratch(run)
  answer(run)
}
