import { type HeroName, heroes } from "@/src/sim/heroes"
import { CELL } from "@/src/sim/grid"
import { hitTraps } from "@/src/sim/stepTraps"
import { gapsOf, GOOD_LINES } from "@/src/sim/traps/lastword"
import { farOf, middleOf } from "@/src/sim/traps/trap"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import {
  FLOOR,
  hallWith,
  isHurt,
  putFoe,
  putHero,
  trapIn,
  until,
} from "./stage"
import { PLANS } from "./plans"

const start = () => {
  const { run, trap } = hallWith(PLANS.lastword)
  return { run, box: trap.box }
}
const pullLever = (run: Run) => {
  const { x, y } = farOf(trapIn(run))
  const box = { left: x - 5, right: x + 5, top: y - 5, bottom: y + 5 }
  hitTraps(run, box, { direction: 1, isPlunge: false, struck: [] })
}
const gapNear = (run: Run) => {
  const middles = gapsOf(trapIn(run)).map(middleOf)
  const away = (x: number) => Math.abs(x - run.hero.x)
  return middles.toSorted((a, b) => away(a) - away(b))[0]
}
/** Runs to the nearest opening of the word, and stands there until it is up again. */
const hideInWord = (run: Run) => {
  until(run, "windup")
  play(run, {}, 12)
  const x = gapNear(run)
  // Some are heavy and slide on, so it steers all the way.
  while (trapIn(run).mood !== "rest") {
    const away = x - run.hero.x
    const isThere = Math.abs(away) < run.hero.width / 2
    play(run, isThere ? {} : away < 0 ? { left: true } : { right: true }, 1)
  }
}

describe("the last word", () => {
  it("comes down on who stands under one of its letters", () => {
    const { run, box } = start()
    putHero(run, middleOf(box))
    until(run, "strike")
    playUntil(run, isHurt, {}, 30)
  })

  it("leaves whoever goes round under it alone until a foot is on the paper", () => {
    const { run, box } = start()
    putHero(run, box.left - CELL)
    play(run, {}, 300)
    expect(trapIn(run).mood).toBe("idle")
  })

  it.each(Object.keys(heroes) as HeroName[])(
    "gives the %s time to get into an opening, from the worst place",
    (name) => {
      const { run, trap } = hallWith(PLANS.lastword, {
        heir: { name: "Wren", hero: name, quirk: "storyteller" },
        stats: heroes[name].stats,
      })
      putHero(run, middleOf(trap.box))
      hideInWord(run)
      expect(isHurt(run)).toBe(false)
    },
  )

  it("moves on with each line, so that nobody can stay where it was safe", () => {
    const { run, box } = start()
    putHero(run, middleOf(box))
    hideInWord(run)
    until(run, "strike")
    playUntil(run, isHurt, {}, 30)
  })

  it("pays for each good line, and lets everybody by after the last", () => {
    const { run, box } = start()
    putHero(run, middleOf(box))
    for (let line = 0; line < GOOD_LINES; line += 1) {
      const { gold } = run
      hideInWord(run)
      until(run, "idle")
      expect(run.gold).toBeGreaterThan(gold)
    }
    expect(isHurt(run)).toBe(false)
    expect(trapIn(run).isSpent).toBe(true)
    putHero(run, middleOf(box))
    play(run, {}, 400)
    expect(isHurt(run)).toBe(false)
  })

  it("prints foes when its lever is struck, also once the page is full", () => {
    const { run, box } = start()
    trapIn(run).isSpent = true
    const foe = putFoe(run, middleOf(box))
    const { health } = foe
    putHero(run, box.left - CELL)
    pullLever(run)
    playUntil(run, () => foe.health < health, {}, 80)
    expect(isHurt(run)).toBe(false)
  })

  it("has openings that a hero fits into, down on the floor", () => {
    const { run } = start()
    for (const { left, right, top, bottom } of gapsOf(trapIn(run))) {
      expect(right - left).toBeGreaterThan(run.hero.width * 2)
      expect(bottom - top).toBeGreaterThan(run.hero.height)
      expect(bottom).toBe(FLOOR * CELL)
    }
  })
})
