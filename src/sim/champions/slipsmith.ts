import { boxOf, isLedgeAhead, overlaps } from "@/src/sim/body"
import { type Foe, setMood, turnToHero, wayToHero } from "@/src/sim/foes/foe"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { feed } from "@/src/sim/tricks/honey"
import { type Champion, TRICK, noticesFrom } from "./champion"
import { dazeLord, softWhenDazed } from "./daze"

/** It gets no nearer than this before it slides. */
const SLIDES_FROM = 7 * CELL
const NOTICES = 20 * CELL
const WALK_SPEED = 4
/** Slower than the slowest hero, or nobody would ever get anything back. */
const RUN_SPEED = 6.6
const WAITS_STEPS = 34
const WINDUP_STEPS = 40
/** Cornered, it has less time to make up its mind. */
const CORNERED_STEPS = 30
/** In the last of them it doesn't turn any more. */
const AIMED_STEPS = 12
const SLIDE_SPEED = 17
/** So far behind the hero it gets on its feet again, with what it has. */
const PAST = 6.5 * CELL
/** Then it loses its footing, not far from whoever it has missed. */
const LONGEST_SLIDE = 42
const UP_STEPS = 16
const BUMPED_STEPS = 125
const DAMAGE = 9
/** What it takes, as a part of what the hero has then, and what it has room for. */
const TAKES = 0.28
const MOST = 90
/** With each blow it lets go of this part, and of so much at least. */
const LETS_GO = 0.34
const LEAST = 6
/** It drinks a little so often, and gets this many times as much out of it. */
const DRINKS_EVERY = 75
const SIP = 6
const DOES_GOOD = 1.5
/** The hero is this near before it feels cornered, but not right after a slide. */
const TOO_NEAR = 1.9 * CELL
const BRAVE_STEPS = 45

const tell = (foe: Foe, run: Run, what: string) => {
  const { kind, x, y, height } = foe
  run.events.push({ type: "feat", kind, what, x, y: y - height * 0.7 })
}

/** Gives so much of what it has back to whom it belongs to. */
const giveBack = (foe: Foe, run: Run, much: number) => {
  const { reign, x, y, height } = foe
  if (!reign) return
  const value = Math.min(reign.stolen, Math.ceil(much))
  if (value <= 0) return
  reign.stolen -= value
  feed(run, value)
  run.events.push({ type: "cake", x, y: y - height, value })
}

const rob = (foe: Foe, run: Run) => {
  const { hero } = run
  const { reign } = foe
  if (!reign || reign.beat || !overlaps(boxOf(foe), boxOf(hero))) return
  const { health } = hero
  if (!hurtHero(run, DAMAGE, foe.x, { foe })) return
  // What something else has caught for the hero costs it nothing more.
  if (hero.health >= health || run.ending) return
  reign.beat = 1
  const part = Math.floor(hero.health * TAKES)
  const taken = Math.min(part, hero.health - 1, MOST - reign.stolen)
  if (taken <= 0) return
  hero.health -= taken
  // It is one blow, so all that it costs is told at once.
  run.events = run.events.map((event) =>
    event.type === "heroHurt"
      ? { ...event, damage: event.damage + taken }
      : event,
  )
  reign.stolen += taken
  tell(foe, run, "takes")
}

const isBlocked = (foe: Foe, run: Run, way: 1 | -1) => {
  const { grid } = run.rooms[run.at]
  const x = foe.x + way * (foe.width / 2 + CELL / 3)
  return (
    isLedgeAhead(foe, grid, way) || isStoneAt(grid, x, foe.y - foe.height * 0.7)
  )
}

const begin = (foe: Foe, run: Run) => {
  turnToHero(foe, run)
  foe.vx = 0
  foe.attack = TRICK
  if (foe.reign) foe.reign.beat = 0
  setMood(foe, "windup")
}

/** Off it goes with what isn't its own, until there is no more floor. */
const flee = (foe: Foe, reign: { stolen: number }, run: Run) => {
  const { x, distance } = wayToHero(foe, run)
  const way = x > 0 ? -1 : 1
  foe.facing = way
  const isCornered = isBlocked(foe, run, way)
  foe.vx = isCornered ? 0 : way * RUN_SPEED
  if (foe.moodSteps % DRINKS_EVERY === DRINKS_EVERY - 1) {
    const sip = Math.min(SIP, reign.stolen)
    reign.stolen -= sip
    foe.health += sip * DOES_GOOD
    tell(foe, run, "drinks")
  }
  const isNear = distance < TOO_NEAR && foe.moodSteps > BRAVE_STEPS
  if (foe.isGrounded && (isCornered || isNear)) begin(foe, run)
}

const wait = (foe: Foe, run: Run) => {
  const { x, y } = wayToHero(foe, run)
  const away = Math.abs(x)
  turnToHero(foe, run)
  const isOnFloor = Math.abs(y) < 5 * CELL && away < noticesFrom(foe, NOTICES)
  const mayWalk = isOnFloor && !isBlocked(foe, run, foe.facing)
  foe.vx = mayWalk && away > SLIDES_FROM ? foe.facing * WALK_SPEED : 0
  if (!foe.isGrounded || !isOnFloor || foe.moodSteps < WAITS_STEPS) return
  if (away <= SLIDES_FROM || !mayWalk) begin(foe, run)
}

const slide = (foe: Foe, reign: { stolen: number }, run: Run) => {
  foe.vx = foe.facing * SLIDE_SPEED
  rob(foe, run)
  const isStopped =
    (foe.moodSteps > 1 && foe.hitWall) || isBlocked(foe, run, foe.facing)
  const past = (foe.x - run.hero.x) * foe.facing
  const isAway = reign.stolen > 0 && past > PAST
  const isLong = foe.moodSteps >= LONGEST_SLIDE
  if (!isStopped && !isAway && !isLong) return
  foe.vx = 0
  if (reign.stolen === 0) {
    run.events.push({ type: "thud", x: foe.x, y: foe.y })
    dazeLord(run, foe, BUMPED_STEPS)
  } else setMood(foe, "rest")
}

/**
 * It slides through whoever stands on the floor, and makes off with a part of their
 * health in a jar. Jump over it, and it ends on its back. Or run after it, and beat it out
 * of it before it has drunk it all.
 */
export const slipsmith: Champion = {
  name: "Duke Butterhands",
  greeting: "Nothing up my sleeve. Not yet.",
  size: 1.7,
  crown: 16,
  health: 8,
  chances: 6,
  gold: 60,
  traits: {
    // Its slide does more than a touch: see `rob`.
    isHarmless: () => true,
    parts: () => [],
    softness: softWhenDazed,
    onHit() {},
    feels(foe, run) {
      const stolen = foe.reign?.stolen ?? 0
      giveBack(foe, run, Math.max(LEAST, stolen * LETS_GO))
    },
  },
  falls: (foe, run) => giveBack(foe, run, Infinity),
  trick: {
    windupSteps: WINDUP_STEPS,
    acts(foe, run) {
      const { reign } = foe
      if (!reign) return
      switch (foe.mood) {
        case "idle":
          if (reign.stolen > 0) flee(foe, reign, run)
          else wait(foe, run)
          break
        case "windup": {
          const steps = reign.stolen > 0 ? CORNERED_STEPS : WINDUP_STEPS
          foe.vx = 0
          if (foe.moodSteps < steps - AIMED_STEPS) turnToHero(foe, run)
          if (foe.moodSteps >= steps) setMood(foe, "strike")
          break
        }
        case "strike":
          slide(foe, reign, run)
          break
        case "rest":
          foe.vx *= 0.8
          if (foe.moodSteps < UP_STEPS) break
          foe.attack = ""
          setMood(foe, "idle")
          break
      }
    },
  },
}
