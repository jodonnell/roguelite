import { type Input, NO_INPUT } from "@/src/sim/input"

/** What can be pressed: the hero's buttons, and those of the screens. */
export type Buttons = Input &
  Readonly<{
    confirm: boolean
    pause: boolean
    mute: boolean
    louder: boolean
    quieter: boolean
  }>

export const NO_BUTTONS: Buttons = {
  ...NO_INPUT,
  confirm: false,
  pause: false,
  mute: false,
  louder: false,
  quieter: false,
}

const KEYS: Record<string, keyof Buttons> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  Space: "jump",
  KeyZ: "jump",
  KeyK: "jump",
  KeyX: "attack",
  KeyJ: "attack",
  KeyC: "dash",
  KeyL: "dash",
  ShiftLeft: "dash",
  KeyV: "spell",
  KeyI: "spell",
  KeyF: "conjure",
  KeyO: "conjure",
  Enter: "confirm",
  Escape: "pause",
  KeyP: "pause",
  KeyM: "mute",
  Equal: "louder",
  NumpadAdd: "louder",
  Minus: "quieter",
  NumpadSubtract: "quieter",
}

/** By the numbers of the standard gamepad. */
const PAD: readonly (keyof Buttons | null)[] = [
  "jump",
  "dash",
  "attack",
  "spell",
  "conjure",
  "dash",
  "conjure",
  "dash",
  null,
  "pause",
  null,
  null,
  "up",
  "down",
  "left",
  "right",
]
const STICK_REACH = 0.45

type Pad = Readonly<{
  axes: readonly number[]
  buttons: readonly Readonly<{ pressed: boolean }>[]
}>

const readPad = (pad: Pad, down: Set<keyof Buttons>) => {
  pad.buttons.forEach(({ pressed }, number) => {
    const button = PAD[number]
    if (pressed && button) down.add(button)
  })
  const [across = 0, along = 0] = pad.axes
  if (across < -STICK_REACH) down.add("left")
  if (across > STICK_REACH) down.add("right")
  if (along < -STICK_REACH) down.add("up")
  if (along > STICK_REACH) down.add("down")
}

type ButtonsOptions = Readonly<{ gamepads?: () => readonly (Pad | null)[] }>

/** What is held in the hands, to show its own keys. */
export type Device = "keys" | "pad"

type ButtonReader = Readonly<{
  /** Tells which buttons are held in a step. */
  read: () => Buttons
  /** Taps a button, as a click on something does. */
  press: (button: keyof Buttons) => void
  /** What was used last. */
  device: () => Device
}>

export const createButtons = ({
  gamepads = () => navigator.getGamepads(),
}: ButtonsOptions = {}): ButtonReader => {
  let device: Device = "keys"
  const keysDown = new Set<string>()
  /** Pressed since the last step, even if they were let go again. */
  const tapped = new Set<keyof Buttons>()

  window.addEventListener("keydown", (event) => {
    const button = KEYS[event.code]
    if (!button || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    if (event.repeat) return
    keysDown.add(event.code)
    tapped.add(button)
    device = "keys"
  })
  window.addEventListener("keyup", ({ code }) => {
    // A Mac tells of no other key that goes up while Cmd is down.
    if (code.startsWith("Meta")) keysDown.clear()
    else keysDown.delete(code)
  })
  window.addEventListener("blur", () => {
    keysDown.clear()
    tapped.clear()
  })

  return {
    read() {
      const down = new Set(tapped)
      tapped.clear()
      for (const code of keysDown) down.add(KEYS[code])
      const count = down.size
      for (const pad of gamepads()) if (pad) readPad(pad, down)
      if (down.size > count) device = "pad"
      const buttons: Record<keyof Buttons, boolean> = { ...NO_BUTTONS }
      for (const button of down) buttons[button] = true
      return buttons
    },
    press: (button) => tapped.add(button),
    device: () => device,
  }
}
