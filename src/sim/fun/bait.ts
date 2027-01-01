import { foldUp, isBat, takeOwnShape } from "@/src/sim/foes/vespergilt"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { setHoard } from "@/src/sim/hunter/hoard"
import { type Hunter, hunterOf } from "@/src/sim/hunter/hunter"
import { scatterGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { type Fun, say, tell } from "./fun"

/*
 * A handful for the bat. Whoever kneels lets some gold fall, and the hunter can't leave
 * it there: it has to be counted. Meanwhile one gets away, or hits it. Then it has lost
 * count, and begins anew. Only so often, though.
 */

export type Bait = {
  room: number
  x: number
  y: number
  gold: number
  /** How many handfuls it is: each takes as long to count. */
  handfuls: number
  /** The hero has been away from it, and may pick it up again. */
  isLeft: boolean
  /** How far it has been counted, in steps, or null before that. */
  counted: number | null
  /** How often the count was lost, and how healthy the hunter was before that. */
  slips: number
  health: number
}

/** One kneels for so long before the first handful, and then for each one more. */
const KNEELS = 26
const HANDFUL_EVERY = 24
/** Such a part of the purse is a handful, and never less than this. */
const HANDFUL = 0.1
const LEAST = 8
/** All of a heap is no further apart than this. */
const HEAP_WITHIN = 110
const MOST_HANDFULS = 5
export const COUNTS_HANDFUL = 95
/** From so near it can count. */
const AT_HEAP = 46
const PICKED_WITHIN = 46
const LEFT_AT = 150
/** It lets so many blows put it out, and one less each time that it has been had. */
const PATIENCE = 3
const BEGINS_ANEW = 36

const LOST = ["...where was I?", "One. Two. No. One.", "Do you MIND?"]

const isHere = (run: Run, bait: Bait | null): bait is Bait =>
  bait !== null && bait.room === run.at

const isKneeling = ({ hero, homeward, folk, finds }: Run) =>
  hero.held.down &&
  !hero.held.left &&
  !hero.held.right &&
  hero.isGrounded &&
  hero.move === "free" &&
  !homeward.ride &&
  !folk.talk &&
  !finds.offer

const letFall = (run: Run, fun: Fun) => {
  const { hero } = run
  const old = fun.bait
  if (old && (!isHere(run, old) || old.counted !== null)) return
  const isSame = old && Math.hypot(old.x - hero.x, old.y - hero.y) < HEAP_WITHIN
  if (old && (!isSame || old.handfuls >= MOST_HANDFULS)) return
  const gold = Math.min(
    run.gold,
    Math.max(LEAST, Math.ceil((run.gold + (old?.gold ?? 0)) * HANDFUL)),
  )
  if (gold === 0) return
  run.gold -= gold
  tell(run, "drops")
  if (old) {
    old.gold += gold
    old.handfuls += 1
    return
  }
  fun.bait = {
    room: run.at,
    x: hero.x,
    y: hero.y,
    gold,
    handfuls: 1,
    isLeft: false,
    counted: null,
    slips: 0,
    health: 0,
  }
}

/** All of it goes where the rest of the family's gold is. */
const swallow = (run: Run, fun: Fun, { gold }: Bait) => {
  setHoard(run, { ...run.hoard, gold: run.hoard.gold + gold })
  fun.bait = null
  fun.had += 1
  tell(run, "fed", run.hunter?.foe)
}

/** It has been paid, and nobody is there any more. */
const goesHome = (hunter: Hunter) => {
  Object.assign(hunter, {
    mood: "prowls",
    steps: 0,
    appetite: 0,
    isCalled: false,
    lost: 0,
    to: null,
    hasSeen: false,
  })
}

/** What is counted by now: one sees it over its head. */
export const countOf = ({ gold, counted, handfuls }: Bait): number =>
  Math.floor((gold * (counted ?? 0)) / (handfuls * COUNTS_HANDFUL))

export const stepBait = (run: Run, fun: Fun) => {
  fun.kneels = isKneeling(run) ? fun.kneels + 1 : 0
  const { kneels } = fun
  if (!hunterOf(run) && !fun.bait) return
  const isTime = kneels >= KNEELS && (kneels - KNEELS) % HANDFUL_EVERY === 0
  if (isTime && hunterOf(run)) letFall(run, fun)
  const { bait } = fun
  const hunter = hunterOf(run)
  if (!bait) return
  if (isHere(run, bait) && bait.counted === null) {
    const far = Math.hypot(bait.x - run.hero.x, bait.y - run.hero.y)
    if (far > LEFT_AT) bait.isLeft = true
    const isHunted = hunter?.mood === "hunts" && hunter.room === run.at
    if (bait.isLeft && far < PICKED_WITHIN && !isHunted) {
      scatterGold(run, bait.gold, bait.x, bait.y - 20, { force: 0.5 })
      fun.bait = null
    }
    return
  }
  // The hero is gone, and it has all the time in the world.
  if (hunter && hunter.room === bait.room && !isHere(run, bait)) {
    swallow(run, fun, bait)
    goesHome(hunter)
  }
}

/** It has been put out once too often, and throws the coins after the hero. */
const rage = (run: Run, fun: Fun, foe: Foe, bait: Bait) => {
  scatterGold(run, bait.gold, bait.x, bait.y - 30, { force: 1.2 })
  fun.bait = null
  fun.had += 1
  foe.attack = "stands"
  foe.solo = "purse"
  setMood(foe, "idle")
  say(fun, "hunter", fun.had > 1 ? "NOT AGAIN." : "KEEP IT, THEN!", 100)
  tell(run, "furious", foe)
}

/** Has it go for a heap of gold, if there is one. Tells whether it is busy with it. */
export const goesForBait = (run: Run, foe: Foe): boolean => {
  const { fun, hunter } = run
  const bait = fun?.bait ?? null
  if (!fun || !hunter || hunter.isBeaten || !isHere(run, bait)) return false
  if (run.ending || hunter.mood !== "hunts") return false
  if (bait.counted === null) {
    // What it has begun it does.
    const isBusy =
      !isBat(foe) && (foe.mood === "strike" || foe.mood === "windup")
    if (isBusy && foe.attack !== "dons") return false
    if (!isBat(foe)) foldUp(foe)
    foe.attack = ""
    const middle = { x: foe.x, y: foe.y - foe.height / 2 }
    const to = { x: bait.x, y: bait.y - 50 }
    if (Math.hypot(middle.x - to.x, middle.y - to.y) > AT_HEAP) {
      foe.hunt = { to, mayTurn: false, hunger: 1 }
      return false
    }
    takeOwnShape(foe, run.rooms[run.at].grid)
    Object.assign(foe, { attack: "counts", vx: 0, vy: 0 })
    setMood(foe, "rest")
    Object.assign(bait, { counted: 0, health: foe.health })
    tell(run, "counts", foe)
    return true
  }
  foe.vx = 0
  foe.vy = 0
  foe.attack = "counts"
  foe.mood = "rest"
  hunter.idle = 0
  hunter.lost = 0
  const isHit = foe.health < bait.health
  bait.health = foe.health
  // However fast one strikes, it has to have begun anew before it loses count again.
  if (isHit && (bait.slips === 0 || bait.counted > BEGINS_ANEW)) {
    bait.slips += 1
    if (bait.slips > Math.max(1, PATIENCE - fun.had)) {
      rage(run, fun, foe, bait)
      return true
    }
    say(fun, "hunter", LOST[Math.min(LOST.length, bait.slips) - 1], 55)
    tell(run, "loses count", foe)
    bait.counted = 0
  }
  bait.counted += 1
  const before = Math.floor((bait.counted - 1) / 12)
  if (Math.floor(bait.counted / 12) > before) tell(run, "counts", foe)
  if (bait.counted < bait.handfuls * COUNTS_HANDFUL) return true
  const { gold } = bait
  swallow(run, fun, bait)
  say(fun, "hunter", `${gold}. And the rest?`, 100)
  foldUp(foe)
  return true
}
