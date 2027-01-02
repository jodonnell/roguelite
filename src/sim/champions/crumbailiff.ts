import { boxOf } from "@/src/sim/body"
import { spreadOf } from "@/src/sim/foes/crumbailiff"
import { type Foe, setMood, turnToHero, wayToHero } from "@/src/sim/foes/foe"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import { walkTo } from "@/src/sim/slopes"
import type { Run } from "@/src/sim/state"
import { feed } from "@/src/sim/tricks/honey"
import { type Champion, type Reign, TRICK, noticesFrom } from "./champion"
import { dazeLord, softWhenDazed } from "./daze"

/** Its cake stands so far beside it, towards the middle of the room. */
const CAKE_ASIDE = 2.5 * CELL
const CAKE_WIDE = 0.7 * CELL
/** Whoever stands still there for so long has agreed to all of it. */
export const EATS_STEPS = 36
const STANDS_STILL = 2
/** What it does good, as a part of all of the hero's health. */
const CAKE_HEALS = 0.75

const IDLE_STEPS = 26
const WINDUP_STEPS = 48
const REST_STEPS = 34
const WALK_SPEED = 3.4
/** It likes to have so much floor between itself and the hero. */
const NEAR = 5 * CELL
const FAR = 8 * CELL
const NOTICES = 20 * CELL

const PIN_FROM = 1.3 * CELL
const PIN_REACH = 14 * CELL
const OUT_SPEED = 8.5
const HOME_SPEED = 7.8
/** What the pin measures at first, and what sticks to it with each cell. */
const PLAIN = { size: 54, more: 3.4, most: 96 } as const
/** With interest. Even so it can be jumped, by anybody. */
const INTEREST = { size: 70, more: 6, most: 142 } as const
/** After so many blows it has its mind on something else than the pin. */
const FUMBLES_AFTER = 2
const FLAT_STEPS = 115
const OUT = "out"
const HOME = "home"

const gridOf = ({ rooms, at }: Run) => rooms[at].grid

/** Where the cake stands that it offers. */
export const cakeOf = ({ homeX, homeY }: Foe, run: Run) => {
  const grid = gridOf(run)
  const home = { x: homeX, y: homeY }
  const way = homeX > (grid[0].length * CELL) / 2 ? -1 : 1
  const place = (aside: number) => {
    const x = homeX + aside
    const y = walkTo(grid, home, x)
    return y === null ? null : { x, y }
  }
  return place(way * CAKE_ASIDE) ?? place(-way * CAKE_ASIDE) ?? home
}

const tell = (run: Run, foe: Foe, what: string, x = foe.x, y = foe.y) =>
  run.events.push({ type: "feat", kind: foe.kind, what, x, y })

/** It waits for an answer, however long that takes. */
const bargain = (foe: Foe, reign: Reign, run: Run) => {
  const { hero, stats } = run
  foe.vx = 0
  setMood(foe, "idle")
  turnToHero(foe, run)
  const { x, y } = cakeOf(foe, run)
  const isThere = Math.abs(hero.x - x) < CAKE_WIDE && Math.abs(hero.y - y) < 20
  const isStill = Math.abs(hero.vx) < STANDS_STILL && hero.isGrounded
  reign.beat = isThere && isStill ? reign.beat + 1 : 0
  if (reign.beat < EATS_STEPS) return
  reign.beat = 0
  reign.pact = "taken"
  reign.hasCake = false
  const value = Math.round(stats.health * CAKE_HEALS)
  feed(run, value)
  run.events.push({ type: "cake", x, y: y - CELL, value })
  tell(run, foe, "taken", foe.x, foe.y - foe.height)
}

const isOpen = (grid: Grid, foe: Foe, x: number): number | null => {
  const floor = walkTo(grid, foe, x)
  return floor === null || isStoneAt(grid, x, floor - CELL / 2) ? null : floor
}

const termsOf = ({ pact }: Reign) => (pact === "taken" ? INTEREST : PLAIN)

/** Lets go of the pin. */
const letGo = (foe: Foe, reign: Reign) => {
  setMood(foe, "strike")
  foe.solo = OUT
  foe.aimX = foe.x + foe.facing * PIN_FROM
  foe.aimY = foe.y
  reign.beat = 0
  reign.dough = termsOf(reign).size
}

const roll = (foe: Foe, reign: Reign, run: Run) => {
  const grid = gridOf(run)
  const { more, most } = termsOf(reign)
  const speed = foe.solo === OUT ? OUT_SPEED : -HOME_SPEED
  const half = reign.dough / 2
  const next = foe.aimX + foe.facing * speed
  const grown = reign.dough + (more * Math.abs(speed)) / CELL
  reign.dough = Math.min(most, grown)
  if (foe.solo === OUT) {
    const isFar = Math.abs(next - foe.x) > PIN_REACH
    if (isFar || isOpen(grid, foe, next + foe.facing * half) === null) {
      foe.solo = HOME
      run.events.push({ type: "thud", x: foe.aimX, y: foe.aimY })
      return
    }
  } else if ((next - foe.x) * foe.facing < PIN_FROM * 0.6) {
    foe.solo = ""
    if (reign.beat < FUMBLES_AFTER) {
      setMood(foe, "rest")
      return
    }
    tell(run, foe, "flat")
    dazeLord(run, foe, FLAT_STEPS)
    return
  }
  foe.aimX = next
  foe.aimY = isOpen(grid, foe, next) ?? foe.aimY
}

const pace = (foe: Foe, run: Run) => {
  const { x, distance } = wayToHero(foe, run)
  turnToHero(foe, run)
  foe.attack = ""
  const away = Math.abs(x)
  const isNear = distance < noticesFrom(foe, NOTICES)
  const way = away > FAR ? 1 : away < NEAR ? -1 : 0
  const to = foe.x + foe.facing * way * (foe.width / 2 + CELL / 2)
  const mayGo = way !== 0 && isOpen(gridOf(run), foe, to) !== null
  foe.vx = mayGo && isNear ? foe.facing * way * WALK_SPEED : 0
  if (!isNear || foe.moodSteps < IDLE_STEPS || !foe.isGrounded) return
  foe.vx = 0
  foe.attack = TRICK
  setMood(foe, "windup")
}

/**
 * It offers a cake to whoever comes in. Eat it, and be healed, and pay for it: its
 * rolling pin takes up all the more dough. Or hit it, and win the cake with the fight.
 * The pin rolls through the whole room and comes home. Get to it while it waits for
 * that with open arms: two blows, and it forgets to catch.
 */
export const crumbailiff: Champion = {
  name: "Chancellor Shortcrust",
  greeting: "Eat now. Pay later.",
  size: 1.25,
  crown: 14,
  health: 7.5,
  chances: 14,
  gold: 60,
  offers: true,
  traits: {
    parts(foe) {
      const { mood, attack, aimX, aimY, reign } = foe
      if (mood !== "strike" || attack !== TRICK || !reign) return spreadOf(foe)
      const half = reign.dough / 2
      const across = { left: aimX - half, right: aimX + half }
      const box = { ...across, top: aimY - reign.dough, bottom: aimY }
      return [{ box, hurts: true, isHard: true }, ...spreadOf(foe)]
    },
    softness: softWhenDazed,
    onHit() {},
    feels(foe, run) {
      const { reign } = foe
      if (!reign) return
      if (reign.pact === "offered") {
        reign.pact = "refused"
        const { x, y } = cakeOf(foe, run)
        tell(run, foe, "refused", x, y)
      }
      if (foe.mood !== "strike") return
      reign.beat += 1
      if (reign.beat !== FUMBLES_AFTER) return
      tell(run, foe, "fumbles", foe.x, boxOf(foe).top)
    },
  },
  trick: {
    windupSteps: WINDUP_STEPS,
    acts(foe, run) {
      const { reign } = foe
      if (!reign) return
      if (reign.pact === "offered") {
        bargain(foe, reign, run)
        return
      }
      if (foe.mood !== "idle") foe.vx = 0
      switch (foe.mood) {
        case "idle":
          pace(foe, run)
          break
        case "windup":
          if (foe.moodSteps < WINDUP_STEPS - 10) turnToHero(foe, run)
          if (foe.moodSteps >= WINDUP_STEPS) letGo(foe, reign)
          break
        case "strike":
          roll(foe, reign, run)
          break
        case "rest":
          if (foe.moodSteps < REST_STEPS) break
          foe.attack = ""
          setMood(foe, "idle")
          break
      }
    },
  },
}
