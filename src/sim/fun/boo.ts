import { type Body, type Box, type Direction, overlaps } from "@/src/sim/body"
import { type Foe, FOE_GRAVITY, setMood } from "@/src/sim/foes/foe"
import { ownStats } from "@/src/sim/ringers"
import type { HeroName } from "@/src/sim/heroes"
import { isHunter } from "@/src/sim/hunter/hunter"
import { hurtFoe } from "@/src/sim/hurt"
import { spillGold } from "@/src/sim/loot"
import { isLuckyOne } from "@/src/sim/lucky/lucky"
import { isInSight } from "@/src/sim/sight"
import { usualDamage } from "@/src/sim/stats"
import { boxesOf, harmsOf, kindOf } from "@/src/sim/stepFoes"
import type { Run } from "@/src/sim/state"
import { tell } from "./fun"

/*
 * Down, on the ground, is a shout. Whoever is about to strike gets such a fright that it
 * strikes at once, and the wrong way: at whoever stands nearest to it.
 */

type Place = Readonly<{ x: number; y: number }>

/** What becomes of it besides. */
type After =
  /** It is thrown along, and hits whom it is thrown at. */
  | "blown"
  /** It runs off, through all that stands there. */
  | "bolts"
  /** It jumps up, and comes down on somebody. */
  | "jumps"
  /** It is ashamed, and does nothing for a while. */
  | "ashamed"
  /** It loses some gold. */
  | "drops"

type Shout = Readonly<{
  word: string
  /** How far it is heard, ahead of the hero and behind it. */
  ahead: number
  behind: number
  /** How many get a fright: the nearest first. */
  most: number
  after?: After
  /** How hard they hit, as a part of what they usually do. */
  harm: number
  /** For how long the hero has no breath for another. */
  rest: number
  /** Also whoever isn't about to strike. */
  isSudden?: boolean
  /** It turns round what is in the air. */
  turnsShots?: boolean
  /** It stays in the air for so long, for whoever is about to strike there. */
  lingers?: number
}>

export const shouts: Readonly<Record<HeroName, Shout>> = {
  bellguard: {
    word: "BONG!",
    ahead: 430,
    behind: 430,
    most: 9,
    harm: 1,
    rest: 120,
  },
  grandmother: {
    word: "MANNERS!",
    ahead: 900,
    behind: 0,
    most: 1,
    after: "ashamed",
    harm: 1.2,
    rest: 60,
  },
  miller: {
    word: "HA... TCHOO!",
    ahead: 470,
    behind: 0,
    most: 9,
    after: "blown",
    harm: 1.2,
    rest: 110,
  },
  foxglove: {
    word: "BOO!",
    ahead: 620,
    behind: 120,
    most: 2,
    turnsShots: true,
    harm: 1,
    rest: 80,
  },
  warhorse: {
    word: "NEEEIGH!",
    ahead: 560,
    behind: 160,
    most: 9,
    after: "bolts",
    harm: 1,
    rest: 110,
  },
  magpie: {
    word: "KRAH!",
    ahead: 210,
    behind: 210,
    most: 1,
    after: "drops",
    harm: 1.8,
    rest: 30,
  },
  beekeeper: {
    word: "BZZZZZ!",
    ahead: 330,
    behind: 330,
    most: 3,
    lingers: 210,
    harm: 1,
    rest: 260,
  },
  doorward: {
    word: "KNOCK KNOCK!",
    ahead: 640,
    behind: 0,
    most: 1,
    isSudden: true,
    harm: 1.2,
    rest: 130,
  },
  angler: {
    word: "SPLASH!",
    ahead: 380,
    behind: 140,
    most: 3,
    after: "jumps",
    harm: 1.3,
    rest: 90,
  },
}

/** Somebody who has had a fright, and is still at what came of it. */
export type Fright = Readonly<{
  foe: number
  way: Direction
  after: After | null
  /** Whoever is nearest to it, and gets the blow. */
  victim: number | null
  /** Where it takes the hero to be. */
  at: Place & Pick<Body, "height">
  damage: number
}> & {
  steps: number
  /** For so many steps it is carried along. */
  carried: number
  hit: number[]
  /** It has missed, and trips on into whom it was meant for. */
  isTripping: boolean
}

export type Boo = {
  name: "boo"
  room: number
  /** Down was held in the last step. */
  isHeld: boolean
  rest: number
  frights: Fright[]
  /** What hangs in the air, from where, and whom it has got. */
  buzz: { x: number; y: number; steps: number; left: number } | null
  /** How often a foe has hit one of its own. Until then it is told how that goes. */
  oops: number
  frightened: number
}

export const createBoo = (): Boo => ({
  name: "boo",
  room: -1,
  isHeld: false,
  rest: 0,
  frights: [],
  buzz: null,
  oops: 0,
  frightened: 0,
})

/** It strikes as if it had been about to for long enough. */
const LONG = 999
/** Higher up and further down it is heard from farther than aside. */
const UPWARDS = 0.8
/** Who shouts at nobody needs at least so long for the next breath. */
const WASTED_STEPS = 50
/** With nobody so much farther off than it is heard, there is no shout. */
const NEARBY = 120
const LOOKS_WITHIN = 760
const LONGEST = 110
/** For so many steps at most it trips on, at such a speed. */
const TRIPS_FOR = 44
const TRIPS_AT = 16
/** Falling over its own feet hurts less than that, but it lies there for a while. */
const ON_ITS_NOSE = 0.6
const LIES_FOR = 60
/** So much farther than usual it gets its friends, as it doesn't look. */
const WILD = 16
/** How often a hit of its own friend is at least as hard as a blow of the hero. */
const LEAST_BLOWS = 1.8
const ASHAMED_STEPS = 100
const CARRIED: Partial<Record<After, number>> = {
  blown: 26,
  bolts: 54,
  jumps: 44,
}
/** From here on in a wind-up it is seen, also by what only hangs in the air. */
const SEEN_FROM = 8
/** These come back to who has hit them, so nobody can have them. */
const KEPT = ["chick", "button"]

const middleOf = ({ x, y, height }: Pick<Body, "x" | "y" | "height">) => ({
  x,
  y: y - height / 2,
})

/** Lords and champions are not impressed. */
const isProud = (foe: Foe) =>
  !!kindOf(foe.kind).isBoss || !!foe.reign || isHunter(foe) || isLuckyOne(foe)

const isBusy = ({ bond, isAsleep, rises, stunSteps, heldSteps }: Foe) =>
  !!bond || isAsleep || !!rises || stunSteps > 0 || heldSteps > 0

/** Who is nearest to it. Whoever is on the far side from the hero counts as nearer. */
const victimOf = (run: Run, foe: Foe, away: Direction): Foe | undefined => {
  const far = (other: Foe) => {
    const isBeyond = (other.x - foe.x) * away > 0
    const [x, y] = [other.x - foe.x, other.y - foe.y]
    return Math.hypot(x, y * 1.6) * (isBeyond ? 1 : 1.7)
  }
  return run.rooms[run.at].foes
    .filter(
      (other) => other !== foe && !other.isAsleep && far(other) < LOOKS_WITHIN,
    )
    .sort((a, b) => far(a) - far(b))[0]
}

/** Has it do this step as if the hero stood somewhere else. */
const fool = (run: Run, { at }: Fright, act: () => void) => {
  const { hero } = run
  run.hero = { ...hero, ...at }
  act()
  run.hero = hero
}

const frighten = (run: Run, boo: Boo, foe: Foe) => {
  const { hero, ringer, stats } = run
  const { after = null, harm } = shouts[ringer.hero]
  const away: Direction = foe.x < hero.x ? -1 : 1
  const victim = victimOf(run, foe, away)
  const at = victim ?? {
    x: foe.x + away * 420,
    y: foe.y,
    height: foe.height,
  }
  const way: Direction = at.x < foe.x ? -1 : 1
  const fright: Fright = {
    foe: foe.id,
    way,
    after,
    victim: victim?.id ?? null,
    at: { x: at.x, y: at.y, height: at.height },
    damage:
      harm *
      Math.max(
        kindOf(foe.kind).touch,
        usualDamage(ownStats(run)) * LEAST_BLOWS,
      ),
    steps: 0,
    carried: (after && CARRIED[after]) ?? 0,
    hit: [],
    isTripping: false,
  }
  const [from, to] = [middleOf(foe), middleOf(at)]
  const long = Math.hypot(to.x - from.x, to.y - from.y) || 1
  foe.facing = way
  foe.aimX = (to.x - from.x) / long
  foe.aimY = (to.y - from.y) / long
  if (foe.mood === "idle") setMood(foe, "windup")
  foe.moodSteps = LONG
  fool(run, fright, () => kindOf(foe.kind).act(foe, run))
  // A few do something else in a wind-up. Then they are only out of step.
  if (foe.mood === "windup") setMood(foe, "strike")
  if (after === "jumps") {
    foe.vy = -19
    foe.isGrounded = false
  }
  if (after === "drops") spillGold(run, 2 * stats.goldShare, from.x, from.y)
  boo.frights.push(fright)
  boo.frightened += 1
  tell(run, "frightened", { x: foe.x, y: foe.y - foe.height }, 0.5, foe.id)
}

const wildBoxOf = ({ left, right, top, bottom }: Box): Box => ({
  left: left - WILD,
  right: right + WILD,
  top: top - WILD,
  bottom: bottom + WILD,
})

/** Gives a fright to those of them who can have one. Tells how many. */
const scare = (run: Run, boo: Boo, near: readonly Foe[], most: number) => {
  let count = 0
  for (const foe of near) {
    if (count >= most) break
    if (isBusy(foe) || boo.frights.some((one) => one.foe === foe.id)) continue
    if (isProud(foe)) {
      tell(run, "unmoved", { x: foe.x, y: foe.y - foe.height }, 0, foe.id)
      continue
    }
    frighten(run, boo, foe)
    count += 1
  }
  return count
}

const isReady = (foe: Foe, isSudden = false) =>
  foe.mood === "windup" ||
  (isSudden && foe.mood === "idle" && !kindOf(foe.kind).helps)

const shout = (run: Run, boo: Boo) => {
  const { hero, ringer } = run
  const how = shouts[ringer.hero]
  const mouth = middleOf(hero)
  const { foes } = run.rooms[run.at]
  // Down is also for dropping off a ledge, and for aiming.
  const isAlone = !foes.some(
    ({ x, y }) => Math.hypot(x - mouth.x, y - mouth.y) < how.ahead + NEARBY,
  )
  if (isAlone) return
  const farOf = (foe: Foe) => {
    const { x, y } = middleOf(foe)
    const aside = (x - mouth.x) * hero.facing
    const reach = aside < 0 ? how.behind : how.ahead
    return reach === 0 ? 9 : Math.hypot(aside, (y - mouth.y) * UPWARDS) / reach
  }
  // Whoever is about to strike comes before those who only stand there.
  const order = (foe: Foe) => farOf(foe) + (foe.mood === "windup" ? 0 : 1)
  const near = foes
    .filter((foe) => farOf(foe) <= 1 && isInSight(foe, run))
    .filter((foe) => isReady(foe, how.isSudden))
    .toSorted((a, b) => order(a) - order(b))
  const count = scare(run, boo, near, how.most)
  let turned = 0
  if (how.turnsShots) {
    for (const shot of run.shots) {
      const isNear = Math.abs(shot.x - mouth.x) < how.ahead
      if (shot.isFriendly || !isNear || shot.by !== undefined) continue
      if (KEPT.includes(shot.look) || shot.isDown) continue
      shot.vx = Math.max(7, Math.abs(shot.vx) * 1.3) * hero.facing
      shot.vy = Math.min(shot.vy, 0) * 0.6
      shot.isFriendly = true
      shot.struck = []
      turned += 1
    }
  }
  if (how.lingers)
    boo.buzz = { ...mouth, steps: how.lingers, left: how.most - count }
  const isHeard = count + turned > 0 || !!how.lingers
  boo.rest = isHeard ? how.rest : Math.max(WASTED_STEPS, how.rest)
  tell(run, isHeard ? "shouts" : "fizzles", mouth, count / 3)
}

/** Whatever it has just thrown is for its friends. */
const turnThrown = (run: Run, foe: Foe, fright: Fright) => {
  for (const shot of run.shots) {
    if (shot.isFriendly || shot.age > 1 || shot.by !== undefined) continue
    if (KEPT.includes(shot.look)) continue
    const { thrower } = shot
    if (thrower?.type !== "foe" || thrower.kind !== foe.kind) continue
    shot.isFriendly = true
    shot.struck = [foe.id]
    shot.damage = Math.max(shot.damage, fright.damage)
  }
}

const hitFriends = (run: Run, boo: Boo, foe: Foe, fright: Fright) => {
  const wild = harmsOf(foe).map(wildBoxOf)
  for (const other of run.rooms[run.at].foes) {
    if (other === foe || fright.hit.includes(other.id)) continue
    if (other.safeSteps > 0 || other.isAsleep) continue
    const isHit = boxesOf(other).some((box) =>
      wild.some((harm) => overlaps(box, harm)),
    )
    if (!isHit) continue
    fright.hit.push(other.id)
    boo.oops += 1
    const way = other.x < foe.x ? -1 : 1
    tell(run, "oops", { x: other.x, y: other.y - other.height / 2 }, 1)
    hurtFoe(run, other, fright.damage, way, { push: 1.5, isMighty: true })
  }
}

/** With nobody else there, it gets the blow itself. */
const fallOver = (run: Run, boo: Boo, foe: Foe, fright: Fright) => {
  boo.oops += 1
  tell(run, "oops", middleOf(foe), 1)
  hurtFoe(run, foe, fright.damage * ON_ITS_NOSE, fright.way, {
    push: 0.4,
    isMighty: true,
  })
  foe.dazedSteps = Math.max(foe.dazedSteps, LIES_FOR)
  return false
}

/** Who has missed its friend doesn't get off so lightly. Tells whether it trips. */
const trip = (run: Run, boo: Boo, foe: Foe, fright: Fright): boolean => {
  if (fright.hit.length > 0 || foe.stunSteps > 2) return false
  if (fright.victim === null) return fallOver(run, boo, foe, fright)
  const { foes } = run.rooms[run.at]
  const friend = foes.find(({ id }) => id === fright.victim)
  if (!friend) return false
  const [x, y] = [friend.x - foe.x, friend.y - foe.y]
  const time = Math.min(TRIPS_FOR - 6, Math.abs(x) / TRIPS_AT + 4)
  foe.vx = Math.sign(x) * Math.min(TRIPS_AT, Math.abs(x) / 3 + 3)
  if (!fright.isTripping) {
    fright.isTripping = true
    fright.steps = 0
    foe.isGrounded = false
    foe.vy = y / time - (FOE_GRAVITY * time) / 2
  }
  foe.stunSteps = Math.max(foe.stunSteps, 2)
  hitFriends(run, boo, foe, fright)
  return fright.steps < TRIPS_FOR
}

/** Tells whether it goes on. */
const goOn = (run: Run, boo: Boo, fright: Fright): boolean => {
  const foe = run.rooms[run.at].foes.find(({ id }) => id === fright.foe)
  if (!foe) return false
  fright.steps += 1
  if (fright.isTripping) return trip(run, boo, foe, fright)
  turnThrown(run, foe, fright)
  const isStriking = foe.mood === "strike" && foe.stunSteps === 0
  const isCarried = fright.carried > 0 && (!isStriking || fright.steps > 24)
  if (isStriking || isCarried) hitFriends(run, boo, foe, fright)
  if (isCarried || (fright.after === "jumps" && fright.carried > 0)) {
    fright.carried -= 1
    foe.stunSteps = Math.max(foe.stunSteps, 2)
    const isOver =
      fright.after === "jumps" && foe.isGrounded && fright.steps > 4
    if (isOver) fright.carried = 0
    else foe.vx = fright.way * (fright.after === "jumps" ? 9 : 14)
    return true
  }
  if (isStriking && fright.steps < LONGEST) return true
  if (trip(run, boo, foe, fright)) return true
  if (fright.after === "ashamed") foe.dazedSteps = ASHAMED_STEPS
  return false
}

export const stepBoo = (run: Run, boo: Boo) => {
  if (boo.room !== run.at) {
    Object.assign(boo, { room: run.at, frights: [], buzz: null })
  }
  const { hero, rooms, at } = run
  boo.rest = Math.max(0, boo.rest - 1)
  boo.frights = boo.frights.filter((fright) => goOn(run, boo, fright))
  const { buzz } = boo
  if (buzz) {
    buzz.steps -= 1
    const { ahead } = shouts[run.ringer.hero]
    const near = rooms[at].foes.filter((foe) => {
      const { x, y } = middleOf(foe)
      const isNear = Math.hypot(x - buzz.x, y - buzz.y) < ahead
      return isNear && foe.mood === "windup" && foe.moodSteps === SEEN_FROM
    })
    buzz.left -= scare(run, boo, near, buzz.left)
    if (buzz.steps <= 0 || buzz.left <= 0) boo.buzz = null
  }
  const isPressed = hero.held.down && !boo.isHeld
  boo.isHeld = hero.held.down
  const isAble = hero.isGrounded && hero.move !== "hurt" && !hero.held.jump
  if (isPressed && isAble && boo.rest === 0) shout(run, boo)
}

/** Where a foe takes the hero to be, if it has had a fright. */
export const wrongWayOf = ({ fun }: Run, foe: Foe): Fright["at"] | null =>
  (fun?.name === "boo" && fun.frights.find((one) => one.foe === foe.id)?.at) ||
  null
