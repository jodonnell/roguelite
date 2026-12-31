import { type Foe, FOE_GRAVITY, setMood } from "@/src/sim/foes/foe"
import { CELL, ceilingAbove } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { bothTo, daze, flyThere, type Pair } from "./pair"

const WITHIN = 9 * CELL
const FETCH_SPEED = 8
const FETCH_STEPS = 100
/** It flies slower than a hero runs. */
const CARRY_SPEED = 6.4
const CARRY_STEPS = 130
/** So much air is between the pot and the head of the hero. */
const OVER = 3 * CELL
const NEAR = 16
/** Then it hangs still, and only now it can let go. */
const HANG_STEPS = 28
const DROP_SPEED = 13
const DROP_STEPS = 70
const SPLASHES = [
  [3.4, -9],
  [7, -7],
] as const
const DAZED_STEPS = 100

/** Whatever goes farther than a cell in one step gets into walls. */
const MOST_PULL = CELL / 2
const pull = (far: number) => Math.max(-MOST_PULL, Math.min(MOST_PULL, far))

/** The pot hangs right under the book. If it was left behind, it catches up. */
const hang = (pot: Foe, book: Foe) => {
  pot.vx = pull(book.x + book.vx - pot.x)
  pot.vy = pull(book.y + book.vy + pot.height - pot.y) - FOE_GRAVITY
}
/** Pulled any further aside, it would get through the wall that holds it back. */
const isTorn = (pot: Foe, book: Foe) =>
  Math.abs(pot.x - book.x) > pot.width / 2 ||
  Math.hypot(pot.x - book.x, pot.y - pot.height - book.y) > CELL

const splash = (run: Run, pot: Foe) => {
  run.events.push({ type: "splash", x: pot.x, y: pot.y })
  for (const way of [1, -1]) {
    for (const [vx, vy] of SPLASHES) {
      launch(run, {
        look: "blot",
        size: 28,
        damage: 12,
        gravity: 0.5,
        x: pot.x + (way * pot.width) / 2,
        y: pot.y - pot.height / 2,
        vx: vx * way,
        vy,
      })
    }
  }
}

/**
 * A book picks up an inkpot, carries it over the hero, and lets go. Step aside when
 * it hangs still, or hit the book: then the pot comes down where it is.
 */
export const airMail: Pair = {
  name: "Air Mail",
  leads: ["biter"],
  mates: ["sloshpot"],
  fits({ lead, mate }, { hero }) {
    return (
      mate.isGrounded &&
      Math.hypot(lead.x - mate.x, lead.y - mate.y) < WITHIN &&
      Math.abs(hero.x - mate.x) < WITHIN + 2 * CELL &&
      mate.y - hero.y < 4 * CELL
    )
  },
  act(team, run, beat) {
    const { lead: book, mate: pot } = team
    const { hero } = run
    switch (beat) {
      case 0: {
        pot.vx = 0
        book.facing = pot.x < book.x ? -1 : 1
        if (book.moodSteps > FETCH_STEPS) return "done"
        if (!flyThere(book, pot.x, pot.y - pot.height, FETCH_SPEED)) return "on"
        bothTo(team, "windup")
        return "next"
      }
      case 1: {
        const { grid } = run.rooms[run.at]
        const roof = ceilingAbove(grid, hero.x, hero.y - hero.height)
        const least = roof + book.height + 8
        const y = Math.max(least, hero.y - hero.height - OVER - pot.height)
        flyThere(book, hero.x, y, CARRY_SPEED)
        if (Math.abs(book.vx) > 1) book.facing = book.vx < 0 ? -1 : 1
        if (book.moodSteps > CARRY_STEPS || isTorn(pot, book)) return "done"
        hang(pot, book)
        const isOver = Math.abs(hero.x - book.x) < NEAR
        const isHigh = hero.y - hero.height - pot.y > CELL
        if (!isOver || !isHigh) return "on"
        setMood(book, "windup")
        return "next"
      }
      case 2:
        book.vx = 0
        book.vy = 0
        hang(pot, book)
        if (book.moodSteps < HANG_STEPS) return "on"
        bothTo(team, "strike")
        pot.isGrounded = false
        pot.vy = DROP_SPEED
        return "next"
      default:
        pot.vx = 0
        book.vx = 0
        book.vy = -2.5
        if (!pot.isGrounded) return pot.moodSteps > DROP_STEPS ? "done" : "on"
        splash(run, pot)
        setMood(book, "rest")
        daze(pot, DAZED_STEPS)
        return "done"
    }
  },
  breaks({ mate: pot }) {
    if (!pot || pot.isGrounded) return
    // It falls on its head, and hurts nobody but itself.
    pot.vx = 0
    pot.safeSteps = 24
    daze(pot, DAZED_STEPS)
  },
}
