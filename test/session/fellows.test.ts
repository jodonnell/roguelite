import { describe, expect, it } from "vitest"
import { NO_BUTTONS } from "@/src/session/buttons"
import { createGame } from "@/src/session/game"
import { fellowsFrom, fellowsStorage } from "@/src/session/fellows"
import { FELLOWS_NAMES } from "@/src/sim/fellows/fellows"
import { createOldFamily } from "../sim/family"

const shelf = () => {
  const texts = new Map<string, string>()
  return {
    texts,
    getItem: (key: string) => texts.get(key) ?? null,
    setItem: (key: string, text: string) => void texts.set(key, text),
  }
}

/** Plays from the title into a castle, and some way on with up held. */
const played = (fun?: (typeof FELLOWS_NAMES)[number]) => {
  const storage = shelf()
  const game = createGame({
    storage: fun ? fellowsStorage(storage, fun, 5) : storage,
    seed: 5,
    fellows: fun,
  })
  if (!fun) {
    const { family } = createOldFamily()
    // One of them lives, and could be sent again.
    game.legacy.family.push(...family, { ...family[0], cameHome: true })
  }
  const offered: string[] = []
  for (let i = 0; i < 2000 && game.screen.name !== "run"; i += 1) {
    if (game.screen.name === "ringers")
      offered.push(...game.screen.ringers.map(({ name }) => name))
    const isGo = game.screen.name === "upgrades" && game.screen.chosen !== "go"
    const isOn = i % 40 === 39
    game.step({ ...NO_BUTTONS, pause: isOn && isGo, confirm: isOn && !isGo })
  }
  if (game.screen.name !== "run") throw new Error("Nobody set out")
  const { run } = game.screen
  const sent = run.ringer.name
  for (let i = 0; i < 200; i += 1) game.step({ ...NO_BUTTONS, up: true })
  return { game, run, sent, offered, storage }
}

describe("the ideas about the family", () => {
  it("are only there where they are asked for", () => {
    const from = (text: string) => fellowsFrom(new URLSearchParams(text))
    expect(from("")).toBeUndefined()
    expect(from("fun=relief")).toBeUndefined()
    expect(from("debug")).toBeUndefined()
    expect(from("debug&fun=teapot")).toBeUndefined()
    expect(from("debug&fun=relief")).toBe("relief")
    expect(from("debug&fun=piggyback")).toBe("piggyback")
  })

  it("leave the plain game as it is", () => {
    const { game, run, sent, offered, storage } = played()
    expect("fellows" in run).toBe(false)
    expect(run.ringer.name).toBe(sent)
    expect(offered).not.toContain(createOldFamily().family[0].name)
    expect(game.legacy.family.every((one) => !("carried" in one))).toBe(true)
    expect([...storage.texts.keys()].some((key) => key.includes("fun"))).toBe(
      false,
    )
  })

  it.each(FELLOWS_NAMES)("have a save of their own: %s", (fun) => {
    const { run, storage } = played(fun)
    expect(run.fellows?.name).toBe(fun)
    expect(
      [...storage.texts.keys()].every((key) => key.startsWith("fun-")),
    ).toBe(true)
  })
})
