import { sinOf } from "@/src/sim/angles"
import { NO_WAY_BACK } from "@/src/sim/doors"
import { CELL, SCREEN_HEIGHT, SCREEN_WIDTH } from "@/src/sim/grid"
import { scatterGold } from "@/src/sim/loot"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { draw } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { isHere } from "@/src/sim/hunter/hunter"
import { isWon } from "@/src/sim/room"
import { createFoe, kindOf } from "@/src/sim/stepFoes"
import { goAlong, isInLeap } from "./follow"
import type { Luck } from "./luck"
import { type Lucky, type LuckyMood, luckyHere, type Saying } from "./lucky"
import {
  doorToComeBy,
  inside,
  isFit,
  lastStand,
  meetingPlace,
  netIn,
  standUp,
  wayOut,
  lapRound,
} from "./rooms"
import { type Spot, WALK_STEPS, waysFrom } from "./ways"

/*
 * Leads the lucky one through the castle: it struts, sees the face of the family again,
 * gasps, and runs until it has no breath left. Then it fights as its kind does.
 */

/** A number that nobody else in a room has, nor whoever comes after the last of them. */
const ID = 99_990
/** It has so much more health than others of its kind, and at least so much. */
const TOUGHER = 2
const LEAST_HEALTH = 70
/** It walks in on a hero who has been in a quiet room for so long. */
const COMES_BY_AFTER = 50
/** It has saved some itself, or nothing would fall out of it after a poor ringer. */
const LEAST_GOLD = 30

const STRUTS = 75
/** From so near it is noticed sooner, but not before it was seen itself. */
const NOTICES = 5 * CELL
const NOTICES_AFTER = 24
const GASPS = 52
const PANTS = 64

const BREATH = 10 * STEPS_PER_SECOND
const DOORS = 1
const CROWDS = 1
/** What a blow takes of its breath, and so much faster it is for a moment after it. */
const BLOW_TAKES = 4 * STEPS_PER_SECOND
const BLOW = 0.04
const SPURT = 1.35
const SPURT_STEPS = 45
const SAFE_STEPS = 40

/** How fast it is beside the hero, when that is near and when it is far. */
const FASTER = 1.12
const SLOWER = 0.7
const NEAR = 3 * CELL
const FAR = 9 * CELL
/** It stops and looks back when the hero is further away, until it is so near again. */
const TOO_FAR = 12 * CELL
const COMES_BACK = 8 * CELL
/** It gives up only where the hero can see it. */
const GIVES_UP = 10 * CELL
/** In the next room it runs so many steps on, and waits there until the hero comes. */
const LEAD = 60

const STUMBLES = { least: 4 * STEPS_PER_SECOND, more: 3 * STEPS_PER_SECOND }
const DOWN = 34
/** It loses this part of all its gold at a blow, and as it stumbles or goes. */
const SPILLS = { blow: 0.08, stumble: 0.05, door: 0.04, run: 0.01 }
const DROPS_EVERY = 50
const SHOUTS_EVERY = 6 * STEPS_PER_SECOND
const MOST_SHOUTS = 4
const BREATHER = 0.5

const BLIND = 100
const STAGGERS = 2.4
/** How high over the floor those fly along who don't walk. */
const HOVERS = 30
const KINDS_OF_WORDS = 1000

export const placeLucky = (
  run: Run,
  { kind, hats, gold: taken, isClaim }: Luck,
  before?: Lucky | null,
) => {
  if (before?.mood === "beaten") {
    // Its hat comes along, and what lies about of its gold isn't forgotten.
    run.lucky = before
    return
  }
  if (!kind || hats.length === 0) return
  const gold = before ? taken : Math.max(LEAST_GOLD, taken)
  const foe = createFoe(kind, ID, 0, 0)
  const whole = Math.max(LEAST_HEALTH, foe.health * TOUGHER)
  foe.health = before?.foe.health ?? whole
  foe.luck = "runs"
  run.lucky = {
    foe,
    room: -1,
    mood: "hides",
    steps: 0,
    hats,
    isClaim,
    gold,
    had: before?.had ?? gold,
    due: before?.due ?? taken,
    random: (run.random ^ 0x1c_4e_55) >>> 0,
    meetings: before?.meetings ?? 0,
    breath: BREATH,
    doors: DOORS,
    crowds: CROWDS,
    trail: [],
    path: [],
    from: { x: 0, y: 0 },
    done: 0,
    door: null,
    downSteps: 0,
    waitSteps: 0,
    spurtSteps: 0,
    sureSteps: STUMBLES.least,
    isSpent: false,
    health: foe.health,
    whole,
    slips: before?.slips ?? 0,
    blindSteps: 0,
    says: null,
  }
}

const setMood = (lucky: Lucky, mood: LuckyMood) =>
  Object.assign(lucky, { mood, steps: 0 })

const say = (run: Run, lucky: Lucky, what: Saying, at: Spot = lucky.foe) => {
  const pick = draw(lucky, KINDS_OF_WORDS)
  lucky.says = { what, pick, step: run.step }
  run.events.push({ type: "lucky", what, x: at.x, y: at.y, pick })
}

/** Some of the gold falls out of it, if it has any left to speak of. */
const spill = (run: Run, lucky: Lucky, part: number) => {
  const gold = Math.min(lucky.gold, Math.ceil(lucky.had * part))
  // Most of it is for who beats it.
  if (lucky.gold - gold < lucky.had / 2) return
  lucky.gold -= gold
  const { x, y, height } = lucky.foe
  scatterGold(run, gold, x, y - height / 2, {
    most: 5,
    force: 0.6,
    isLuckys: true,
  })
}

/** Puts it somewhere, as one sees it in this step. */
const putAt = ({ foe }: Lucky, { x, y }: Spot, isNew = false) => {
  const up = kindOf(foe.kind).flies ? HOVERS : 0
  const [wasX, wasY] = isNew ? [x, y - up] : [foe.x, foe.y]
  Object.assign(foe, { wasX, wasY, x, y: y - up })
  Object.assign(foe, { vx: foe.x - wasX, vy: foe.y - wasY })
}

const leaveRoom = (run: Run, { foe, room }: Lucky) => {
  const here = run.rooms[room]
  if (here) here.foes = here.foes.filter((one) => one !== foe)
}

/** Nobody knows where it is, and it gets its breath back. */
const hide = (run: Run, lucky: Lucky) => {
  leaveRoom(run, lucky)
  setMood(lucky, "hides")
  const left = lucky.room
  Object.assign(lucky, {
    room: run.at,
    breath: Math.max(lucky.breath, BREATH * BREATHER),
    doors: Math.max(lucky.doors, 1),
    crowds: Math.max(lucky.crowds, 1),
    trail: [left],
    path: [],
    blindSteps: 0,
    isSpent: false,
  })
  lucky.foe.luck = "runs"
}

/** Makes up its mind where to run from where it is. */
const plan = (run: Run, lucky: Lucky) => {
  const hero = lucky.room === run.at ? run.hero : null
  const ways = waysFrom(netIn(run, lucky.room), lucky.from)
  lucky.isSpent = lucky.breath <= 0
  const way = lucky.isSpent
    ? lastStand(run, lucky, ways, hero)
    : (lucky.doors > 0 && wayOut(run, lucky, ways, hero)) ||
      lapRound(ways, hero ?? lucky.from)
  Object.assign(lucky, { path: way.path, door: way.door, done: 0 })
}

/** The hero comes into a room in which it may be met. */
const meet = (run: Run, lucky: Lucky) => {
  const room = run.at
  lucky.room = room
  lucky.steps = 0
  if (lucky.trail.at(-1) === room || !isFit(run, room)) return
  const spot = meetingPlace(run, netIn(run, room))
  if (spot) appear(run, lucky, spot)
}

/** It walks in on the hero, where that one is done with all others. */
const comeBy = (run: Run, lucky: Lucky) => {
  const room = run.rooms[run.at]
  const isQuiet = isWon(room) && isFit(run, run.at) && !isHere(run)
  if (!isQuiet) lucky.steps = 0
  if (lucky.steps !== COMES_BY_AFTER) return
  const door = doorToComeBy(run)
  if (door !== null) appear(run, lucky, inside(room.doors[door]))
}

const appear = (run: Run, lucky: Lucky, spot: Spot) => {
  const room = run.at
  lucky.from = spot
  lucky.foe.facing = spot.x < run.hero.x ? -1 : 1
  putAt(lucky, spot, true)
  run.rooms[room].foes.push(lucky.foe)
  setMood(lucky, "struts")
  say(run, lucky, "struts")
}

const strut = (run: Run, lucky: Lucky) => {
  const { foe, from, steps } = lucky
  const aside = sinOf(steps / 14) * 0.6 * CELL
  putAt(lucky, { x: from.x + aside, y: from.y })
  if (foe.vx !== 0) foe.facing = foe.vx < 0 ? -1 : 1
  const { hero } = run
  const far = Math.hypot(hero.x - foe.x, hero.y - foe.y)
  const isNoticed = far < NOTICES && steps > NOTICES_AFTER
  const isHit = foe.health < lucky.health
  if (steps < STRUTS && !isNoticed && !isHit) return
  setMood(lucky, "gasps")
  say(run, lucky, lucky.meetings === 0 ? "gasps" : "again")
  lucky.meetings += 1
  lucky.from = { x: foe.x, y: from.y }
}

const gasp = (run: Run, lucky: Lucky) => {
  const { foe, from, steps } = lucky
  foe.safeSteps = 2
  foe.facing = run.hero.x < foe.x ? -1 : 1
  const up = Math.max(0, sinOf((steps / 16) * Math.PI)) * (steps < 16 ? 26 : 0)
  putAt(lucky, { x: from.x, y: from.y - up })
  if (steps < GASPS) return
  setMood(lucky, "flees")
  plan(run, lucky)
}

/** Out by its door, and into the next room with all that it has. */
const goOut = (run: Run, lucky: Lucky, door: number) => {
  const { to, by } = run.castle.rooms[lucky.room].exits[door]
  const isSeen = lucky.room === run.at
  if (isSeen) say(run, lucky, "runs")
  leaveRoom(run, lucky)
  const back = run.castle.rooms[to].exits.findIndex((exit) => exit.door === by)
  lucky.trail = [...lucky.trail, lucky.room]
  lucky.room = to
  lucky.doors -= 1
  const { foes, doors } = run.rooms[to]
  if (foes.length > 0) lucky.crowds -= 1
  lucky.steps = 0
  lucky.from = inside(doors[back])
  putAt(lucky, lucky.from, true)
  plan(run, lucky)
  // The hero was there before it.
  if (to === run.at) run.rooms[to].foes.push(lucky.foe)
}

const giveUp = (run: Run, lucky: Lucky) => {
  setMood(lucky, "pants")
  standUp(run, lucky)
  lucky.health = lucky.foe.health
  lucky.foe.facing = run.hero.x < lucky.foe.x ? -1 : 1
  say(run, lucky, "cornered")
}

/** Where its feet are, while it stays there. */
const whereIs = ({ foe }: Lucky): Spot => ({
  x: foe.x,
  y: foe.y + (kindOf(foe.kind).flies ? HOVERS : 0),
})

/** How far away it is for the eye: what is above or below is sooner out of sight. */
const farFrom = ({ hero }: Run, { foe }: Lucky): number =>
  Math.hypot(hero.x - foe.x, (hero.y - foe.y) * (SCREEN_WIDTH / SCREEN_HEIGHT))

/** How fast it runs now: it stays ahead, but in sight. */
const paceOf = (run: Run, lucky: Lucky): number => {
  const { spurtSteps } = lucky
  const far = farFrom(run, lucky)
  const part = Math.max(0, Math.min(1, (far - NEAR) / (FAR - NEAR)))
  const spurt = spurtSteps > 0 ? SPURT : 1
  const speed = run.stats.speed * (FASTER + (SLOWER - FASTER) * part) * spurt
  return (speed * WALK_STEPS) / CELL
}

/** Whether it stands and looks back, as the hero has fallen behind. */
const isWaiting = (run: Run, lucky: Lucky): boolean => {
  const { waitSteps } = lucky
  const far = farFrom(run, lucky)
  if (lucky.path.length === 0) return lucky.isSpent && far > GIVES_UP
  if (waitSteps > 0) return far > COMES_BACK
  return far > TOO_FAR && !lucky.path[0]?.isLeap
}

const flee = (run: Run, lucky: Lucky) => {
  const { foe } = lucky
  const { grid } = run.rooms[run.at]
  lucky.breath -= 1
  lucky.spurtSteps = Math.max(0, lucky.spurtSteps - 1)
  const lost = lucky.health - foe.health
  lucky.health = foe.health
  // What only nips at it is no blow.
  if (lost > foe.health * BLOW) {
    lucky.breath -= BLOW_TAKES
    lucky.spurtSteps = SPURT_STEPS
    lucky.downSteps = 0
    foe.safeSteps = SAFE_STEPS
    spill(run, lucky, SPILLS.blow)
    say(run, lucky, "ouch")
  }
  if (lucky.downSteps > 0) {
    lucky.downSteps -= 1
    putAt(lucky, whereIs(lucky))
    return
  }
  if (isWaiting(run, lucky)) {
    if (lucky.waitSteps % SHOUTS_EVERY === SHOUTS_EVERY / 6)
      say(run, lucky, "waits")
    lucky.waitSteps += 1
    // Who stands gets no more out of breath.
    lucky.breath += 1
    foe.facing = run.hero.x < foe.x ? -1 : 1
    putAt(lucky, whereIs(lucky))
    return
  }
  lucky.waitSteps = 0
  const hops = lucky.path.length
  const spot = goAlong(lucky, grid, paceOf(run, lucky))
  putAt(lucky, spot)
  if (Math.abs(foe.vx) > 0.5) foe.facing = foe.vx < 0 ? -1 : 1
  foe.isGrounded = !isInLeap(lucky)
  if (lucky.steps % DROPS_EVERY === 0) spill(run, lucky, SPILLS.run)
  const [next] = lucky.path
  if (!next) {
    if (lucky.door !== null) {
      spill(run, lucky, SPILLS.door)
      goOut(run, lucky, lucky.door)
    } else if (!lucky.isSpent) plan(run, lucky)
    else if (!isWaiting(run, lucky)) giveUp(run, lucky)
    return
  }
  // All else it does only where it has come down on its feet.
  lucky.sureSteps -= 1
  if (lucky.path.length === hops) return
  if (lucky.breath <= 0 && !lucky.isSpent) plan(run, lucky)
  const isOver = lucky.spurtSteps === 0 && !next.isLeap && !lucky.isSpent
  if (lucky.sureSteps > 0 || !isOver) return
  lucky.sureSteps = STUMBLES.least + draw(lucky, STUMBLES.more)
  lucky.downSteps = DOWN
  spill(run, lucky, SPILLS.stumble)
  say(run, lucky, "stumbles")
}

/** It gets its breath back, and then it is a foe as any other, or nearly. */
const pant = (lucky: Lucky) => {
  lucky.foe.dazedSteps = 2
  // Nobody hits one that has just given up.
  lucky.foe.safeSteps = 2
  if (lucky.steps >= PANTS) setMood(lucky, "fights")
}

/** Each of its hats slips over its eyes once, and it gropes about until it is up again. */
const fight = (run: Run, lucky: Lucky) => {
  const { foe, hats, slips } = lucky
  if (lucky.blindSteps > 0) {
    lucky.blindSteps -= 1
    foe.dazedSteps = 2
    const way = sinOf(lucky.blindSteps / 11) < 0 ? -1 : 1
    if (foe.stunSteps === 0) {
      foe.vx = way * STAGGERS
      foe.facing = way
    }
    return
  }
  const next = lucky.whole * (1 - (slips + 1) / (hats.length + 1))
  if (slips >= hats.length || foe.health > next || foe.mood === "strike") return
  lucky.slips += 1
  lucky.blindSteps = BLIND
  foe.mood = "rest"
  foe.moodSteps = 0
  say(run, lucky, "blind")
}

/** What it does while the hero is in another room. */
const stepAway = (run: Run, lucky: Lucky) => {
  if (lucky.mood !== "flees") {
    // Whoever has not seen its face yet may walk in on it again.
    const isUnseen = lucky.mood === "struts"
    hide(run, lucky)
    if (isUnseen) lucky.trail = []
    return
  }
  if (lucky.steps < LEAD) goAlong(lucky, run.rooms[lucky.room].grid, 1)
  const { exits } = run.castle.rooms[run.at]
  const door = exits.findIndex(
    ({ to, by }) => to === lucky.room && by !== NO_WAY_BACK,
  )
  const way = run.rooms[run.at].doors[door]
  if (!way) {
    hide(run, lucky)
    return
  }
  const shouts = lucky.steps / SHOUTS_EVERY
  if (shouts % 1 === 0.5 && shouts < MOST_SHOUTS)
    say(run, lucky, "shouts", inside(way))
}

/** The hero has come after it. */
const comeAfter = (run: Run, lucky: Lucky) => {
  putAt(lucky, lucky.from, true)
  lucky.steps = 1
  run.rooms[run.at].foes.push(lucky.foe)
}

export const stepLucky = (run: Run) => {
  const { lucky } = run
  if (!lucky) return
  if (lucky.mood === "beaten") {
    lucky.steps += 1
    return
  }
  if (run.ending) {
    // All stands still for a while after a fall, so its first step isn't the first here.
    const isOver = run.ending === "fallen" && run.endingSteps > 0
    if (isOver && luckyHere(run) && lucky.says?.what !== "triumphs")
      say(run, lucky, "triumphs")
    return
  }
  lucky.steps += 1
  if (lucky.mood === "hides") {
    if (lucky.room !== run.at) meet(run, lucky)
    else comeBy(run, lucky)
    return
  }
  if (lucky.room !== run.at) {
    stepAway(run, lucky)
    return
  }
  const { foe } = lucky
  if (!run.rooms[run.at].foes.includes(foe)) comeAfter(run, lucky)
  foe.luck =
    lucky.mood === "pants" || lucky.mood === "fights" ? "fights" : "runs"
  if (foe.luck === "runs") {
    foe.moodSteps += 1
    foe.safeSteps = Math.max(0, foe.safeSteps - 1)
    if (foe.heldSteps > 0) {
      foe.heldSteps -= 1
      return
    }
  }
  if (lucky.mood === "struts") strut(run, lucky)
  else if (lucky.mood === "gasps") gasp(run, lucky)
  else if (lucky.mood === "flees") flee(run, lucky)
  else if (lucky.mood === "pants") pant(lucky)
  else fight(run, lucky)
}
