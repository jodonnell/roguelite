// @vitest-environment jsdom
import { describe, expect, it } from "vitest"
import { createBindings } from "@/src/session/bindings"
import { createButtons, NO_BUTTONS } from "@/src/session/buttons"
import { createKeyNames } from "@/src/session/keyNames"
import type { Pad } from "@/src/session/pads"
import { fakeStorage } from "./fakeStorage"

const setup = (gamepads: () => readonly (Pad | null)[] = () => []) => {
  const storage = fakeStorage()
  const bindings = createBindings(storage)
  const names = createKeyNames(storage)
  return { bindings, ...createButtons({ bindings, names, gamepads }) }
}

const key = (type: "keydown" | "keyup", code: string) =>
  window.dispatchEvent(new KeyboardEvent(type, { code }))
const padWith = (...pressed: number[]): Pad => ({
  axes: [],
  buttons: Array.from({ length: 16 }, (_, i) => ({
    pressed: pressed.includes(i),
  })),
})
let { read, press, device, aim, bindings, setListener } = setup()
beforeEach(() => {
  window.dispatchEvent(new Event("blur"))
  ;({ read, press, device, aim, bindings, setListener } = setup())
})

it("holds a button for as long as its key is down", () => {
  key("keydown", "ArrowRight")
  expect(read().right).toBe(true)
  expect(read().right).toBe(true)
  key("keyup", "ArrowRight")
  expect(read().right).toBe(false)
})

it("doesn't miss a key that was tapped between two steps", () => {
  key("keydown", "Space")
  key("keyup", "Space")
  expect(read().jump).toBe(true)
  expect(read().jump).toBe(false)
})

it("lets go of everything when the window loses its focus", () => {
  key("keydown", "ArrowLeft")
  read()
  window.dispatchEvent(new Event("blur"))
  expect(read().left).toBe(false)
})

it("lets go of what was held with Cmd, as a Mac doesn't say when it is", () => {
  key("keydown", "ArrowLeft")
  key("keydown", "MetaLeft")
  // ArrowLeft goes up here, and nobody hears of it.
  key("keyup", "MetaLeft")
  read()
  expect(read().left).toBe(false)
})

it("loses no press when a key is mashed faster than the game goes", () => {
  key("keydown", "Space")
  expect(read().jump).toBe(true)
  key("keyup", "Space")
  key("keydown", "Space")
  key("keyup", "Space")
  expect([read(), read(), read(), read()].map(({ jump }) => jump)).toEqual([
    false,
    true,
    false,
    false,
  ])
})

it("doesn't hold one button back for the sake of another", () => {
  key("keydown", "Space")
  key("keyup", "Space")
  key("keydown", "KeyX")
  expect(read()).toMatchObject({ jump: true, attack: true })
  expect(read()).toMatchObject({ jump: false, attack: true })
  key("keyup", "KeyX")
})

it("reads a gamepad's stick and buttons", () => {
  const pads = setup(() => [null, { ...padWith(0), axes: [-1, 0] }])
  expect(pads.read()).toMatchObject({ left: true, right: false, jump: true })
})

it("takes a click for a button that was tapped", () => {
  press("confirm")
  expect(read().confirm).toBe(true)
  expect(read().confirm).toBe(false)
})

it("goes by the keys that were set", () => {
  bindings.set("jump", "keys", 0, "KeyQ")
  key("keydown", "KeyQ")
  expect(read().jump).toBe(true)
  expect(device().marks.jump).toBe("Q")
  key("keyup", "KeyQ")
  key("keydown", "Space")
  expect(read().jump).toBe(false)
})

it("can always be led through the pages, whatever is set", () => {
  bindings.set("jump", "keys", 0, "ArrowUp")
  bindings.set("dash", "keys", 0, "KeyW")
  key("keydown", "ArrowUp")
  expect(read(true)).toMatchObject({ up: true, jump: false })
  key("keyup", "ArrowUp")
  key("keydown", "Escape")
  key("keydown", "Enter")
  for (const isOnPage of [true, false]) {
    read(isOnPage)
    window.dispatchEvent(new Event("blur"))
    key("keydown", "Escape")
    key("keydown", "Enter")
    expect(read(isOnPage)).toMatchObject({ pause: true, confirm: true })
  }
})

it("doesn't take what led off a page for something in the run", () => {
  let pad = padWith()
  const pads = setup(() => [pad])
  pads.read(true)
  pad = padWith(0)
  expect(pads.read(true).confirm).toBe(true)
  key("keydown", "Space")
  key("keydown", "ArrowRight")
  pads.read(true)
  expect(pads.read(false)).toMatchObject({ jump: false, right: true })
  pad = padWith()
  key("keyup", "Space")
  pads.read(false)
  pad = padWith(0)
  expect(pads.read(false).jump).toBe(true)
})

it("knows whether keys or a gamepad were used last", () => {
  let here: (Pad | null)[] = [padWith(0)]
  const pads = setup(() => here)
  expect(pads.device().kind).toBe("keys")
  pads.read()
  expect(pads.device()).toMatchObject({ kind: "pad", marks: { jump: "Pad0" } })
  expect(pads.pad()).toBe(here[0])
  // It is still held, but the keys are used now.
  key("keydown", "ArrowRight")
  pads.read()
  expect(pads.device().kind).toBe("keys")
  expect(pads.device()).toBe(pads.device())

  // A worn stick doesn't take over.
  here = [{ ...padWith(), axes: [0.2, 0.1] }]
  pads.read()
  expect(pads.device().kind).toBe("keys")
  here = [padWith(2)]
  pads.read()
  expect(pads.device().kind).toBe("pad")
})

it("goes back to the keys when the gamepad is pulled out", () => {
  let here: (Pad | null)[] = [{ ...padWith(0), axes: [1, 0] }]
  const pads = setup(() => here)
  expect(pads.read().right).toBe(true)
  here = [null]
  expect(pads.read()).toMatchObject({ right: false, jump: false })
  expect(pads.device().kind).toBe("keys")
  expect(pads.pad()).toBe(null)
  here = [padWith(3)]
  pads.read()
  expect(pads.device().kind).toBe("pad")
})

describe("a gamepad that is gone", () => {
  const pulledOut = () => {
    let here: (Pad | null)[] = [padWith(0)]
    const pads = setup(() => here)
    pads.read()
    here = [null]
    pads.read()
    const plugIn = (...pressed: number[]) => {
      here = [padWith(...pressed)]
      pads.read()
    }
    return { ...pads, plugIn }
  }

  it("is missed until the keys are used", () => {
    const pads = pulledOut()
    expect(pads.isPadLost()).toBe(true)
    pads.read()
    expect(pads.isPadLost()).toBe(true)
    key("keydown", "Escape")
    pads.read()
    expect(pads.isPadLost()).toBe(false)
  })

  it("is back as soon as it is there, before anything is pressed", () => {
    const pads = pulledOut()
    pads.plugIn()
    expect(pads.isPadLost()).toBe(false)
    expect(pads.device().kind).toBe("pad")
  })

  it("isn't missed by somebody who plays with the keys", () => {
    let here: (Pad | null)[] = [padWith(0)]
    const pads = setup(() => here)
    pads.read()
    key("keydown", "ArrowRight")
    pads.read()
    here = []
    pads.read()
    expect(pads.isPadLost()).toBe(false)
  })
})

it("names the buttons of a gamepad that is there before anything is used", () => {
  const pads = setup(() => [padWith()])
  pads.read()
  expect(pads.device().kind).toBe("pad")
  // But one that only lies there doesn't take over from the keys.
  key("keydown", "ArrowRight")
  pads.read()
  pads.read()
  expect(pads.device().kind).toBe("keys")
})

it("lets a page hear which key is pressed, and the game doesn't", () => {
  let pad = padWith()
  const heard: string[] = []
  const pads = setup(() => [pad])
  pads.setListener((code) => heard.push(code))
  key("keydown", "KeyX")
  pad = padWith(2)
  expect(pads.read()).toMatchObject({ attack: false })
  pads.setListener(null)
  expect(pads.read()).toMatchObject({ attack: false })
  expect(heard).toEqual(["KeyX", "Pad2"])
})

it("has keys and shoulder buttons for the spell that was found", () => {
  for (const code of ["KeyF", "KeyO"]) {
    key("keydown", code)
    expect(read()).toMatchObject({ conjure: true, spell: false })
    key("keyup", code)
    expect(read().conjure).toBe(false)
  }
  for (const shoulder of [4, 6]) {
    expect(setup(() => [padWith(shoulder)]).read().conjure).toBe(true)
  }
})

const mouse = (type: "mousedown" | "mouseup", button = 0) => {
  const event = new MouseEvent(type, { button, cancelable: true })
  window.dispatchEvent(event)
  return event
}

describe("the mouse", () => {
  it("has the keys that others have beside a mouse", () => {
    for (const [code, button] of [
      ["KeyQ", "dash"],
      ["KeyE", "dash"],
      ["KeyF", "conjure"],
      ["KeyR", "up"],
      ["Tab", "map"],
    ] as const) {
      key("keydown", code)
      expect(read()[button]).toBe(true)
      key("keyup", code)
      read()
    }
  })

  it("strikes with the left button, and does the hero's own thing with the right", () => {
    mouse("mousedown")
    expect(read().attack).toBe(true)
    mouse("mouseup")
    expect(read().attack).toBe(false)
    mouse("mousedown", 2)
    expect(read().spell).toBe(true)
  })

  it("does nothing by itself on a page, where things are clicked on", () => {
    mouse("mousedown")
    expect(read(true)).toEqual(NO_BUTTONS)
  })

  it("doesn't strike with the click that began the run", () => {
    mouse("mousedown")
    read(true)
    expect(read().attack).toBe(false)
    mouse("mouseup")
    read()
    mouse("mousedown")
    expect(read().attack).toBe(true)
  })

  it("has what lies under the two hands named, until an arrow is pressed", () => {
    expect(device().marks.attack).toBe("X")
    mouse("mousedown")
    read()
    expect(device().marks).toMatchObject({
      left: "A",
      up: "W",
      jump: "Space",
      attack: "Left click",
      spell: "Right click",
      dash: "E",
      conjure: "F",
      plunge: "Left Shift",
    })
    key("keydown", "ArrowLeft")
    read()
    expect(device().marks).toMatchObject({
      left: "left",
      attack: "X",
      plunge: "",
    })
  })

  it("tells where it is when it strikes, and for a moment after", () => {
    window.dispatchEvent(new MouseEvent("mousemove", { clientX: 40 }))
    read()
    expect(aim()).toBeNull()
    key("keydown", "KeyX")
    read()
    expect(aim()).toBeNull()
    mouse("mousedown")
    read()
    window.dispatchEvent(new MouseEvent("mousemove", { clientX: 70 }))
    expect(aim()).toMatchObject({ x: 70 })
    mouse("mouseup")
    read()
    expect(aim()).not.toBeNull()
    for (let i = 0; i < 60; i += 1) read()
    expect(aim()).toBeNull()
  })

  it("strikes where it walks if the mouse only lies there", () => {
    window.dispatchEvent(new MouseEvent("mousemove", { clientX: 40 }))
    key("keydown", "KeyD")
    for (let i = 0; i < 120; i += 1) read()
    mouse("mousedown")
    read()
    expect(aim()).toBeNull()
    mouse("mouseup")
    key("keyup", "KeyD")
    for (let i = 0; i < 120; i += 1) read()
    mouse("mousedown")
    read()
    expect(aim()).not.toBeNull()
  })

  it("goes on striking to the side it was pointed to, while it walks away", () => {
    key("keydown", "KeyD")
    read()
    window.dispatchEvent(new MouseEvent("mousemove", { clientX: 40 }))
    for (let blow = 0; blow < 8; blow += 1) {
      mouse("mousedown")
      read()
      expect(aim()).not.toBeNull()
      mouse("mouseup")
      for (let i = 0; i < 25; i += 1) read()
    }
  })

  it("can be set for something, without the same click setting it again", () => {
    const heard: string[] = []
    setListener((code) => {
      heard.push(code)
      setListener(null)
    })
    mouse("mousedown", 1)
    press("confirm")
    mouse("mouseup", 1)
    expect(heard).toEqual(["Mouse1"])
    expect(read(true).confirm).toBe(false)
    press("confirm")
    expect(read(true).confirm).toBe(true)
  })
})

describe("the plunge", () => {
  it("is down and attack, by one key", () => {
    key("keydown", "ShiftLeft")
    expect(read()).toMatchObject({ down: true, attack: true })
    key("keyup", "ShiftLeft")
    expect(read()).toMatchObject({ down: true, attack: false })
    expect(read()).toMatchObject({ down: false, attack: false })
    mouse("mousedown", 1)
    expect(read()).toMatchObject({ down: true, attack: true })
  })

  it("strikes anew while the attack is held already", () => {
    mouse("mousedown")
    read()
    key("keydown", "ShiftLeft")
    expect(read()).toMatchObject({ down: true, attack: false })
    expect(read()).toMatchObject({ down: true, attack: true })
  })

  it("does nothing on a page", () => {
    key("keydown", "ShiftLeft")
    expect(read(true)).toEqual(NO_BUTTONS)
  })
})

describe("two ways at once", () => {
  it("go the way that was pressed last, and back once that is let go", () => {
    key("keydown", "ArrowLeft")
    read()
    key("keydown", "ArrowRight")
    expect(read()).toMatchObject({ left: false, right: true })
    expect(read()).toMatchObject({ left: false, right: true })
    key("keyup", "ArrowRight")
    expect(read()).toMatchObject({ left: true, right: false })
  })

  it("do so for up and down, and for a gamepad's cross", () => {
    let pad = padWith(12)
    const pads = setup(() => [pad])
    pads.read()
    pad = padWith(12, 13)
    expect(pads.read()).toMatchObject({ up: false, down: true })
  })
})

it("holds on to no key after a long wait full of presses", () => {
  key("keydown", "ArrowRight")
  read()
  key("keyup", "ArrowRight")
  for (let i = 0; i < 20; i += 1) {
    key("keydown", "Space")
    key("keyup", "Space")
  }
  expect(read().right).toBe(false)
})

it("still walks and jumps with a finger on Ctrl, but leaves the rest alone", () => {
  const withCtrl = (code: string) => {
    const event = new KeyboardEvent("keydown", {
      code,
      ctrlKey: true,
      cancelable: true,
    })
    window.dispatchEvent(event)
    return event.defaultPrevented
  }
  expect(withCtrl("KeyD")).toBe(true)
  expect(withCtrl("Space")).toBe(true)
  expect(withCtrl("KeyR")).toBe(false)
  expect(read()).toMatchObject({ right: true, jump: true, up: false })
})

describe("the keys that are shown", () => {
  it("are those under the hands of whoever plays with letters alone", () => {
    key("keydown", "KeyD")
    key("keydown", "KeyJ")
    read()
    const { marks } = device()
    expect(marks).toMatchObject({ left: "A", attack: "J", dash: "L" })
    key("keydown", "ArrowLeft")
    read()
    expect(device().marks).toMatchObject({ left: "left", attack: "X" })
  })

  it("are no longer those of a mouse that was let go of", () => {
    mouse("mousedown")
    read()
    expect(device().hasMouse).toBe(true)
    key("keydown", "KeyJ")
    read()
    expect(device().hasMouse).toBe(false)
  })
})

it("signs the buttons of a gamepad that waits beside the keys", () => {
  const pads = setup(() => [{ ...padWith(), id: "DualSense" }])
  key("keydown", "KeyX")
  pads.read()
  expect(pads.device()).toMatchObject({ kind: "keys", family: "shapes" })
})

it("doesn't mind a gamepad that goes while the keys are played with", () => {
  let here: (Pad | null)[] = [padWith()]
  const pads = setup(() => here)
  key("keydown", "ArrowRight")
  pads.read()
  here = [null]
  pads.read()
  expect(pads.isPadLost()).toBe(false)
  expect(pads.device().kind).toBe("keys")
})

it("knows a gamepad as gone that is still listed", () => {
  let pad: Pad = padWith(0)
  const pads = setup(() => [pad])
  pads.read()
  pad = { ...pad, connected: false }
  pads.read()
  expect(pads.isPadLost()).toBe(true)
})

it("throws a found spell to where the mouse has just been", () => {
  mouse("mousedown")
  mouse("mouseup")
  for (let i = 0; i < 60; i += 1) read()
  expect(aim()).toBeNull()
  window.dispatchEvent(new MouseEvent("mousemove", { clientX: 40 }))
  key("keydown", "KeyF")
  read()
  expect(aim()).not.toBeNull()
})

it("throws it ahead for whoever has no mouse in hand", () => {
  key("keydown", "ArrowLeft")
  window.dispatchEvent(new MouseEvent("mousemove", { clientX: 40 }))
  key("keydown", "KeyF")
  read()
  expect(aim()).toBeNull()
})

it("removes with the key that a Mac calls delete", () => {
  key("keydown", "Backspace")
  expect(read(true)).toMatchObject({ clear: true, back: false })
})
