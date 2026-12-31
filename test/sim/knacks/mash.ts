import { expect } from "vitest"
import { boxOf } from "@/src/sim/body"
import { CELL, SCREEN_COLUMNS, SCREEN_ROWS } from "@/src/sim/grid"
import type { Input } from "@/src/sim/input"
import { draw, type Keeper } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { play } from "../play"

/** Presses whatever comes, and mostly for a while. */
export const mash = (run: Run, steps: number, seed: number) => {
  const keeper: Keeper = { random: seed }
  let keys: Partial<Input> = {}
  for (let i = 0; i < steps && !run.ending; i += 1) {
    if (i % 9 === 0) {
      const has = (odds: number) => draw(keeper, odds) === 0
      const near = run.rooms[run.at].foes[0]
      const isLeft = near.x < run.hero.x
      keys = {
        left: isLeft && !has(4),
        right: !isLeft && !has(4),
        up: has(6),
        down: has(5),
        jump: has(3),
        attack: !has(3),
        spell: has(2),
        dash: has(6),
      }
    }
    run.hero.safeSteps = 100
    play(run, keys, 1)
    for (const foe of run.rooms[run.at].foes) {
      const { left, right } = boxOf(foe)
      expect(left).toBeGreaterThan(0)
      expect(right).toBeLessThan(SCREEN_COLUMNS * CELL)
      expect(foe.y).toBeLessThan(SCREEN_ROWS * CELL)
    }
  }
}
