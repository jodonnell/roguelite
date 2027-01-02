import { heapsOf } from "@/src/sim/heaps"
import { candleNames } from "@/src/sim/candles"
import { describe, expect, it } from "vitest"
import { NO_BUTTONS } from "@/src/session/buttons"
import { HEN_DOORS } from "@/src/session/doors"
import { createGame } from "@/src/session/game"
import { loadLegacy } from "@/src/session/save"
import { deedOf } from "@/src/sim/deeds"
import { setNames } from "@/src/sim/gear"
import { createLegacy, type Legacy } from "@/src/sim/legacy"
import { draw, type Keeper, pick, seedRandom } from "@/src/sim/random"
import { FIRST_UPGRADE } from "@/src/sim/firstCastle"
import { upgrades } from "@/src/sim/upgrades"
import { createOldFamily } from "../sim/family"
import { someOf } from "../sim/gear/dress"
import { fakeStorage } from "../session/fakeStorage"

/*
 * Somebody who presses whatever there is on all pages between the runs, for a whole
 * family. Its runs are short: they end after a few steps, some of them won.
 */

const WAYS = ["left", "right", "up", "down"] as const
const OTHERS = [
  "confirm",
  "confirm",
  "jump",
  "attack",
  "pause",
  "back",
] as const
/** Whoever hasn't come into a castle after so many presses is stuck. */
const MOST_PRESSES = 3000
const RUNS = 14
/** Only who has beaten a lord meets the gate: one new family in three never does. */
const SEEDS = [31, 32, 33, 34, 35]

const isLucky = (keeper: Keeper, percent: number) => draw(keeper, 100) < percent

const families: Record<string, (seed: number) => Legacy> = {
  "a new family": createLegacy,
  "an old family": createOldFamily,
  "a rich family": (seed) => ({
    ...createOldFamily(seed),
    gold: 60_000,
    bosses: 6,
    lore: { ...createLegacy(seed).lore, hasSmallDoor: true },
  }),
}

describe.each(Object.keys(families))("%s", (name) => {
  const seen = new Set<string>()
  it.each(SEEDS)("gets through the pages that it meets: %i", (seed) => {
    const keeper = { random: seedRandom(seed) }
    const storage = fakeStorage({
      legacy: JSON.stringify(families[name](seed)),
    })
    let game = createGame({ storage, seed })
    let presses = 0
    let runs = 0
    const tap = (button: keyof typeof NO_BUTTONS) => {
      game.step({ ...NO_BUTTONS, [button]: true })
      game.step(NO_BUTTONS)
    }
    while (runs < RUNS) {
      const { screen } = game
      seen.add(screen.name)
      if (screen.name === "run") {
        const { run, day } = screen
        const { gold: had, deeds } = game.legacy
        const known = [...deeds]
        // The castle of a day pays once.
        const mayPay = !day || !game.legacy.days.some((one) => one.hasPaid)
        for (let i = 0; i < 20; i += 1) {
          game.step({ ...NO_BUTTONS, right: true })
        }
        run.gold += draw(keeper, 300)
        const set = setNames[draw(keeper, setNames.length)]
        const found = Object.values(someOf(set, draw(keeper, 5), 1))
        run.gear.prints.push(...found)
        run.ending = pick(keeper, ["won", "home", "fallen", "fallen"] as const)
        // The later parts of the end are only told to those with enough candles.
        run.candles.lit = [...candleNames]
        const pays = mayPay && run.ending !== "fallen"
        // The first of all has some in its boots.
        const boots = game.legacy.family.length === 0 && !day
        const least = boots ? upgrades[FIRST_UPGRADE].cost : 0
        while (game.screen === screen) game.step(NO_BUTTONS)
        const rewards = deeds
          .filter((deed) => !known.includes(deed))
          .map((deed) => deedOf(deed).reward)
          .reduce((sum, one) => sum + (one.type === "gold" ? one.gold : 0), 0)
        // A part of the purse of whoever falls gets home, but not from the castle of a day.
        const part = run.ending === "fallen" && !day ? heapsOf(run).home : 0
        const brought = pays ? run.gold : part
        const expected = had + rewards + Math.max(least, brought)
        expect(game.legacy.gold).toBe(expected)
        presses = 0
        runs += 1
        continue
      }
      // It looks ahead for the painter, who must change nothing by that.
      if (isLucky(keeper, 5)) {
        const before = JSON.stringify(game.legacy)
        game.foresee()
        expect(JSON.stringify(game.legacy)).toBe(before)
      }
      for (let i = draw(keeper, 30); i > 0; i -= 1) game.step(NO_BUTTONS)
      if (screen.name === "title" && isLucky(keeper, 40)) {
        const pages = ["smallDoor", "daily", "chronicle"] as const
        const open = pages.filter((page) => screen.choices.includes(page))
        if (open.length > 0) game.open(open[draw(keeper, open.length)])
      } else {
        // A mouse may point at one of the doors over the hen.
        if (isLucky(keeper, 4)) game.choose(pick(keeper, HEN_DOORS))
        const keys = isLucky(keeper, 60) ? WAYS : OTHERS
        // There is much to see in the belfry, and only one key that does anything.
        tap(screen.name === "belfry" ? "confirm" : pick(keeper, keys))
      }
      presses += 1
      expect(presses, `stuck at ${game.screen.name}`).toBeLessThan(MOST_PRESSES)
      expect(game.legacy.gold).toBeGreaterThanOrEqual(0)
      // Whoever closes the game at any time finds all as it was.
      if (game.screen.name !== "run" && isLucky(keeper, 2)) {
        // The heirs that are drawn next aren't settled before one sets out.
        const kept = { ...loadLegacy(storage, 99), random: game.legacy.random }
        expect(kept).toEqual(JSON.parse(JSON.stringify(game.legacy)))
        game = createGame({ storage, seed })
      }
    }
  })

  it("has met all pages", () => {
    const all =
      "belfry chronicle daily ending gate heirs run summary title upgrades"
    for (const page of [...all.split(" "), "wardrobe"])
      expect(seen).toContain(page)
  })
})
