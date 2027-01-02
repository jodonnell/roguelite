import { cosOf, sinOf } from "@/src/sim/angles"
import {
  type Box,
  boxOf,
  type Direction,
  middleOf,
  overlaps,
} from "@/src/sim/body"
import { bearsLikeLord, stunOf } from "@/src/sim/champions/bearing"
import { isAtTrick, keepsItsMood } from "@/src/sim/champions/champion"
import { isMasked } from "@/src/sim/finds/borrowedFace"
import { type Foe, foeWith, setMood } from "@/src/sim/foes/foe"
import { isStoneAt } from "@/src/sim/grid"
import { type Hero, refresh, startMove } from "@/src/sim/hero"
import { scatterGold, spillGold } from "@/src/sim/loot"
import { type Shot, takeAway } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { boxesOf, harmsOf, isRed } from "@/src/sim/stepFoes"
import { type TrinketName, trinketOf, trinketOfShot } from "@/src/sim/trinkets"
import { isRobbed } from "@/src/sim/trinkets/robbed"
import { interrupt } from "@/src/sim/trinkets/startle"
import { stepThings, throwTrinket } from "@/src/sim/trinkets/fly"
import { FINE, FINE_REST } from "@/src/sim/trinkets/stamp"
import { tellOf, type Things } from "@/src/sim/trinkets/trinket"
import { arrive } from "./arrive"
import { forget, holdUp, HOVER_STEPS, mark, OPEN_FREEZE, stab } from "./marks"
import type { Knack } from "./knack"

/** Something in its collar, and how often it was thrown and caught again. */
type Held = {
  trinket: TrinketName
  thrown: number
  /** It was taken out of a blow, and hits hard when it is thrown. */
  isHot?: boolean
  /** Whose blow that was, by number, if anybody knows. */
  owner?: number
}

/** What it is about while its knack moves it. */
type Act =
  | { what: "flit"; foe: number; steps: number; wayX: number; wayY: number }
  | { what: "grab"; steps: number }
  | { what: "pulled"; steps: number }

/** A foe without its trick, out of so many steps, and until there is another to take. */
type Robbed = { steps: number; lasts: number; until: number }

export type MagpieKnack = Things & {
  of: "magpie"
  /** The last one is thrown first. */
  collar: Held[]
  act: Act | null
  /** Foes that it has robbed in this room, by number. */
  robbed: Record<number, Robbed>
  /** Its last throw: how many steps ago, and which way it went. */
  lastThrow: { steps: number; x: number; y: number; isHot: boolean }
  /** The last shot that it took out of the air, and from where, seen from it. */
  lastPluck: { steps: number; x: number; y: number }
  /** Where it was when its loot last took it along, and for how many steps ago. */
  jump: { x: number; y: number; steps: number } | null
  /** Foes that it has gone through, by number, and for how many steps that counts. */
  marks: Record<number, number>
  /** The last of them, while a blow still turns round to it. */
  passed: { foe: number; x: number; steps: number } | null
  /** It is inside a foe that it dashes through. */
  isPassing: boolean
  /** Lords whose blow it has taken, by number, and how far that is, until it is over. */
  snatched: Record<number, Foe["mood"]>
  /** When it last went through an echo of the great record. */
  lastWord: number
  /** For how many steps its last hit still holds it up in the air. */
  hover: number
}

export const COLLAR_SIZE = 3

/** It ducks first, so that it is seen that it is about to go. */
export const FLIT_WINDUP = 3
const FLIT_STEPS = 7
/** So far behind the foe it comes out, and no faster than this. */
const FLIT_BEYOND = 24
const FLIT_SPEED = 52
/** From so near it can get at a foe, measured from the edge of it. */
const FLIT_REACH = 170
/** What is less than this above or below it, it gets to straight along the floor. */
const LEVEL = 70
/** From so near it takes a shot, measured from middle to middle. */
const PLUCK_REACH = 210
const PLUCK_FREEZE = 4
const SAFE_AFTER = 12
/** What is as near as this to a dash is taken too. */
const CATCH = 26
const SAFE_AFTER_PASSING = 10
const THEFT_FREEZE = 6
/** A stolen attack that gets home is the heaviest blow that it has. */
const BACK_FREEZE = 10
const HOP_OFF_SPEED = 15
const GRAB_STEPS = 13

/** What it throws down lifts it, and what it throws ahead holds it up. */
const LIFT_SPEED = 12
const HOVER_SPEED = 2
const MOST_THROWS = 4

/** How fast the ribbon pulls it, and how it lets go: with a little hop. */
const PULL_SPEED = 32
const PULL_HOP = 9
/** With fewer steps left than this it has set out. */
const FIRST_PULLS = 31

const ROBBED_STEPS = 360
/** A boss or a champion is soon itself again, and has nothing new for a while. */
const BOSS_ROBBED_STEPS = 90
const BOSS_BARE_STEPS = 300
/** One that it meets again so soon is still the same word. */
const WORD_STEPS = 30
/** So long it is baffled, and only stands there. */
const BAFFLED_STEPS = 60

/** What pulls it down in each step, which is no part of a flit. */
const gravityFor = (vy: number) => (vy < 0 ? 1 : 1.35)

/** Which way it wants to go, one long. */
const aimOfHero = ({ held, facing, cling, isGrounded }: Hero) => {
  const across = Number(held.right) - Number(held.left)
  const down = Number(held.down && !isGrounded) - Number(held.up)
  // What holds it to a wall doesn't point into that wall.
  const x = cling === 0 ? across : 0
  if (x === 0 && down === 0) return { x: facing as number, y: 0 }
  const long = Math.hypot(x, down)
  return { x: x / long, y: down / long }
}

const isFreeBetween = (
  run: Run,
  from: Readonly<{ x: number; y: number }>,
  to: Readonly<{ x: number; y: number }>,
) => {
  const { grid } = run.rooms[run.at]
  const count = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 20)
  for (let i = 0; i <= count; i += 1) {
    const x = from.x + ((to.x - from.x) * i) / Math.max(1, count)
    const y = from.y + ((to.y - from.y) * i) / Math.max(1, count)
    if (isStoneAt(grid, x, y)) return false
  }
  return true
}

/** Puts something on its string. What is hot is thrown first, and worth more than all else. */
const hang = (state: MagpieKnack, held: Held) => {
  const { collar } = state
  if (collar.length >= COLLAR_SIZE) collar.shift()
  const hot = collar.findIndex(({ isHot }) => isHot)
  if (held.isHot || hot < 0) collar.push(held)
  else collar.splice(hot, 0, held)
}

/** Who has thrown a shot: of all that are of such a kind, the nearest to it. */
const throwerOf = (run: Run, { thrower, x, y }: Shot): number | undefined => {
  if (thrower?.type !== "foe") return undefined
  const awayOf = (foe: Foe) => Math.hypot(foe.x - x, foe.y - y)
  const [nearest] = run.rooms[run.at].foes
    .filter(({ kind }) => kind === thrower.kind)
    .sort((a, b) => awayOf(a) - awayOf(b))
  return nearest?.id
}

/** The nearest foe with something on it, where it looks. */
const findPrey = (state: MagpieKnack, run: Run): Foe | null => {
  const { hero } = run
  const from = middleOf(hero)
  const aim = aimOfHero(hero)
  const near = run.rooms[run.at].foes
    .filter(({ id, safeSteps, isCopy }) => {
      return !(id in state.robbed) && safeSteps === 0 && !isCopy
    })
    .map((foe) => {
      const to = middleOf(foe)
      const [x, y] = [to.x - from.x, to.y - from.y]
      const aside = Math.max(0, Math.abs(x) - foe.width / 2 - hero.width / 2)
      const over = Math.max(0, Math.abs(y) - foe.height / 2 - hero.height / 2)
      const isTouching = aside === 0 && over === 0
      const isAhead = x * aim.x + y * aim.y > 0.4 * Math.hypot(x, y)
      return { foe, to, away: Math.hypot(aside, over), isTouching, isAhead }
    })
    .filter(
      ({ to, away, isAhead, isTouching }) =>
        away < FLIT_REACH &&
        (isAhead || isTouching) &&
        isFreeBetween(run, from, to),
    )
    .sort((a, b) => a.away - b.away)
  return near[0]?.foe ?? null
}

/** The nearest thing that flies at it, or that only lies there. */
const findShot = ({ hero, shots }: Run, isLying: boolean): Shot | null => {
  const from = middleOf(hero)
  const near = shots
    .filter(
      ({ isFriendly, vx, vy }) =>
        !isFriendly && (vx === 0 && vy === 0) === isLying,
    )
    .map((shot) => {
      const { x, y } = middleOf(shot)
      return { shot, away: Math.hypot(x - from.x, y - from.y) }
    })
    .filter(({ away }) => away < PLUCK_REACH)
    .sort((a, b) => a.away - b.away)
  return near[0]?.shot ?? null
}

/** Takes a shot out of the air, and doesn't stop for that. */
const pluck = (state: MagpieKnack, run: Run, shot: Shot) => {
  const { hero } = run
  takeAway(run, shot)
  const isHot = shot.vx !== 0 || shot.vy !== 0
  const owner = throwerOf(run, shot)
  hang(state, { trinket: trinketOfShot(shot.look), thrown: 0, isHot, owner })
  hero.safeSteps = Math.max(hero.safeSteps, SAFE_AFTER)
  run.freeze = Math.max(run.freeze, PLUCK_FREEZE)
  const { x, y } = middleOf(shot)
  state.lastPluck = { steps: 0, x: x - hero.x, y: y - middleOf(hero).y }
  tellOf(run, "plucked", 0.15, { x, y })
}

/**
 * Leaves a foe without its trick, and stops what it was about to do with it. But a
 * champion goes on with a trick that it has begun.
 */
const rob = (state: MagpieKnack, run: Run, foe: Foe) => {
  const { hero, stats } = run
  const { x, y } = middleOf(foe)
  const isBoss = bearsLikeLord(foe)
  const isLord = isBoss || !!foe.reign
  const steps = isLord ? BOSS_ROBBED_STEPS : ROBBED_STEPS
  state.robbed[foe.id] = {
    steps: isAtTrick(foe) ? 0 : steps,
    lasts: steps,
    until: isLord ? BOSS_BARE_STEPS : steps,
  }
  const isHot = isRed(foe)
  hang(state, { trinket: trinketOf(foe.kind), thrown: 0, isHot, owner: foe.id })
  foe.stunSteps = Math.max(foe.stunSteps, stunOf(foe, BAFFLED_STEPS))
  interrupt(run, foe)
  if (!isBoss && !isAtTrick(foe) && !keepsItsMood(foe)) setMood(foe, "idle")
  scatterGold(run, foe.purse, x, y)
  foe.purse = 0
  refresh(hero, stats)
  mark(state, foe)
  run.freeze = Math.max(run.freeze, THEFT_FREEZE)
  tellOf(run, isHot ? "snatched" : "stole", 0.25, { x, y })
}

const isRobbing = ({ steps }: { steps: number }) => steps > FLIT_WINDUP

/** One step through a foe. It is gone before the foe has turned round. */
const flit = (
  state: MagpieKnack,
  run: Run,
  act: Extract<Act, { what: "flit" }>,
) => {
  const { hero } = run
  const foe = foeWith(run, act.foe)
  hero.safeSteps = Math.max(hero.safeSteps, 2)
  if (!foe) {
    end(state, hero)
    return
  }
  if (!isRobbing(act)) {
    // It stands still in the air too, so that it is seen to aim.
    hero.vx = 0
    hero.vy = -gravityFor(-1)
    const from = middleOf(hero)
    const to = middleOf(foe)
    const down = Math.abs(to.y - from.y) < LEVEL ? 0 : to.y - from.y
    const across = to.x - from.x || hero.facing
    const long = Math.hypot(across, down)
    act.wayX = across / long
    act.wayY = down / long
    if (Math.abs(across) > 1) hero.facing = across > 0 ? 1 : -1
    return
  }
  const isBare = foe.id in state.robbed
  if (!isBare && overlaps(boxOf(hero), boxOf(foe))) rob(state, run, foe)
  if (act.steps > FLIT_WINDUP + FLIT_STEPS) {
    if (!(foe.id in state.robbed)) rob(state, run, foe)
    leave(state, hero, foe, act.wayX)
    return
  }
  // Out on the far side, wherever the foe has got to meanwhile.
  const { wayX, wayY } = act
  const half =
    (Math.abs(wayX) * (foe.width + hero.width)) / 2 +
    (Math.abs(wayY) * (foe.height + hero.height)) / 2
  const past = half + FLIT_BEYOND
  const from = middleOf(hero)
  const to = middleOf(foe)
  const left = FLIT_WINDUP + FLIT_STEPS + 1 - act.steps
  const along = (to.x - from.x) * wayX + (to.y - from.y) * wayY + past
  const speed = Math.min(FLIT_SPEED, Math.max(0, along) / left)
  hero.vx = wayX * speed
  const vy = wayY * speed
  hero.vy = vy - gravityFor(vy)
}

/** One step along the ribbon, to where it holds on. */
const followPull = (state: MagpieKnack, run: Run) => {
  const { hero } = run
  const { pull } = state
  if (!pull) {
    end(state, hero)
    return
  }
  const foe = foeWith(run, pull.foe)
  if (foe) Object.assign(pull, middleOf(foe))
  const from = middleOf(hero)
  const [across, down] = [pull.x - from.x, pull.y - from.y]
  const away = Math.hypot(across, down)
  pull.steps -= 1
  hero.safeSteps = Math.max(hero.safeSteps, 2)
  const near = foe ? (foe.width + hero.width) / 2 + PULL_SPEED : PULL_SPEED
  // Something is in the way: the last step got it nowhere.
  const isStopped =
    pull.steps < FIRST_PULLS &&
    Math.hypot(hero.x - hero.wasX, hero.y - hero.wasY) < 3
  if (away < near || isStopped || pull.steps <= 0) {
    state.pull = null
    end(state, hero)
    hero.safeSteps = Math.max(hero.safeSteps, SAFE_AFTER)
    hero.vx *= 0.3
    hero.vy = -PULL_HOP
    return
  }
  if (Math.abs(across) > 1) hero.facing = across > 0 ? 1 : -1
  hero.vx = (across / away) * PULL_SPEED
  const vy = (down / away) * PULL_SPEED
  hero.vy = vy - gravityFor(vy)
}

/** Lets go of the foe, and looks back at it. */
const leave = (state: MagpieKnack, hero: Hero, foe: Foe, wayX: number) => {
  end(state, hero)
  hero.safeSteps = Math.max(hero.safeSteps, SAFE_AFTER)
  hero.vx = Math.sign(wayX) * 5
  hero.vy = 0
  // With a wall or the floor behind the foe there is no way but up.
  const isStuck = overlaps(boxOf(hero), boxOf(foe))
  if (isStuck || !hero.isGrounded) hero.vy = -HOP_OFF_SPEED
  hero.facing = foe.x < hero.x ? -1 : 1
}

const end = (state: MagpieKnack, hero: Hero) => {
  state.act = null
  startMove(hero, "free")
}

const begin = (state: MagpieKnack, hero: Hero, act: Act) => {
  state.act = act
  hero.isJumping = false
  startMove(hero, "knack")
}

/** Its own box, and a little around it: a near miss is a catch. */
const handsOf = (hero: Hero): Box => {
  const { left, right, top, bottom } = boxOf(hero)
  return {
    left: left - CATCH,
    right: right + CATCH,
    top: top - CATCH,
    bottom: bottom + CATCH,
  }
}

/** Takes its attack from a foe that is red, whether that has begun to strike or not. */
const snatch = (state: MagpieKnack, run: Run, foe: Foe) => {
  if (!isRed(foe) || foe.id in state.snatched) return
  const hands = handsOf(run.hero)
  const all = foe.mood === "strike" ? harmsOf(foe) : boxesOf(foe)
  if (!all.some((one) => overlaps(hands, one))) return
  const isLord = bearsLikeLord(foe) || !!foe.reign
  if (!isLord) {
    if (!(foe.id in state.robbed)) rob(state, run, foe)
    return
  }
  // He goes on, but what he does is on its string already.
  state.snatched[foe.id] = foe.mood
  catchBlow(state, run, trinketOf(foe.kind), foe.id)
}

/** Has what was a blow on its string now, and it is hot. */
const catchBlow = (
  state: MagpieKnack,
  run: Run,
  trinket: TrinketName,
  owner?: number,
) => {
  hang(state, { trinket, thrown: 0, isHot: true, owner })
  run.freeze = Math.max(run.freeze, THEFT_FREEZE)
  tellOf(run, "snatched", 0.25, middleOf(run.hero))
}

/** Takes a shot that it dashes through. */
const catchShot = (state: MagpieKnack, run: Run, shot: Shot) => {
  takeAway(run, shot)
  run.hero.safeSteps = Math.max(run.hero.safeSteps, SAFE_AFTER)
  catchBlow(state, run, trinketOfShot(shot.look), throwerOf(run, shot))
}

/**
 * Takes all that hurts where it dashes, marks all that it goes through, and has the dash
 * back at once for that.
 */
const passThrough = (state: MagpieKnack, run: Run) => {
  const { hero, stats } = run
  const hands = handsOf(hero)
  for (const shot of run.shots) {
    const isHarmless = shot.isFriendly || shot.isDown
    if (isHarmless || !overlaps(hands, boxOf(shot))) continue
    catchShot(state, run, shot)
  }
  const box = boxOf(hero)
  const { foes } = run.rooms[run.at]
  for (const foe of foes) if (foe.safeSteps === 0) snatch(state, run, foe)
  const passed = foes.filter(
    (foe) =>
      foe.safeSteps === 0 && boxesOf(foe).some((one) => overlaps(box, one)),
  )
  state.isPassing = passed.length > 0
  if (!state.isPassing) return
  hero.safeSteps = Math.max(hero.safeSteps, SAFE_AFTER_PASSING)
  refresh(hero, stats)
  hero.dashRest = 0
  for (const foe of passed) {
    const isNew = state.passed?.foe !== foe.id
    mark(state, foe)
    if (isNew) tellOf(run, "marked", 0.1, middleOf(foe))
  }
}

/** A blow is over once its owner does something else, or winds up for the next. */
const stepSnatched = (state: MagpieKnack, run: Run) => {
  for (const [id, was] of Object.entries(state.snatched)) {
    const mood = foeWith(run, Number(id))?.mood
    const isSame = mood === "strike" || (mood === "windup" && was === "windup")
    if (isSame) state.snatched[Number(id)] = mood
    else delete state.snatched[Number(id)]
  }
}

/** Counts down for each foe until it is itself again. */
const forgive = (state: MagpieKnack) => {
  for (const [id, robbed] of Object.entries(state.robbed)) {
    robbed.steps = Math.max(0, robbed.steps - 1)
    robbed.until -= 1
    if (robbed.until <= 0) delete state.robbed[Number(id)]
  }
}

/** So far apart, as an angle, go those that are thrown at once. */
const SPREAD = 0.3
const turned = ({ x, y }: Readonly<{ x: number; y: number }>, by: number) => ({
  x: x * cosOf(by) - y * sinOf(by),
  y: x * sinOf(by) + y * cosOf(by),
})

/** Whom a stolen attack goes back to, or whoever is nearest if that one has gone. */
const targetOf = (run: Run, owner: number | undefined): Foe | null => {
  const from = middleOf(run.hero)
  const awayOf = (foe: Foe) => {
    const { x, y } = middleOf(foe)
    return Math.hypot(x - from.x, y - from.y)
  }
  const { foes } = run.rooms[run.at]
  const [nearest] = foes
    .filter(({ safeSteps }) => safeSteps === 0)
    .sort((a, b) => awayOf(a) - awayOf(b))
  return foes.find(({ id }) => id === owner) ?? nearest ?? null
}

/** What is hot goes at its target, and all else where it is held to. */
const aimAt = (hero: Hero, foe: Foe | null) => {
  if (!foe) return aimOfHero(hero)
  const [to, from] = [middleOf(foe), middleOf(hero)]
  const [x, y] = [to.x - from.x, to.y - from.y]
  const long = Math.hypot(x, y)
  return long < 1 ? aimOfHero(hero) : { x: x / long, y: y / long }
}

/** Throws the last thing that it took. It doesn't stop for that. */
const toss = (state: MagpieKnack, run: Run) => {
  const { hero, stats } = run
  const isAll = run.finds.has.includes("upturnedPocket")
  const last = state.collar.at(-1)
  const aim = aimAt(hero, last?.isHot ? targetOf(run, last.owner) : null)
  const held = state.collar.splice(isAll ? 0 : -1)
  if (held.length === 0) return
  // With the other hand in the pocket, more of a stolen attack flies along.
  const all = held.flatMap((one) => [
    { ...one, isMore: false },
    ...Array.from({ length: one.isHot ? stats.throwsBack : 0 }, () => ({
      ...one,
      isMore: true,
    })),
  ])
  all.forEach(({ trinket, thrown, isHot = false, owner, isMore }, i) => {
    const way = turned(aim, (i - (all.length - 1) / 2) * SPREAD)
    const target = isHot ? targetOf(run, owner)?.id : undefined
    const how = { throws: thrown + 1, isHot, target, isMore }
    throwTrinket(run, state, trinket, how, way)
  })
  state.lastThrow = { steps: 0, ...aim, isHot: !!last?.isHot }
  if (aim.x !== 0) hero.facing = aim.x > 0 ? 1 : -1
  if (!hero.isGrounded && hero.cling === 0) {
    hero.vy = Math.min(hero.vy, aim.y > 0 ? -LIFT_SPEED : -HOVER_SPEED)
    hero.isJumping = false
  }
  tellOf(run, last?.isHot ? "threw back" : "threw", 0.05, middleOf(hero))
}

/** Takes back what comes to it after a bounce, if it is still good. */
const catchThrown = (state: MagpieKnack, run: Run) => {
  for (const { trinket, throws } of state.returned) {
    if (state.collar.length >= COLLAR_SIZE) continue
    hang(state, { trinket, thrown: throws - 1 })
  }
  state.returned = []
  const box = boxOf(run.hero)
  for (const one of state.thrown) {
    if (one.bounces === 0 || !overlaps(box, boxOf(one))) continue
    state.thrown = state.thrown.filter((other) => other !== one)
    const isGood = one.throws < MOST_THROWS && state.collar.length < COLLAR_SIZE
    if (isGood) {
      hang(state, { trinket: one.trinket, thrown: one.throws })
    }
    tellOf(run, isGood ? "caught" : "broke", 0.1, one)
  }
}

/** What a press of the knack would take now, a foe or a shot. Null if it throws. */
export const inReach = (state: MagpieKnack, run: Run): Foe | Shot | null => {
  if (state.collar.length > 0) return null
  return findShot(run, false) ?? findPrey(state, run) ?? findShot(run, true)
}

/**
 * It dashes through an attack and has it on its string, and with its key it throws that
 * back. With nothing to throw it darts through a foe and takes what shines on it. Without
 * that the foe can't do its trick for a while.
 */
export const magpie: Knack<MagpieKnack> = {
  create: () => ({
    of: "magpie",
    collar: [],
    act: null,
    robbed: {},
    thrown: [],
    lying: [],
    debts: {},
    returned: [],
    pull: null,
    lastThrow: { steps: 1000, x: 1, y: 0, isHot: false },
    lastPluck: { steps: 1000, x: 1, y: 0 },
    jump: null,
    marks: {},
    passed: null,
    isPassing: false,
    snatched: {},
    lastWord: -1000,
    hover: 0,
  }),
  step(state, run) {
    const { hero } = run
    if (hero.move !== "knack") state.act = null
    forgive(state)
    forget(state)
    for (const debt of Object.values(state.debts)) {
      debt.rest = Math.max(0, debt.rest - 1)
    }
    state.lastThrow.steps += 1
    state.lastPluck.steps += 1
    if (state.jump) state.jump.steps += 1
    if (hero.spellWait === 0 || hero.move === "hurt") return
    if (hero.move === "knack") return
    // There may soon be something to throw.
    if (hero.move === "dash" && state.collar.length === 0) return
    hero.spellWait = 0
    const next = inReach(state, run)
    if (next && "mood" in next) {
      const { id } = next
      const way: Direction = hero.facing
      tellOf(run, "flit", 0.01, middleOf(hero))
      begin(state, hero, {
        what: "flit",
        foe: id,
        steps: 0,
        wayX: way,
        wayY: 0,
      })
    } else if (next) pluck(state, run, next)
    else if (state.collar.length > 0) toss(state, run)
    else begin(state, hero, { what: "grab", steps: 0 })
  },
  move(state, run) {
    const { hero } = run
    const { act } = state
    if (!act) {
      startMove(hero, "free")
      return
    }
    act.steps += 1
    if (act.what === "pulled") {
      followPull(state, run)
      return
    }
    if (act.what === "flit") {
      flit(state, run, act)
      return
    }
    hero.vx *= 0.86
    if (act.steps === 1) {
      const y = hero.y - hero.height / 2
      tellOf(run, "grab", 0, { x: hero.x + hero.facing * 60, y })
    }
    if (act.steps >= GRAB_STEPS) end(state, hero)
  },
  after(state, run) {
    for (const foe of run.rooms[run.at].foes) {
      if (!isRobbed(run, foe)) continue
      interrupt(run, foe)
    }
    stepSnatched(state, run)
    if (run.hero.move === "dash") passThrough(state, run)
    holdUp(state, run.hero)
    const isTied = run.finds.has.includes("otherEnd")
    stepThings(run, state, (foe, way, isHot) => {
      if (isHot) {
        mark(state, foe)
        run.freeze = Math.max(run.freeze, BACK_FREEZE)
        tellOf(run, "paid back", 0.35, middleOf(foe))
      }
      if (isTied && run.hero.move !== "hurt") arrive(state, run, foe, way)
    })
    const decoy = state.lying.find(({ trinket }) => trinket === "ink")
    run.lure = decoy ? { x: decoy.x, y: decoy.y } : null
    if (run.hero.move === "hurt") state.pull = null
    else {
      catchThrown(state, run)
      if (state.pull && state.act === null) {
        begin(state, run.hero, { what: "pulled", steps: 0 })
      }
    }
  },
  strike(state, run, blow) {
    if (isRobbed(run, blow.foe)) blow.isMighty = true
    stab(state, run, blow)
  },
  hit(state, run, { foe, kind, isLight }) {
    if (!isLight) run.freeze = Math.max(run.freeze, OPEN_FREEZE)
    if (kind === "swing" && !run.hero.isHigh) state.hover = HOVER_STEPS
    const debt = state.debts[foe.id]
    if (!debt || debt.blows === 0 || debt.rest > 0) return
    debt.blows -= 1
    debt.rest = FINE_REST
    const { x, y } = middleOf(foe)
    spillGold(run, FINE, x, y)
    tellOf(run, "fine", 0, { x, y })
  },
  takes(state, run, { by }) {
    const isTouch = typeof by === "object" && "foe" in by
    const isShot = typeof by === "object" && "shot" in by
    if (isShot && run.hero.move === "dash") {
      catchShot(state, run, by.shot)
      return true
    }
    const isWord =
      typeof by === "object" && "piece" in by && by.piece === "greatRecord"
    if (isWord && run.hero.move === "dash") {
      if (run.step - state.lastWord > WORD_STEPS) catchBlow(state, run, "ink")
      state.lastWord = run.step
      return true
    }
    if (isTouch && run.hero.move === "dash") return true
    if (isTouch && isMasked(run)) return true
    // It has that blow on its string already.
    if (isTouch && by.foe.id in state.snatched) return true
    // Who was robbed and reels from it, or from a blow, does no harm.
    return isTouch && by.foe.stunSteps > 0 && isRobbed(run, by.foe)
  },
  hurt(state) {
    state.act = null
  },
  enteredRoom(state, run) {
    state.robbed = {}
    state.thrown = []
    state.lying = []
    state.jump = null
    state.debts = {}
    state.pull = null
    state.marks = {}
    state.passed = null
    state.snatched = {}
    run.lure = null
  },
}
