import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import { createGame, type Game, LIGHT_STEPS } from "@/src/session/game"
import { createPlayer } from "@/src/session/replay/play"
import type { Replay } from "@/src/session/replay/replay"
import { openCards } from "@/src/sim/finds/offers"
import { affordable } from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import { createOldFamily } from "@/test/sim/family"
import { fakeStorage } from "../fakeStorage"
import { record, throughFile } from "./written"

const setup = () => {
  const { recorder, all } = record()
  const game = createGame({ storage: fakeStorage(), seed: 5, recorder })
  game.legacy.family.push(...createOldFamily().family)
  game.legacy.gold = 5000
  return { game, recorder, all }
}
const wait = (game: Game, steps: number) => {
  for (let i = 0; i < steps; i += 1) game.step(NO_BUTTONS)
}
const press = (game: Game, button: keyof Buttons) => {
  wait(game, 30)
  game.step({ ...NO_BUTTONS, [button]: true })
}
const runOf = ({ screen }: Game): Run => {
  if (screen.name !== "run") throw new Error(`On the screen ${screen.name}`)
  return screen.run
}
/** From the title through the pages into the castle. */
const toRun = (game: Game) => {
  for (let i = 0; i < 9 && game.screen.name !== "run"; i += 1) {
    // It keeps its gold, and goes on.
    if (game.screen.name === "upgrades") press(game, "pause")
    press(game, "confirm")
  }
  return runOf(game)
}
const toEnd = (game: Game) => {
  for (let i = 0; i < 600 && game.screen.name === "run"; i += 1) wait(game, 1)
}
const again = (replay: Replay) => {
  const player = createPlayer(throughFile(replay))
  while (player.play());
  return player
}

it("writes down a whole run, with all that comes from outside", () => {
  const { game, recorder, all } = setup()
  const run = toRun(game)
  // The key that led in is still held.
  game.step({ ...NO_BUTTONS, confirm: true, jump: true })
  wait(game, 20)
  for (let i = 0; i < 300; i += 1) {
    // Somebody finds it too hard, and uses a mouse and the keys for the volume.
    if (i === 90) run.help = { harm: 0.5, pace: 0.6 }
    game.step(
      { ...NO_BUTTONS, right: i % 90 < 60, attack: i % 30 < 3, mute: i > 250 },
      i % 30 < 3 ? -1 : 0,
    )
  }
  recorder.flush()
  const [replay] = all()
  expect(replay.length).toBe(321)
  const player = again(replay)
  expect(player.strayed).toBe(null)
  expect(JSON.stringify(player.run)).toBe(JSON.stringify(run))
})

it("knows which card a mouse has pointed at", () => {
  const { game, recorder, all } = setup()
  const first = toRun(game)
  wait(game, 5)
  // Written down from here on, as if it was kept with its cards on the table.
  const kept: Run = JSON.parse(JSON.stringify(first))
  openCards(kept, ["shopkeepersThumb", "tickingParcel", "unclesSavings"])
  Object.assign(game.screen, { run: kept })
  recorder.sees(
    { name: "title", choices: [], kept: null, isAsking: false },
    game.legacy,
  )
  wait(game, 40)
  game.choose(2)
  wait(game, 2)
  press(game, "confirm")
  wait(game, 30)
  recorder.flush()
  const replay = all().at(-1)!
  expect(kept.finds.has).toEqual(["unclesSavings"])
  const player = again(replay)
  expect(player.strayed).toBe(null)
  expect(player.run.finds.has).toEqual(["unclesSavings"])
})

it("tells where a run that went another way goes astray", () => {
  const { game, all, recorder } = setup()
  const run = toRun(game)
  wait(game, 400)
  run.gold += 1
  wait(game, 400)
  recorder.flush()
  const { strayed } = again(all()[0])
  expect(strayed).toBe(600)
})

it("notes the pages between runs, what was bought there, and a pause", () => {
  const { game, all } = setup()
  toRun(game)
  press(game, "pause")
  wait(game, 50)
  press(game, "pause")
  wait(game, 10)
  runOf(game).ending = "home"
  toEnd(game)
  wait(game, LIGHT_STEPS)
  press(game, "confirm")
  expect(game.screen.name).toBe("heirs")
  press(game, "confirm")
  wait(game, 30)
  const { gold } = game.legacy
  const [feather] = affordable(game.legacy)
  game.choose(feather)
  press(game, "confirm")
  game.choose("go")
  press(game, "confirm")
  expect(game.screen.name).toBe("run")
  wait(game, 30)
  runOf(game).ending = "home"
  toEnd(game)
  const [first, second] = all()
  expect(first.before.map(({ page }) => page)).toEqual([
    "title",
    "heirs",
    "upgrades",
  ])
  expect(first.pauses.length).toBe(1)
  expect(first.pauses[0][1]).toBeGreaterThan(50)
  expect(first.result.ending).toBe("home")
  // They belong to both: they came after the one, and led to the other.
  expect(second.before.map(({ page }) => page)).toEqual([
    "summary",
    "heirs",
    "upgrades",
  ])
  expect(first.after.length).toBeGreaterThan(0)
  const hen = second.before[2]
  expect(hen.chose).toBe("go")
  expect(hen.bought).toEqual([`upgrade ${feather}: 1`])
  expect(hen.gold?.[0]).toBe(gold)
  expect(hen.gold?.[1]).toBeLessThan(gold)
})

it("lets the game go on if a run can't be written down", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
  const { recorder } = record((): void => {
    throw new Error("It is full")
  })
  const game = createGame({ storage: fakeStorage(), seed: 5, recorder })
  const run = toRun(game)
  wait(game, 10)
  recorder.flush()
  wait(game, 10)
  expect(run.step).toBeGreaterThan(15)
  expect(warn).toHaveBeenCalledTimes(1)
  warn.mockRestore()
})
