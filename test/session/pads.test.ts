import { createStick, familyOf, type Pad, pressedOn } from "@/src/session/pads"

describe("a stick", () => {
  const read = (x: number, y: number) => [...createStick().read(x, y)].sort()

  it("means nothing near its middle, where a worn one rests", () => {
    for (const [x, y] of [
      [0, 0],
      [0.25, 0],
      [-0.2, 0.25],
    ]) {
      expect(read(x, y)).toEqual([])
    }
  })

  it("means eight ways, and the corners reach as far as the sides", () => {
    expect(read(1, 0)).toEqual(["right"])
    expect(read(-0.6, 0)).toEqual(["left"])
    expect(read(0.05, 1)).toEqual(["down"])
    expect(read(0.7, 0.7)).toEqual(["down", "right"])
    expect(read(-0.4, -0.4)).toEqual(["left", "up"])
  })

  it("doesn't look down when a thumb that runs sinks a little", () => {
    expect(read(0.95, 0.3)).toEqual(["right"])
  })

  it("doesn't strike up or open anything when that thumb slants upwards", () => {
    for (const up of [0.3, 0.45, 0.55]) {
      const side = Math.sqrt(1 - up ** 2)
      expect(read(side, -up)).toEqual(["right"])
      expect(read(-side, -up)).toEqual(["left"])
    }
    expect(read(0.2, -0.9)).toEqual(["up"])
  })

  it("doesn't let go and press again at its edge", () => {
    const stick = createStick()
    expect(stick.read(0.45, 0).size).toBe(0)
    expect(stick.read(0.52, 0).size).toBe(1)
    expect(stick.read(0.45, 0).size).toBe(1)
    expect(stick.read(0.3, 0).size).toBe(0)
  })
})

describe("a gamepad", () => {
  it.each([
    ["Xbox 360 Controller (XInput STANDARD GAMEPAD)", "letters"],
    ["045e-0b13-Xbox Wireless Controller", "letters"],
    ["DualSense Wireless Controller (Vendor: 054c Product: 0ce6)", "shapes"],
    ["Wireless Controller (STANDARD GAMEPAD Vendor: 054c)", "shapes"],
    ["Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)", "turned"],
    ["USB Joystick", "letters"],
  ])("called %s has %s on it", (id, family) => {
    expect(familyOf({ id })).toBe(family)
  })

  const padWith = (more: Partial<Pad>): Pad => ({
    axes: [],
    buttons: [],
    ...more,
  })

  it("tells which buttons are pressed, but not a trigger that is only touched", () => {
    const buttons = Array.from({ length: 8 }, (_, i) => ({
      pressed: i === 1 || i >= 6,
      value: i === 6 ? 0.1 : 1,
    }))
    expect(pressedOn(padWith({ buttons }))).toEqual(new Set(["Pad1", "Pad7"]))
  })

  it("has a cross even where that is an axis that goes round", () => {
    const at = (hat: number, mapping = "") =>
      pressedOn(padWith({ mapping, axes: [0, 0, 0, 0, 0, 0, 0, 0, 0, hat] }))
    expect(at(-1)).toEqual(new Set(["Pad12"]))
    expect(at(-1 + (3 * 2) / 7)).toEqual(new Set(["Pad15", "Pad13"]))
    expect(at(1)).toEqual(new Set(["Pad14", "Pad12"]))
    expect(at(1.286)).toEqual(new Set())
    // Such an axis rests at 0 where there is no cross on it.
    expect(at(0)).toEqual(new Set())
    expect(at(-1, "standard")).toEqual(new Set())
  })
})
