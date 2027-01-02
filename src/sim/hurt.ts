import { forget } from "./revenge/memory"
import { middleOf } from "@/src/sim/body"
import { type Box, boxOf, type Direction, isClear, overlaps } from "./body"
import { moveOut } from "./candles/lodger"
import { hasLastWord } from "./candles/lastWord"
import { payOf } from "./candles/soreLoser"
import { leaveGlimmer } from "./candles/stubbornStub"
import { CHAMPION_WEIGHT, isAtTrick } from "./champions/champion"
import { leaveReward } from "./champions/crown"
import { flinch } from "./champions/scorn"
import { colorCastle, colorRoom } from "./color"
import { softenByCraft } from "./craft"
import { claimShots, fellerBy, foeBehind } from "./feller"
import { isCrit } from "./finds/crits"
import { findOf } from "./finds/index"
import { gainOf } from "./finds/themes"
import { type Foe, setMood } from "./foes/foe"
import { breakRide } from "./homeward"
import { takesHit } from "./gear/powers"
import { hasSpikes, isStoneAt } from "./grid"
import type { Blow, BlowKind, Harm } from "./heroes/knacks/knack"
import { payOfIdea } from "./ideas"
import { harmOf, lossOf } from "./help"
import { fellHunter } from "./hunter/beaten"
import { isHunter } from "./hunter/hunter"
import { fellLucky } from "./lucky/beaten"
import { windednessOf } from "./foes/outOfBreath"
import { isBentOnIt, isStubborn, STUN_STEPS } from "./foes/stubborn"
import { bearClang, isBrokenOpen, opennessOf, opensFrom } from "./foes/giveWay"
import { healthAfter, isLuckyOne } from "./lucky/lucky"
import { blowStats, startMove } from "./hero"
import {
  changeBlow,
  takesHarm,
  tellFelled,
  tellHit,
  tellHurt,
  tellMet,
} from "./knack"
import { dropGold, scatterGold, spillGold } from "./loot"
import { nextIdIn } from "./room"
import type { ShotLook } from "./shots"
import type { Run } from "./state"
import {
  createFoe,
  harmsOf,
  hurtsByTouch,
  isOutOfIt,
  kindOf,
  natureOf,
} from "./stepFoes"
import { show } from "./tricks/around"
import {
  isMetBy,
  sharpen,
  tellGone,
  tellLanded,
  tellSlipped,
  tellWounded,
} from "./tricks/bought"
import { feed } from "./tricks/honey"
import { isLucky } from "./tricks/luck"
import { softenTrial } from "./trial"
import { beginWay, freeHall } from "./way"
import { batTied, kneels, TAMED } from "./wild/ribbon"

/** After a hit, nothing hurts the hero for this long. */
const SAFE_STEPS = 66
/** The same, for a hit that hasn't stopped it. */
const SHRUG_SAFE_STEPS = 24
/**
 * Whoever the castle itself has caught, with a trap, its furniture or its spikes, has so
 * long to get out of there. Foes don't wait for that.
 */
const LETS_GO_STEPS = 160
const HURT_FREEZE = 9
const LAST_FREEZE = 26
/** Time to get away from what felled it. */
const HATCHED_SAFE_STEPS = 150
const THROW_BACK = 11
const THROW_UP = 10

const SPIKES_DAMAGE = 15

const WARD_FREEZE = 5
/** One hit takes no more than this part of all health, but for what candles add. */
const MOST_AT_ONCE = 0.8
/** A blow at a lord that does less than so much of what it could is seen to do little. */
const DULL = 0.65
const CLANG_FREEZE = 4
/** How far the ring of a lucky blow goes. That of a light one goes half as far. */
export const LUCKY_REACH = 96
const FELL_FREEZE = 8
const FOE_THROW_BACK = 13
const FOE_THROW_UP = 5
const FOE_THROW_HIGH = 11
const SPLIT_APART = 9
const SPLIT_UP = 12
/** From this weight on, blows don't stop a foe. */
const STEADY_WEIGHT = 5

/** Lets the hero get up again where it fell, if it has an egg left. */
const hatch = (run: Run): boolean => {
  const { hero, stats } = run
  if (hero.eggs === 0) return false
  hero.eggs -= 1
  hero.health = Math.ceil(stats.health * stats.eggHealth)
  hero.safeSteps = HATCHED_SAFE_STEPS
  if (stats.shellDamage > 0) hero.owed = [...hero.owed, "shell"]
  run.freeze = LAST_FREEZE
  run.events.push({
    type: "hatch",
    x: hero.x,
    y: hero.y,
    value: hero.health,
  })
  return true
}

const isOfCastle = (by: Harm["by"]) =>
  by === "spikes" || (typeof by === "object" && ("trap" in by || "piece" in by))

const waysOfHarm = (by: Harm["by"]): Run["felledWith"] => {
  if (typeof by !== "object") return null
  if ("shot" in by) return by.shot.look
  if (!("foe" in by)) return null
  return by.foe.mood === "strike" ? "attack" : "touch"
}

/** However many thorny finds there are, they take no more than this part of a hit. */
const MOST_THORNY = 0.6

/** Hits the hero, from the side that `fromX` is on. Tells whether it did. */
export const hurtHero = (
  run: Run,
  damage: number,
  fromX: number,
  by: Harm["by"] = "other",
): boolean => {
  const { hero, stats } = run
  if (run.ending) return false
  const harm: Harm = { damage, fromX, by }
  if (run.finds.has.some((name) => findOf(name).takes?.(run, harm)))
    return false
  if (hero.safeSteps > 0) return false
  if (hero.letGoSteps > 0 && isOfCastle(by)) return false
  if (stats.dashIsSafe && hero.move === "dash") {
    tellSlipped(run, harm)
    return false
  }
  if (isMetBy(run, harm)) return false
  // Whatever becomes of the hit, nobody gets away in the middle of one.
  breakRide(run)
  if (takesHarm(run, harm)) return true
  hero.safeSteps = SAFE_STEPS
  if (isOfCastle(by)) hero.letGoSteps = LETS_GO_STEPS
  if (hero.moths > 0) {
    hero.moths -= 1
    run.freeze = WARD_FREEZE
    run.events.push({ type: "moth", x: hero.x, y: hero.y - hero.height / 2 })
    return true
  }
  if (takesHit(run)) {
    run.freeze = Math.max(run.freeze, WARD_FREEZE)
    return true
  }
  // The stone that a knack turns is swung as well.
  const isSwinging = hero.move === "swing" || hero.move === "knack"
  const { steadiness } = blowStats(hero, stats)
  const isSteady = steadiness > 0 && isSwinging
  const steady = isSteady ? damage * Math.max(0, 1 - steadiness) : damage
  // No foe or trap fells a hero who is unhurt, however weak the family begins.
  const whole = steady * stats.harm * stats.tender
  const most = by === "other" ? Infinity : stats.health * MOST_AT_ONCE
  const softened = softenByCraft(run, Math.min(whole, most))
  const thorny = Math.min(MOST_THORNY, gainOf(run, "thorns"))
  const taken = harmOf(run, softened) * (1 - thorny)
  const lost = by === "other" ? taken : softenTrial(run, taken)
  const before = hero.health
  const isMerciful = typeof by === "object" && "trap" in by && by.isMerciful
  const isSpared = isMerciful || run.cannotFall
  hero.health = Math.max(isSpared ? Math.min(1, before) : 0, before - lost)
  dropGold(run, stats.goldDropped)
  const isBusy = isSwinging || hero.move === "dash" || hero.move === "plunge"
  if (isBusy && damage <= stats.poise) {
    // It isn't thrown clear, so it may soon be hit again.
    hero.safeSteps = SHRUG_SAFE_STEPS
  } else if (!isSteady) {
    hero.vx = ((hero.x < fromX ? -1 : 1) * THROW_BACK) / stats.weight
    hero.vy = -THROW_UP / stats.weight
    hero.isJumping = false
    hero.streak = 0
    startMove(hero, "hurt")
  }
  hero.isStung = true
  run.freeze = HURT_FREEZE
  run.events.push({
    type: "heroHurt",
    x: hero.x,
    y: hero.y,
    damage: lost,
    foe: foeBehind(run, by)?.id,
    by: fellerBy(by),
    ...(typeof by === "object" && "shot" in by && { shot: by.shot.look }),
  })
  for (const name of ["quiltedVest", "ironPetticoat"] as const) {
    const level = run.levels[name] ?? 0
    if (level > 0) show(run, name, "softens", middleOf(hero), level)
  }
  tellHurt(run, harm)
  tellWounded(run, before - hero.health)
  if (hero.health === 0 && !hatch(run)) {
    run.ending = "fallen"
    run.felledBy = fellerBy(by)
    run.felledWith = waysOfHarm(by)
    run.freeze = LAST_FREEZE
  }
  return true
}

/** Leaves the smaller foes that a foe falls apart into, if it does. */
const split = (run: Run, foe: Foe, direction: Direction) => {
  const { splitsInto } = kindOf(foe.kind)
  if (!splitsInto) return
  const { kind, count } = splitsInto
  const room = run.rooms[run.at]
  const firstId = nextIdIn(room)
  for (let i = 0; i < count; i += 1) {
    const part = createFoe(kind, firstId + i, foe.x, foe.y - foe.height / 3)
    // They go back to where the whole was at home, which is clear of the doors.
    const apart = (foe.width - part.width) / Math.max(1, count - 1)
    part.homeX = foe.homeX - (foe.width - part.width) / 2 + i * apart
    part.homeY = foe.homeY
    // Beside a slope or a wall there isn't always room for all of them next to each other.
    const home = { ...part, x: part.homeX, y: part.homeY }
    const isUnder = isStoneAt(room.grid, home.x, home.y - 1)
    if (isUnder || !isClear(home, room.grid)) part.homeX = foe.homeX
    part.vx = direction * (i + 1) * SPLIT_APART
    part.vy = -SPLIT_UP
    part.stunSteps = STUN_STEPS
    // The swing that felled the whole doesn't hurt the parts as well, nor do
    // they hurt the hero before they have landed.
    part.safeSteps = STUN_STEPS
    room.foes.push(part)
  }
  room.lostFoes += count
}

/** A foe has no health left. */
const fell = (run: Run, foe: Foe, direction: Direction) => {
  if (isHunter(foe)) {
    fellHunter(run, foe)
    return
  }
  if (isLuckyOne(foe)) {
    fellLucky(run, foe)
    return
  }
  if (kneels(run, foe)) return
  if (hasLastWord(run, foe)) return
  if (!foe.reign && !foe.isCopy && !foe.isAsleep && foe.strikes === 0) {
    kindOf(foe.kind).lastAct?.(foe, run)
    claimShots(run, [foe])
  }
  const { x } = foe
  const y = foe.y - foe.height / 2
  const room = run.rooms[run.at]
  const { gold, isBoss } = kindOf(foe.kind)
  // Soup is no part of who holds a room: see `candles/secondHelping.ts`.
  if (foe.kind !== "tureen") room.fallen.push({ x, y })
  split(run, foe, direction)
  if (!foe.isCopy) leaveGlimmer(run, foe)
  colorRoom(room)
  room.foes = room.foes.filter((other) => other !== foe)
  if (!foe.isCopy) {
    const { health } = run.hero
    feed(run, run.stats.healthPerFoe)
    if (run.hero.health > health) {
      const fed = run.hero.health - health
      show(run, "honeyThimble", "feeds", middleOf(run.hero), fed)
    }
  }
  if (isBoss) {
    const lords = room.foes.filter(({ kind }) => kindOf(kind).isBoss)
    // The blow that felled this one doesn't fell another as well, not even if they
    // have shared it.
    for (const lord of lords) {
      lord.safeSteps = STUN_STEPS
      lord.health = Math.max(lord.health, 1)
    }
    if (lords.length === 0) forget(run, foe.kind)
    if (lords.length === 0 && kindOf(foe.kind).isSecret) freeHall(run)
    else if (lords.length === 0 && run.at === run.castle.lodger) moveOut(run)
    else if (lords.length === 0 && run.part < run.last) beginWay(run)
    else if (lords.length === 0) {
      run.ending = "won"
      colorCastle(run)
    }
  }
  run.freeze = Math.max(run.freeze, FELL_FREEZE)
  const rank = foe.reign ? "champion" : foe.isCopy ? "copy" : undefined
  run.events.push({ type: "foeFell", x, y, kind: foe.kind, direction, rank })
  tellFelled(run, foe)
  if (!foe.isCopy) tellGone(run, foe)
  if (!foe.isCopy) spillGold(run, payOf(foe, gold) * payOfIdea(run), x, y)
  scatterGold(run, foe.purse, x, y)
  if (foe.reign) leaveReward(run, foe)
}

type HurtOptions = Readonly<{
  /** If it isn't said, it is nothing that a knack should hear of. */
  kind?: BlowKind
  /** How hard it throws the foe back, if not as the weapon does. */
  push?: number
  /** It neither moves the foe nor stops what it is doing. */
  isLight?: boolean
  /** It comes from below, and throws the foe up. */
  isHigh?: boolean
  /** Neither a guard nor a ward stops it. */
  isMighty?: boolean
  /** What flew into it, if that was it. */
  look?: ShotLook
  /** Where it lands, if that isn't right in front of the hero. */
  at?: Box
}>

/** Whether nothing guards against this blow, as the hero has taken its time. */
const isMeant = ({ hero, stats }: Run, kind: BlowKind) =>
  stats.isMeant &&
  hero.meantSteps > 0 &&
  (kind === "swing" || kind === "throw" || kind === "plunge")

/** Hits a foe, and throws it this way, unless something keeps it from harm. */
export const hurtFoe = (
  run: Run,
  foe: Foe,
  damage: number,
  direction: Direction,
  {
    kind = "find",
    push = blowStats(run.hero, run.stats).push,
    isLight = false,
    isHigh = false,
    isMighty = false,
    look,
    at,
  }: HurtOptions = {},
) => {
  // Nor does a fallen hero win by what it still has in the air.
  if (foe.safeSteps > 0 || run.ending === "fallen") return
  if (foe.isTied && batTied(run, foe, direction, kind)) return
  const blow: Blow = {
    foe,
    kind,
    damage,
    direction,
    push: 1,
    isMighty: isMighty || isMeant(run, kind),
    isLight,
    at,
  }
  changeBlow(run, blow)
  sharpen(run, blow)
  land(run, blow, push, isHigh)
  if (foe.health > 0) {
    natureOf(foe).feels?.(foe, run, { kind, direction, look })
  }
}

/** What nothing stuns is left alone for so long by a thing that has just hit it. */
const SPARED_STEPS = 40

/**
 * Hits a foe with something that goes on by itself, and would meet it in each step. A
 * foe that reels from it isn't hit again, and nor is one too heavy to reel, for a while.
 */
export const bumpFoe = (...hit: Parameters<typeof hurtFoe>): boolean => {
  const [, foe] = hit
  if (foe.stunSteps > 0 || foe.sparedSteps > 0) return false
  hurtFoe(...hit)
  if (foe.stunSteps === 0) foe.sparedSteps = SPARED_STEPS
  return true
}

const land = (run: Run, blow: Blow, usualPush: number, isHigh: boolean) => {
  const { foe, kind, direction, isMighty, isLight, isPiercing } = blow
  const push = usualPush * blow.push
  const { x } = foe
  const y = foe.y - foe.height / 2
  const { weight, guards, yields, isStone, softness, opening, onHit, counter } =
    natureOf(foe)
  const isAnswer = !!counter?.isMet(foe, kind, isMighty)
  const isOpen = foe.heldSteps > 0 || isBrokenOpen(foe)
  // The lucky one is too frightened to think of its guard.
  const isGuarding = !isMighty && !isAnswer && !isOpen && !isLuckyOne(foe)
  if (isGuarding && !isPiercing && guards?.(foe, run, direction)) {
    run.freeze = Math.max(run.freeze, CLANG_FREEZE)
    const edge = x - (direction * foe.width) / 2
    const opens = opensFrom(foe, run, direction)
    run.events.push({
      type: "clang",
      x: edge,
      y,
      direction,
      foe: foe.id,
      opens,
    })
    if (kind !== "find") bearClang(foe, run)
    return
  }
  if (foe.isWarded) {
    foe.isWarded = false
    run.freeze = Math.max(run.freeze, WARD_FREEZE)
    run.events.push({ type: "wardBroke", x, y })
    if (!isMighty) return
  }
  const isHard = isGuarding || !!isStone
  const through = (isHard && yields?.(foe, kind)) || 1
  const isMuffled = through < 1
  const isTwice = isLucky(run, blow)
  const force = kind === "find" ? 1 : run.finds.force
  const soft =
    (softness?.(foe) ?? 1) * through * opennessOf(foe) * windednessOf(foe)
  const isDull = !!opening && soft < DULL
  const isBig = isCrit(run, blow) || isTwice
  const crit = isBig ? run.finds.crit.harm : 1
  const dealt = blow.damage * run.odd.blow * force * soft * crit
  foe.health = healthAfter(foe, lossOf(run, dealt))
  foe.isNicked = true
  if (!isAtTrick(foe) && !isLight) {
    const heft = foe.reign ? weight * CHAMPION_WEIGHT : weight
    foe.vx = (direction * FOE_THROW_BACK * push) / heft
    // From below it is thrown up, but not again until it has come down.
    const isUp = !foe.isGrounded && !natureOf(foe).flies
    if (!isHigh || weight >= STEADY_WEIGHT) foe.vy = -FOE_THROW_UP / heft
    else if (!isUp) foe.vy = -FOE_THROW_HIGH / heft
  }
  run.freeze = Math.max(run.freeze, blowStats(run.hero, run.stats).hitFreeze)
  const canReel = weight < STEADY_WEIGHT && !isAtTrick(foe) && !isLight
  const isBorne = canReel && isBentOnIt(foe)
  run.events.push({
    type: "foeHit",
    x,
    y,
    foe: foe.id,
    damage: dealt,
    direction,
    by: kind,
    ...(isMuffled && { isMuffled }),
    ...(isDull && { isDull }),
    ...(isBorne && { isBorne }),
    ...(isLight && { isLight }),
    ...(isBig && { isCrit: true }),
  })
  if (isTwice) {
    const reach = isLight ? LUCKY_REACH / 2 : LUCKY_REACH
    show(run, "luckyPenny", "lucky", middleOf(foe), reach)
  }
  if (!isAtTrick(foe)) onHit?.(foe, run, direction)
  const isKept = isAtTrick(foe) || isBentOnIt(foe)
  if (weight < STEADY_WEIGHT && !isKept && !isLight) {
    // One that is stunned for longer already stays so.
    if (foe.reign) flinch(foe, run)
    else {
      foe.reeled += Math.max(0, STUN_STEPS - foe.stunSteps)
      foe.stunSteps = Math.max(foe.stunSteps, STUN_STEPS)
      setMood(foe, "idle")
      // That was the last one it reels from.
      if (foe.health > 0 && isStubborn(foe))
        run.events.push({
          type: "stubborn",
          x,
          y: y - foe.height / 2,
          foe: foe.id,
        })
    }
  }
  tellHit(run, blow)
  tellLanded(run, blow)
  if (foe.health <= 0) {
    fell(run, foe, direction)
    return
  }
  if (isAnswer) counter?.answer(foe, run, kind, blow.at)
}

/** Even in the iron of a lord there is a gap for something so small. */
const LEAST_STING = 0.35

/**
 * Takes a little from a foe that hardly notices, whatever it guards itself with. Only
 * a lord whom blows hardly reach just now is hardly reached by this either.
 * Tells whether it could.
 */
export const stingFoe = (run: Run, foe: Foe, damage: number): boolean => {
  if (foe.safeSteps > 0 || foe.isWarded || foe.isTied) return false
  const { isBoss, yields, isOutOfReach } = natureOf(foe)
  if (isOutOfReach?.(foe)) return false
  const through = (isBoss && yields?.(foe, "knack")) || 1
  foe.health = healthAfter(
    foe,
    lossOf(run, damage * Math.max(LEAST_STING, through)),
  )
  if (foe.health <= 0) fell(run, foe, foe.x < run.hero.x ? -1 : 1)
  return true
}

/** Takes a part of the hero's gold, which the foe then has on it. */
const fine = (run: Run, foe: Foe, part: number) => {
  const { x, y, height } = run.hero
  const value = Math.ceil(run.gold * part)
  // Most take only once, so that they can be chased.
  if (value === 0 || (foe.purse > 0 && !kindOf(foe.kind).isGreedy)) return
  run.gold -= value
  foe.purse += value
  setMood(foe, "idle")
  run.events.push({ type: "fine", x, y: y - height, value })
}

export const touchFoes = (run: Run) => {
  const box = boxOf(run.hero)
  for (const foe of run.rooms[run.at].foes) {
    if (!harmsOf(foe).some((harm) => overlaps(box, harm))) continue
    const { touch, steals, isBoss, hasOwnTouch } = natureOf(foe)
    if (!hurtsByTouch(foe)) {
      if (!isBoss && !isOutOfIt(foe)) tellMet(run, foe)
      continue
    }
    if (hasOwnTouch) continue
    const { health } = run.hero
    hurtHero(run, foe.isTied ? touch * TAMED : touch, foe.x, { foe })
    // A hit that a moth took for the hero costs it no gold. Nor does its last:
    // that gold is for its heirs.
    const isHurt = run.hero.health < health && !run.ending
    if (steals && isHurt) fine(run, foe, steals)
  }
}

export const touchSpikes = (run: Run) => {
  const { hero } = run
  const { left, right } = boxOf(hero)
  if (run.rooms[run.at].isHigh) return
  if (hasSpikes(run.rooms[run.at].grid, left, right, hero.y - 1)) {
    hurtHero(run, SPIKES_DAMAGE, hero.x + hero.facing, "spikes")
  }
}
