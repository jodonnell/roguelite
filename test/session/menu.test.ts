import { createBindings } from "@/src/session/bindings"
import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import { createComfort } from "@/src/session/comfort"
import { createGame } from "@/src/session/game"
import {
  BINDING_ROWS,
  COLUMNS,
  createMenu,
  type Menu,
  OPTION_ROWS,
} from "@/src/session/menu"
import { createVolume } from "@/src/session/volume"
import { writeDown } from "@/src/sim/writeDown"
import { createOldFamily } from "../sim/family"
import { newRun } from "../sim/play"
import { fakeStorage } from "./fakeStorage"

const setup = (texts?: Record<string, string>) => {
  const storage = fakeStorage(texts)
  const parts = {
    volume: createVolume(storage),
    comfort: createComfort(storage),
    bindings: createBindings(storage),
  }
  let hear: ((code: string) => void) | null = null
  const toggle = vi.fn((_onRefused: () => void) => {})
  const showRumble = vi.fn()
  const quit = vi.fn((_onRefused: () => void) => {})
  const menu = createMenu({
    ...parts,
    fullScreen: { isOn: false, canBe: true, toggle },
    quit,
    setListener: (listener) => {
      hear = listener
    },
    showRumble,
    open: (page) => game.open(page),
  })
  const game = createGame({ storage, seed: 5 })
  game.legacy.family.push(...createOldFamily().family)
  /** Goes one step with these held, as the game's loop does. */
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
  const toRun = () => {
    for (let i = 0; i < 3; i += 1) {
      wait(60)
      press("confirm")
    }
    if (game.screen.name !== "run") throw new Error(game.screen.name)
    return game.screen
  }
  wait(2)
  return {
    ...parts,
    menu,
    game,
    quit,
    step,
    wait,
    press,
    toRun,
    toggle,
    showRumble,
    type: (code: string) => hear?.(code),
    isHeard: () => hear !== null,
  }
}
type Set = ReturnType<typeof setup>
let all: Set
beforeEach(() => {
  all = setup()
})

const openOptions = ({ press }: Set) => {
  press("down")
  press("confirm")
}
const goTo = ({ press, menu }: Set, row: Menu["option"]) => {
  while (menu.option !== row) press("down")
}
const openBindings = (set: Set) => {
  openOptions(set)
  goTo(set, "bindings")
  set.press("confirm")
}

describe("the title while a run is kept", () => {
  const withRun = () => {
    const legacy = createOldFamily()
    const run = Object.assign(newRun(), { gold: 30 })
    const text = writeDown({ version: "", legacy, run })
    return setup({ legacy: JSON.stringify(legacy), run: text })
  }

  it("has going on chosen from the start", () => {
    const { menu, press, game } = withRun()
    expect(menu.title).toBe("goOn")
    press("confirm")
    expect(game.screen).toMatchObject({ name: "run", run: { gold: 30 } })
  })

  it("asks whoever begins, and goes on unless the other is chosen", () => {
    const { menu, press, game } = withRun()
    press("right")
    expect(menu.title).toBe("begin")
    press("confirm")
    expect(game.screen).toMatchObject({ name: "title", isAsking: true })
    expect(menu.title).toBe("goOn")
    press("back")
    expect(game.screen).toMatchObject({ name: "title", isAsking: false })
    press("right")
    press("confirm")
    press("right")
    expect(menu.title).toBe("giveUp")
    press("confirm")
    expect(game.screen.name).toBe("summary")
  })
})

describe("the way to the options", () => {
  it("leads from the title, and back to it", () => {
    const { press, menu, game } = all
    press("down")
    expect(menu.title).toBe("options")
    press("confirm")
    expect(menu.page).toBe("options")
    press("pause")
    expect(menu.page).toBe(null)
    expect(game.screen.name).toBe("title")
    press("up")
    press("confirm")
    expect(game.screen.name).toBe("ringers")
  })

  it("leads to the left and right as well, as the choices stand in a row", () => {
    const { press, menu, game } = all
    press("right")
    expect(menu.title).toBe("options")
    press("left")
    expect(menu.title).toBe("begin")
    expect(game.screen.name).toBe("title")
  })

  it("leads from the pause, and the run stands still for all of it", () => {
    const { press, menu, toRun, wait } = all
    const screen = toRun()
    press("pause")
    const { step } = screen.run
    press("confirm")
    expect(menu.page).toBe("options")
    wait(60)
    press("back")
    expect(menu.page).toBe(null)
    expect(screen).toMatchObject({ isPaused: true, run: { step } })
    press("back")
    expect(screen.isPaused).toBe(false)
  })

  it("isn't there in the middle of a run, nor on the pages of the ringers", () => {
    const { press, menu, toRun, wait, game } = all
    press("confirm")
    wait(60)
    press("down")
    press("confirm")
    expect(game.screen.name).toBe("upgrades")
    toRun()
    press("down")
    press("confirm")
    expect(menu.page).toBe(null)
  })

  it("doesn't let the game hear a key that has closed it, until it is let go", () => {
    const { press, menu, toRun, step } = all
    const screen = toRun()
    press("pause")
    press("confirm")
    step({ pause: true })
    expect(menu.page).toBe(null)
    for (let i = 0; i < 5; i += 1) step({ pause: true })
    expect(screen.isPaused).toBe(true)
  })
})

describe("quitting", () => {
  it("is the last choice of the title, and begins nothing", () => {
    const { press, menu, game, quit } = all
    press("up")
    expect(menu.title).toBe("quit")
    press("confirm")
    expect(quit).toHaveBeenCalledOnce()
    expect(game.screen.name).toBe("title")
    // A browser may keep its window.
    quit.mock.calls[0][0]()
    expect(menu.quitting).toBe("refused")
    press("down")
    expect(menu.quitting).toBe(null)
  })

  it("asks again in a run, and forgets it if something else is pressed", () => {
    const { press, toRun, quit, menu } = all
    toRun()
    press("pause")
    press("clear")
    expect(menu.quitting).toBe("asked")
    press("down")
    press("clear")
    expect(quit).not.toHaveBeenCalled()
    press("clear")
    expect(quit).toHaveBeenCalledOnce()
  })

  it("doesn't wait for a yes for ever", () => {
    const { press, toRun, quit, wait, menu } = all
    toRun()
    press("pause")
    press("clear")
    wait(600)
    expect(menu.quitting).toBe(null)
    press("clear")
    expect(quit).not.toHaveBeenCalled()
  })

  it("isn't there while a run goes on", () => {
    const { press, toRun, quit } = all
    toRun()
    press("clear", 3)
    expect(quit).not.toHaveBeenCalled()
  })
})

describe("the options", () => {
  it("can all be reached, and go round at their ends", () => {
    openOptions(all)
    const seen = OPTION_ROWS.map(() => {
      all.press("down")
      return all.menu.option
    })
    expect(new Set(seen)).toEqual(new Set(OPTION_ROWS))
    all.press("up")
    expect(all.menu.option).toBe(OPTION_ROWS.at(-1))
  })

  it("are changed to the sides, at once and with ends", () => {
    openOptions(all)
    const { comfort, volume, press } = all
    goTo(all, "music")
    const { music } = volume.levels
    press("left")
    expect(volume.levels.music).toBe(music - 1)
    goTo(all, "foes")
    press("left")
    expect(comfort.help.pace).toBe(1)
    press("right")
    expect(comfort.help.pace).toBeLessThan(1)
    // A yes goes round.
    press("confirm", 2)
    expect(comfort.help.pace).toBe(1)
  })

  it("go on by themselves while an arrow is held", () => {
    openOptions(all)
    goTo(all, "music")
    for (let i = 0; i < 120; i += 1) all.step({ left: true })
    expect(all.volume.levels.music).toBe(0)
  })

  it("let a new rumble be felt", () => {
    openOptions(all)
    goTo(all, "rumble")
    all.press("right")
    expect(all.showRumble).toHaveBeenCalledOnce()
  })

  it("say so when the browser doesn't fill the screen", () => {
    openOptions(all)
    goTo(all, "screen")
    all.press("confirm")
    expect(all.menu.note).toBe(null)
    all.toggle.mock.calls[0][0]()
    expect(all.menu.note).toEqual({ type: "screenRefused" })
  })
})

describe("the page of the keys", () => {
  beforeEach(() => openBindings(all))
  const point = (row: (typeof BINDING_ROWS)[number], column = 0) =>
    all.menu.pointAtBinding(row, column)

  it("can be gone through in all four directions", () => {
    const { press, menu } = all
    expect(menu.page).toBe("bindings")
    const rows = new Set(
      BINDING_ROWS.map(() => (press("down"), menu.binding.row)),
    )
    expect(rows).toEqual(new Set(BINDING_ROWS))
    const columns = Array.from(
      { length: COLUMNS },
      () => (press("right"), menu.binding.column),
    )
    expect(new Set(columns).size).toBe(COLUMNS)
  })

  it("sets the key that is pressed next", () => {
    const { press, menu, bindings, type } = all
    point("jump")
    press("confirm")
    expect(menu.isListening).toBe(true)
    type("KeyQ")
    expect(menu.isListening).toBe(false)
    expect(bindings.of("jump", "keys")[0]).toBe("KeyQ")
  })

  it("tells with whom a key was swapped", () => {
    const { press, menu, bindings, type } = all
    const [attack] = bindings.of("attack", "keys")
    point("jump")
    press("confirm")
    type(attack)
    expect(menu.note).toEqual({ type: "swapped", other: "attack" })
    press("down")
    expect(menu.note).toBe(null)
  })

  it("points at a new key where it has come to stand", () => {
    const { press, menu, bindings, type } = all
    point("attack", 2)
    press("confirm")
    type("KeyQ")
    const { column } = menu.binding
    expect(bindings.of("attack", "keys")[column]).toBe("KeyQ")
  })

  it("goes on waiting after a key that can't be set", () => {
    const { press, menu, type } = all
    point("jump")
    press("confirm")
    type("F5")
    expect(menu.note).toEqual({ type: "reserved" })
    expect(menu.isListening).toBe(true)
  })

  it("can always be left, also by who has only a gamepad", () => {
    const { press, menu, type, bindings, wait, isHeard } = all
    for (const [column, code] of [
      [0, "Escape"],
      [0, "Pad2"],
      [3, "Escape"],
      [3, "Pad9"],
    ] as const) {
      point("jump", column)
      press("confirm")
      type(code)
      expect(menu.isListening).toBe(false)
      expect(menu.page).toBe("bindings")
    }
    press("confirm")
    wait(60 * 11)
    expect(menu.isListening).toBe(false)
    expect(isHeard()).toBe(false)
    expect(bindings.isFirst).toBe(true)
    press("back")
    expect(menu.page).toBe("options")
  })

  it("brings back all as it was in one step", () => {
    const { press, menu, bindings, type } = all
    point("jump")
    press("confirm")
    type("KeyQ")
    point("reset")
    press("confirm")
    expect(bindings.isFirst).toBe(true)
    expect(menu.note).toEqual({ type: "reset" })
  })

  it("takes a key away, but not the last one", () => {
    const { press, menu, bindings } = all
    point("dash")
    const count = bindings.of("dash", "keys").length
    press("clear", count + 2)
    expect(bindings.of("dash", "keys").length).toBe(1)
    expect(menu.note).toEqual({ type: "last", other: "dash" })
  })

  it("doesn't let a mouse move the place that waits for a key", () => {
    const { press, menu, bindings, type } = all
    point("jump")
    press("confirm")
    menu.pointAtBinding("dash", 0)
    type("KeyQ")
    expect(bindings.actionOf("KeyQ")).toBe("jump")
  })

  it("lets a mouse choose any pane of a row at once", () => {
    const { menu, comfort, volume, toggle } = all
    menu.choosePane("shake", 2)
    menu.choosePane("music", 3)
    menu.choosePane("sounds", -1)
    menu.choosePane("screen", 0)
    expect(comfort.shake).toBe(0)
    expect(volume.levels).toMatchObject({ music: 4, sounds: 0 })
    expect(toggle).not.toHaveBeenCalled()
    menu.choosePane("screen", 1)
    expect(toggle).toHaveBeenCalledOnce()
  })
})
