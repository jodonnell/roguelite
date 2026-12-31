import { beforeEach, describe, expect, it } from "vitest"
import { createBindings } from "@/src/session/bindings"
import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import { createComfort } from "@/src/session/comfort"
import { BINDING_ROWS, createMenu } from "@/src/session/menu"
import { createVolume } from "@/src/session/volume"
import { createMenuListener } from "@/src/sound/pages/keys"
import { fakeStorage } from "../session/fakeStorage"

/** The page of the keys, and an ear for it. */
const setup = () => {
  const storage = fakeStorage()
  const bindings = createBindings(storage)
  let hearKey: ((code: string) => void) | null = null
  const menu = createMenu({
    volume: createVolume(storage),
    comfort: createComfort(storage),
    bindings,
    fullScreen: { isOn: false, canBe: true, toggle() {} },
    setListener: (listener) => {
      hearKey = listener
    },
    showRumble() {},
    quit() {},
  })
  const listen = createMenuListener(menu, bindings)
  const heard: string[] = []
  const step = (held: Partial<Buttons> = {}) => {
    menu.step({ ...NO_BUTTONS, ...held }, { name: "title" })
    const what = listen()
    if (what) heard.push(what)
  }
  const press = (button: keyof Buttons) => {
    step({ [button]: true })
    step()
  }
  press("down")
  press("confirm")
  while (menu.option !== "bindings") press("down")
  press("confirm")
  heard.length = 0
  /** A key is pressed between two steps, as it is in a browser. */
  const type = (code: string) => {
    hearKey?.(code)
    step()
  }
  return { menu, heard, press, step, type }
}

let all: ReturnType<typeof setup>
beforeEach(() => {
  all = setup()
})

describe("the page of the keys", () => {
  it("is heard to wait for a key, and to get it", () => {
    const { press, type, heard } = all
    press("confirm")
    for (let i = 0; i < 100; i += 1) all.step()
    expect(heard).toEqual(["waits"])
    type("KeyP")
    expect(heard).toEqual(["waits", "set"])
  })

  it("refuses a key that can't be set, and waits on", () => {
    const { press, type, heard, menu } = all
    press("confirm")
    type("Enter")
    expect(heard).toEqual(["waits", "refused"])
    expect(menu.isListening).toBe(true)
  })

  it("sets nothing if it is left", () => {
    const { press, type, heard } = all
    press("confirm")
    type("Escape")
    expect(heard).toEqual(["waits", "chose"])
  })

  it("is heard to be as it was, as often as one likes", () => {
    const { press, heard, menu } = all
    while (menu.binding.row !== BINDING_ROWS.at(-1)) press("down")
    heard.length = 0
    press("confirm")
    press("confirm")
    expect(heard).toEqual(["reset", "reset"])
  })
})
