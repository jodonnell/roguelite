import { describe, expect, it } from "vitest"
import { fakeStorage } from "@/test/session/fakeStorage"
import { funStorage } from "@/src/session/fun"
import { NO_BUTTONS } from "@/src/session/buttons"
import { createGame } from "@/src/session/game"
import { createFun } from "@/src/sim/fun"
import { type FunName, isFunName } from "@/src/sim/fun/fun"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { newRun } from "../play"

const MINUTE = 60 * 60

/** Runs to and fro, jumps and strikes, always in the same way. */
const keysAt = (at: number, more: Partial<Input> = {}): Input => ({
  ...NO_INPUT,
  right: at % 400 < 260,
  left: at % 400 >= 300,
  jump: at % 90 < 20,
  attack: at % 34 < 6,
  spell: at % 250 < 4,
  ...more,
})

const begin = (hero: HeroName, fun?: FunName): Run => {
  const run = newRun({
    seed: 4,
    ringer: { name: "Wren", hero, quirk: "storyteller" },
    stats: { ...heroes[hero].stats, health: 5000 },
  })
  if (fun) run.fun = createFun(fun)
  return run
}

describe("the plain game", () => {
  it("knows nothing of what is only tried out", () => {
    const game = createGame({ storage: fakeStorage(), seed: 5 })
    for (let i = 0; i < 1200 && game.screen.name !== "run"; i += 1)
      game.step({ ...NO_BUTTONS, confirm: i % 60 === 0 })
    const { screen } = game
    if (screen.name !== "run") throw new Error("Nobody has set out")
    expect("fun" in screen.run).toBe(false)
    for (let i = 0; i < 300; i += 1) {
      game.step({ ...NO_BUTTONS, ...keysAt(i, { down: i % 40 < 3 }) })
      expect(screen.run.events.some(({ type }) => type === "fun")).toBe(false)
    }
    expect("fun" in screen.run).toBe(false)
  })

  // What is there only to be tried changes no rule by being there: each step is the same.
  it.each(Object.keys(heroes) as HeroName[])(
    "goes on step by step as it does where nobody tries anything: %s",
    (hero) => {
      const [plain, tried] = [begin(hero), begin(hero, "boo")]
      for (let i = 0; i < MINUTE / 3; i += 1) {
        for (const run of [plain, tried])
          stepRun(run, keysAt(i, { dash: i % 70 < 3 }))
      }
      const { fun, ...rest } = tried
      expect(fun).toBeDefined()
      expect(rest).toEqual(plain)
    },
  )

  it("goes on as ever until one dashes through a crack", () => {
    const [plain, tried] = [begin("bellguard"), begin("bellguard", "crack")]
    for (let i = 0; i < MINUTE / 3; i += 1) {
      for (const run of [plain, tried]) stepRun(run, keysAt(i))
      tried.events = tried.events.filter(({ type }) => type !== "fun")
    }
    const { fun: _, ...rest } = tried
    expect(rest).toEqual(plain)
  })

  it("has a save that nothing else writes to", () => {
    const storage = fakeStorage({ legacy: "mine" })
    const own = funStorage(storage, "boo", 5)
    own.setItem("legacy", "tried")
    expect(storage.getItem("legacy")).toBe("mine")
  })

  it("has no other names for it", () => {
    expect(isFunName(null)).toBe(false)
    expect(isFunName("teapot")).toBe(false)
  })
})
