import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import { createBindings } from "@/src/session/bindings"
import { createComfort } from "@/src/session/comfort"
import { createCounting } from "@/src/session/counting"
import {
  createDebugDesk,
  DEBUG_ROWS,
  type DebugChoice,
} from "@/src/session/debug"
import { createGame } from "@/src/session/game"
import { createMenu } from "@/src/session/menu"
import { createVolume } from "@/src/session/volume"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { HANDS } from "../tester/hands"
import { writeDown } from "@/src/sim/writeDown"
import { createOldFamily } from "../sim/family"
import { fakeStorage } from "./fakeStorage"
import { walkOut } from "./playing"
import { record, throughFile } from "./replay/written"
import { createPlayer } from "@/src/session/replay/play"
import { checksumOf } from "@/src/session/replay/checksum"

const setup = (texts: Readonly<Record<string, string>> = {}) => {
  const kept = new Map(Object.entries(texts))
  const storage = {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, text: string) => void kept.set(key, text),
  }
  /** All that is kept but the page's own choice. */
  const saved = () =>
    JSON.stringify([...kept].filter(([key]) => key !== "debug"))
  const { recorder, all } = record()
  const game = createGame({ storage, seed: 5, recorder })
  const debug = createDebugDesk(storage)
  const menu = createMenu({
    volume: createVolume(storage),
    comfort: createComfort(storage),
    bindings: createBindings(storage),
    fullScreen: { isOn: false, canBe: true, toggle() {} },
    quit() {},
    setListener() {},
    showRumble() {},
    debug,
    tryOut: game.tryOut,
  })
  const step = (held: Partial<Buttons> = {}) =>
    game.step(menu.step({ ...NO_BUTTONS, ...held }, game.screen))
  const wait = (steps: number) => {
    for (let i = 0; i < steps; i += 1) step()
  }
  const press = (button: keyof Buttons, times = 1) => {
    for (let i = 0; i < times; i += 1) {
      step({ [button]: true })
      step()
    }
  }
  const runNow = () => {
    if (game.screen.name !== "run") throw new Error(game.screen.name)
    return game.screen
  }
  wait(2)
  return { saved, game, debug, menu, step, wait, press, runNow, all, recorder }
}
type Set = ReturnType<typeof setup>

/** Presses a button until something is so. */
const pressUntil = (
  { press }: Set,
  button: keyof Buttons,
  isSo: () => boolean,
) => {
  for (let i = 0; i < 30 && !isSo(); i += 1) press(button)
  expect(isSo()).toBe(true)
}
/** From the title or the pause. */
const toDebug = (set: Set) => {
  const { press, menu, game } = set
  const { screen } = game
  set.wait(STEPS_PER_SECOND)
  if (screen.name === "title")
    pressUntil(set, "down", () => menu.title === "options")
  else if (!set.runNow().isPaused) press("pause")
  press("confirm")
  expect(menu.page).toBe("options")
  pressUntil(set, "up", () => menu.option === "debug")
  press("confirm")
  expect(menu.page).toBe("debug")
}

const oldSave = () => ({ legacy: JSON.stringify(createOldFamily(5)) })
/** Plays as somebody does who hits everything, and lets nobody hurry. */
const play = ({ step, runNow }: Set, seconds: number) => {
  const hands = HANDS.mashing({ random: 7 })
  for (let i = 0; i < seconds * STEPS_PER_SECOND; i += 1) {
    const { run } = runNow()
    if (run.ending) return
    step(hands(run))
  }
}
const fall = (set: Set) => {
  const { run } = set.runNow()
  run.ending ??= "fallen"
  for (let i = 0; i < 20 * STEPS_PER_SECOND && !set.menu.page; i += 1)
    set.step()
}

describe("the debug page", () => {
  it("is the last of the options, and leads back to them", () => {
    const set = setup()
    toDebug(set)
    set.press("back")
    expect(set.menu.page).toBe("options")
  })

  it("goes with one press to what the keys are at", () => {
    const set = setup()
    toDebug(set)
    set.press("down")
    set.press("right")
    const { place } = set.debug.next
    set.press("confirm")
    expect(set.menu.page).toBe(null)
    expect(set.runNow().debug?.place).toBe(place)
    expect(set.runNow().run.part).toBe(1)
  })

  it("lets one choose in every other row, and goes from there too", () => {
    const set = setup()
    toDebug(set)
    const before = set.debug.choice
    const rows = DEBUG_ROWS.filter(({ sets }) => sets !== "place")
    set.press("up", rows.length)
    for (const _ of rows) {
      set.press("right")
      set.press("down")
    }
    const now = set.debug.choice
    for (const { sets } of rows) expect(now[sets]).not.toBe(before[sets])
    set.press("up")
    set.press("confirm")
    expect(set.runNow().run.heir.hero).toBe(now.hero)
    expect(set.runNow().run.cannotFall).toBe(true)
    expect(set.runNow().debug).toEqual(now)
  })

  it("still has chosen what it had when the game is opened again", () => {
    const texts = new Map<string, string>()
    const storage = {
      getItem: (key: string) => texts.get(key) ?? null,
      setItem: (key: string, text: string) => void texts.set(key, text),
    }
    const desk = createDebugDesk(storage)
    desk.pointAt(3, 1)
    desk.take()
    expect(createDebugDesk(storage).choice).toEqual(desk.choice)
    expect(createDebugDesk(storage).at).toEqual(desk.at)
  })

  it("begins anew if what was kept is no longer there", () => {
    const fresh = createDebugDesk(fakeStorage()).choice
    for (const text of ['{"place":"gone"}', "null", "x", '{"hero":3}']) {
      const desk = createDebugDesk(fakeStorage({ debug: text }))
      expect(desk.choice).toEqual(fresh)
    }
  })

  it("comes back right after a fall, and goes again with one press", () => {
    const set = setup()
    toDebug(set)
    set.press("confirm")
    const first = set.runNow()
    fall(set)
    expect(set.menu.page).toBe("debug")
    expect(set.game.screen).toMatchObject({ name: "title", tried: first.run })
    set.wait(STEPS_PER_SECOND)
    set.press("confirm")
    expect(set.runNow().debug).toEqual(first.debug)
    expect(set.runNow().run).not.toBe(first.run)
  })

  it("comes back from the pause with one press", () => {
    const set = setup()
    toDebug(set)
    set.press("confirm")
    set.press("pause")
    set.press("clear")
    expect(set.menu.page).toBe("debug")
  })
})

describe("a debug run", () => {
  it("leaves the save as it was, byte for byte", () => {
    const set = setup(oldSave())
    toDebug(set)
    const before = set.saved()
    const family = writeDown(set.game.legacy)
    for (const _ of DEBUG_ROWS) {
      set.press("down")
      set.press("confirm")
      play(set, 15)
      fall(set)
      set.wait(STEPS_PER_SECOND)
    }
    expect(set.saved()).toBe(before)
    expect(writeDown(set.game.legacy)).toBe(family)
  })

  it("keeps a run that it was begun in the middle of", () => {
    const begin = () => {
      const set = setup(oldSave())
      for (let i = 0; i < 9 && set.game.screen.name !== "run"; i += 1) {
        set.wait(STEPS_PER_SECOND)
        set.press("confirm")
      }
      // It is kept at each door.
      walkOut(set.runNow().run)
      play(set, 5)
      return set
    }
    // One closes the game, and the other goes off.
    const closed = begin()
    closed.game.leave()
    const set = begin()
    toDebug(set)
    set.press("confirm")
    expect(set.saved()).toBe(closed.saved())
    play(set, 10)
    fall(set)
    expect(set.saved()).toBe(closed.saved())
    const title = set.game.screen
    if (title.name !== "title") throw new Error(title.name)
    expect(title.kept).not.toBe(null)
    expect(title.choices[0]).toBe("goOn")
  })

  it("isn't counted", () => {
    const send = vi.fn()
    const counting = createCounting({
      comfort: { isCounted: true },
      storage: fakeStorage(),
      today: () => "2031-04-09",
      send,
    })
    const set = setup()
    toDebug(set)
    set.press("confirm")
    for (let i = 0; i < 90 * STEPS_PER_SECOND; i += 1)
      counting.step(set.game, { ...NO_BUTTONS, right: i % 60 < 10 })
    expect(send).not.toHaveBeenCalled()
  })

  it.each(DEBUG_ROWS[0].values.concat("hunter") as string[])(
    "from %s is written down with what was chosen, and goes the same way again",
    (place) => {
      const set = setup()
      const choice: DebugChoice = {
        place,
        strength: "all",
        hero: "miller",
        cannotFall: true,
      }
      set.game.tryOut(choice)
      play(set, 30)
      const { run } = set.runNow()
      set.recorder.flush()
      const replay = throughFile(set.all()[0])
      expect(replay.debug).toEqual(choice)
      const player = createPlayer(replay)
      while (player.play());
      expect(player.strayed).toBe(null)
      expect(checksumOf(player.run)).toBe(checksumOf(run))
    },
  )
})
