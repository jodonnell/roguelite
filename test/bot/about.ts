import { expect } from "vitest"
import type { Habits } from "./habits"

/*
 * Holds the bot `player` near the player who was watched. One fight and a few runs are
 * little to go by, so the limits are broad: about half to twice what was counted then.
 */

export const SEEDS = [0, 1, 2, 3, 4, 5].map((i) => 1000 + i * 7919)

export const expectAbout = (habits: Habits, wanted: Partial<Habits>) => {
  for (const [name, value] of Object.entries(wanted)) {
    const found = habits[name as keyof Habits]
    expect(found, name).toBeGreaterThan(value / 2)
    expect(found, name).toBeLessThan(value * 2)
  }
}
