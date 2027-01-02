import { type Input, NO_INPUT } from "@/src/sim/input"
import {
  type Action,
  ACTIONS,
  type Bindings,
  type Kind,
  type RightHand,
} from "./bindings"
import type { createKeyNames } from "./keyNames"
import {
  createStick,
  familyOf,
  type Pad,
  type PadFamily,
  pressedOn,
} from "./pads"

/** What can be pressed: the hero's buttons, and those of the screens. */
export type Buttons = Input &
  Readonly<{
    confirm: boolean
    /** The whole map is seen for as long as this is held. */
    map: boolean
    pause: boolean
    mute: boolean
    louder: boolean
    quieter: boolean
    /** On pages only: leaves one, and empties a place on one. */
    back: boolean
    clear: boolean
  }>
type Button = keyof Buttons | "plunge"

export const NO_BUTTONS: Buttons = {
  ...NO_INPUT,
  confirm: false,
  map: false,
  pause: false,
  mute: false,
  louder: false,
  quieter: false,
  back: false,
  clear: false,
}

/** Whatever is set, these do this, so that nobody can lock themselves out. */
const ALWAYS: Readonly<Record<string, Button>> = {
  Escape: "pause",
  Enter: "confirm",
  NumpadEnter: "confirm",
  Pad9: "pause",
}
/** And on pages these do this, even if they do something else in a run. */
const ON_PAGES: Readonly<Record<string, Button>> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  // On a Mac it says "delete" on this one, and many have no other.
  Backspace: "clear",
  Delete: "clear",
  Pad0: "confirm",
  Pad1: "back",
  Pad3: "clear",
  Pad12: "up",
  Pad13: "down",
  Pad14: "left",
  Pad15: "right",
}
const WAYS: readonly (Button | undefined)[] = ["left", "right", "up", "down"]
const OPPOSITES = [
  ["left", "right"],
  ["up", "down"],
] as const
/** With Ctrl these would do harm in a browser, and a finger may just lie on it. */
const WITH_CTRL = /^(Arrow.+|Space|Key[WASDEQ])$/
/** Whoever presses these has the right hand on the letters, and not on a mouse. */
const OF_RIGHT_HAND = /^Key[HUIOJKL]$/
/** What goes to where the mouse is, also by a key, if that has just been moved. */
const AIMED: readonly Button[] = ["attack", "spell", "conjure"]

/** The names of those that are always the same, to be shown. */
const FIXED = {
  keys: { confirm: "Enter", back: "Esc", pause: "Esc", clear: "Del" },
  pad: { confirm: "Pad0", back: "Pad1", pause: "Pad9", clear: "Pad3" },
} as const

type Mark =
  | Action
  | keyof (typeof FIXED)["keys"]
  /** The key that is set for the pause, besides the one that always is. */
  | "pauseToo"

/** What was used last, and what is to be pressed on it for everything. */
export type Device = Readonly<{
  kind: Kind
  family: PadFamily
  /** Whether the right hand is on a mouse, as far as one can tell. */
  hasMouse: boolean
  /**
   * What is on a key, such as "X", or a way that it points, such as "left". Or the
   * number of a gamepad's button, such as "Pad0". If there is none, it is empty. That
   * of the plunge is empty too while down and attack are to be named instead.
   */
  marks: Readonly<Record<Mark, string>>
}>

type ButtonsOptions = Readonly<{
  bindings: Bindings
  names: ReturnType<typeof createKeyNames>
  gamepads?: () => readonly (Pad | null)[]
}>

type ButtonReader = Readonly<{
  /**
   * Tells which buttons are held in a step. On pages, some keys do something else
   * than in a run.
   */
  read: (isOnPage?: boolean) => Buttons
  /** Taps a button, as a click on something does. */
  press: (button: Button) => void
  device: () => Device
  /** Where the mouse is in the window, if a click on it has just asked for a blow. */
  aim: () => Readonly<{ x: number; y: number }> | null
  /** The gamepad that is in use, if it isn't the keys. */
  pad: () => Pad | null
  /** Whether the gamepad that was played with is gone, and nothing was used since. */
  isPadLost: () => boolean
  /** Hears the next keys and buttons instead of the game, until it is null. */
  setListener: (hear: ((code: string) => void) | null) => void
}>

/** A blow that is asked for a little too soon still goes to where the mouse was. */
const AIM_STEPS = 12
/** For so long after it was moved, or struck with, the mouse still points at something. */
const POINTING_STEPS = 30

/** More than this at once is no mashing, but a page that hung. */
const MOST_WAITING = 12

/** The gamepads, and what is pressed on each. */
const createPads = (listed: () => readonly (Pad | null)[]) => {
  const gamepads = () =>
    listed().map((pad) => (pad?.connected === false ? null : pad))
  type Known = {
    stick: ReturnType<typeof createStick>
    pressed: ReadonlySet<string>
  }
  const known = new Map<number, Known>()
  let used: number | null = null

  return {
    used: (): Pad | null =>
      gamepads().find((pad, i) => pad && (pad.index ?? i) === used) ?? null,
    /** The one in use, or else one that waits to be. */
    atHand(): Pad | null {
      return this.used() ?? gamepads().find((pad) => pad !== null) ?? null
    },
    /** Goes on with one that has just come, though nothing is pressed on it yet. */
    use(index: number) {
      used = index
    },
    /** `fresh` are the buttons that were just pressed. */
    read() {
      const pressed = new Set<string>()
      const ways = new Set<Button>()
      const fresh: string[] = []
      const here = new Set<number>()
      let arrived: number | null = null
      gamepads().forEach((pad, i) => {
        if (!pad) return
        const index = pad.index ?? i
        here.add(index)
        if (!known.has(index)) arrived = index
        const before = known.get(index) ?? {
          stick: createStick(),
          pressed: new Set<string>(),
        }
        const now = pressedOn(pad)
        const [x = 0, y = 0] = pad.axes
        const pointed = before.stick.read(x, y)
        for (const code of now) {
          pressed.add(code)
          if (before.pressed.has(code)) continue
          fresh.push(code)
          used = index
        }
        for (const way of pointed) ways.add(way)
        if (pointed.size > 0) used = index
        known.set(index, { ...before, pressed: now })
      })
      for (const index of known.keys()) {
        if (!here.has(index)) known.delete(index)
      }
      if (used !== null && !here.has(used)) used = null
      return { pressed, ways, fresh, isGone: used === null, arrived }
    },
  }
}

export const createButtons = ({
  bindings,
  names,
  gamepads = () => navigator.getGamepads(),
}: ButtonsOptions): ButtonReader => {
  const pads = createPads(gamepads)
  let kind: Kind = "keys"
  /** Whether anything was used yet, of the keys or of a gamepad. */
  let isUsed = false
  let isPadLost = false
  let wasOnPage = false
  let listener: ((code: string) => void) | null = null
  const keysDown = new Set<string>()
  /** What happened to the keys since the last step, in turn. */
  let waiting: { code: string; isDown: boolean }[] = []
  const clicked = new Set<Button>()
  /** Held since before the page was turned, for something that is over. */
  const stale = new Set<string>()

  /** What the right hand is on, unless the left one is on the arrows or near them. */
  let right: RightHand | null = null
  let mouseAt = { x: 0, y: 0 }
  /** For so many more steps, what is struck goes to the side of the mouse. */
  let aiming = 0
  /** For so many more steps, that is so for somebody who walks as well. */
  let pointing = 0
  /** Keys that are still held, and have asked for where the mouse is already. */
  const aimed = new Set<string>()
  /** From a click that was heard as a key to be set, until it is let go of. */
  let isClickSpent = false

  let wasPlunging = false
  let hadAttack = false
  /**
   * One key for down and attack. Down goes on for a step longer, as some strike only
   * when they let go. What is held already is let go of for a step, to strike anew.
   */
  const plunge = (buttons: Record<keyof Buttons, boolean>, isOn: boolean) => {
    if (isOn || wasPlunging) buttons.down = true
    if (isOn) buttons.attack = wasPlunging || !hadAttack
    wasPlunging = isOn
    hadAttack = buttons.attack
  }

  /** For each two ways that exclude each other, which of them was pressed last. */
  const latest = OPPOSITES.map(() => 0)
  let wasHeld: ReadonlySet<Button> = new Set()
  /** Of two opposite ways only the newer one goes, or the hero would stand still. */
  const settleWays = (buttons: Record<keyof Buttons, boolean>) => {
    const held = new Set(WAYS.filter((way) => way && buttons[way as "left"]))
    OPPOSITES.forEach((ways, i) => {
      const fresh = ways.findIndex((way) => held.has(way) && !wasHeld.has(way))
      if (fresh >= 0) latest[i] = fresh
      if (ways.every((way) => held.has(way)))
        buttons[ways[1 - latest[i]]] = false
    })
    wasHeld = held as ReadonlySet<Button>
  }

  const buttonOf = (code: string, isOnPage: boolean): Button | undefined =>
    // On pages it clicks on things instead.
    isOnPage && code.startsWith("Mouse")
      ? undefined
      : (ALWAYS[code] ??
        (isOnPage ? ON_PAGES[code] : undefined) ??
        bindings.actionOf(code))

  const deviceNow = (): Device => {
    const nameOf = (action: Action) => {
      const [first = ""] = bindings.of(action, kind)
      const hand = kind === "keys" ? right : null
      if (action === "plunge" && kind === "keys" && hand !== "mouse") return ""
      const code = hand ? (bindings.underHands(action, hand) ?? "") : first
      return kind === "keys" ? names.nameOf(code) : code
    }
    const own = ACTIONS.map((action) => [action, nameOf(action)] as const)
    const pad = pads.atHand()
    return {
      kind,
      family: pad ? familyOf(pad) : "letters",
      hasMouse: kind === "keys" && right === "mouse",
      marks: {
        ...(Object.fromEntries(own) as Device["marks"]),
        ...FIXED[kind],
        pauseToo: nameOf("pause"),
      },
    }
  }
  let device = deviceNow()
  /** It stays the same object for as long as nothing about it changes. */
  const lookAtDevice = () => {
    const now = deviceNow()
    if (JSON.stringify(now) !== JSON.stringify(device)) device = now
  }

  /** Finds out by a key where the two hands are. */
  const findHands = (code: string) => {
    if (code.startsWith("Arrow")) right = null
    else if (/^Key[WASD]$/.test(code)) right ??= "letters"
    else if (OF_RIGHT_HAND.test(code) && bindings.actionOf(code)) {
      right = "letters"
    }
  }
  const useKeys = () => {
    kind = "keys"
    isUsed = true
    isPadLost = false
  }
  window.addEventListener("keydown", (event) => {
    const { code } = event
    if (event.metaKey) return
    if (event.ctrlKey && (listener || !WITH_CTRL.test(code))) return
    names.learn(event)
    if (listener) {
      if (!/^F\d+$/.test(code)) event.preventDefault()
      if (!event.repeat) listener(code)
      return
    }
    if (!buttonOf(code, true) && !buttonOf(code, false)) return
    event.preventDefault()
    if (event.repeat) return
    waiting.push({ code, isDown: true })
    useKeys()
    findHands(code)
  })
  window.addEventListener("mousedown", (event) => {
    const code = `Mouse${event.button}`
    // Else the middle one scrolls, and those at the side leave the game.
    if (event.button > 0) event.preventDefault()
    useKeys()
    right = "mouse"
    mouseAt = { x: event.clientX, y: event.clientY }
    if (listener) {
      isClickSpent = true
      listener(code)
    } else waiting.push({ code, isDown: true })
  })
  window.addEventListener("mouseup", (event) => {
    if (event.button > 0) event.preventDefault()
    isClickSpent = false
    waiting.push({ code: `Mouse${event.button}`, isDown: false })
  })
  window.addEventListener("mousemove", ({ clientX, clientY }) => {
    mouseAt = { x: clientX, y: clientY }
    pointing = POINTING_STEPS
  })
  window.addEventListener("contextmenu", (event) => event.preventDefault())
  window.addEventListener("keyup", ({ code }) => {
    // A Mac tells of no other key that goes up while Cmd is down.
    if (code.startsWith("Meta")) {
      waiting = []
      keysDown.clear()
    } else waiting.push({ code, isDown: false })
  })
  window.addEventListener("blur", () => {
    waiting = []
    keysDown.clear()
    clicked.clear()
  })

  /**
   * Goes on to what the keys are in this step. A button that went down and up again
   * is down in this step and up in the next, so that no press is lost.
   */
  const takeKeys = (isOnPage: boolean) => {
    // What is too old to be a press still says what is held by now.
    const late = waiting.splice(0, Math.max(0, waiting.length - MOST_WAITING))
    for (const { code, isDown } of late) {
      if (isDown) keysDown.add(code)
      else keysDown.delete(code)
    }
    const changed = new Set<Button>()
    waiting = waiting.filter(({ code, isDown }) => {
      const button = buttonOf(code, isOnPage)
      if (button && changed.has(button)) return true
      if (button) changed.add(button)
      stale.delete(code)
      if (isDown) keysDown.add(code)
      else keysDown.delete(code)
      return false
    })
  }

  return {
    read(isOnPage = false) {
      const pad = pads.read()
      if (wasOnPage !== isOnPage) {
        for (const code of [...keysDown, ...pad.pressed]) {
          const now = buttonOf(code, isOnPage)
          const isSame = now === buttonOf(code, wasOnPage)
          if (!isSame || !WAYS.includes(now)) stale.add(code)
        }
        for (const code of pad.fresh) stale.delete(code)
        wasOnPage = isOnPage
      }
      takeKeys(isOnPage)
      for (const code of stale) {
        if (code.startsWith("Pad") && !pad.pressed.has(code)) stale.delete(code)
      }
      if (listener) {
        // What it hears isn't pressed for the game as well.
        for (const code of pad.fresh) {
          stale.add(code)
          listener?.(code)
        }
      }
      if (pad.fresh.length > 0 || (pad.ways.size > 0 && keysDown.size === 0)) {
        kind = "pad"
        isUsed = true
      } else if (pad.arrived !== null && (isPadLost || !isUsed)) {
        pads.use(pad.arrived)
        kind = "pad"
      } else if (kind === "pad" && pad.isGone) {
        kind = "keys"
        isPadLost = true
      }
      if (kind === "pad") isPadLost = false
      lookAtDevice()

      const buttons: Record<keyof Buttons, boolean> = { ...NO_BUTTONS }
      const held = new Set<Button>([...clicked, ...pad.ways])
      clicked.clear()
      aiming = isOnPage ? 0 : Math.max(0, aiming - 1)
      pointing = Math.max(0, pointing - 1)
      let isClicked = false
      for (const code of aimed) if (!keysDown.has(code)) aimed.delete(code)
      for (const code of [...keysDown, ...pad.pressed]) {
        const button = buttonOf(code, isOnPage)
        if (!button || stale.has(code)) continue
        held.add(button)
        const isFresh = right === "mouse" && !aimed.has(code)
        if (code.startsWith("Mouse")) isClicked = true
        else if (AIMED.includes(button)) {
          if (isFresh && pointing > 0) isClicked = true
          aimed.add(code)
        }
      }
      // Whoever walks past a mouse that only lies there strikes where they walk.
      const isWalking = held.has("left") || held.has("right")
      if (isClicked && isWalking && pointing === 0) aiming = 0
      else if (isClicked) {
        aiming = AIM_STEPS
        pointing = POINTING_STEPS
      }
      for (const button of held) {
        if (button !== "plunge") buttons[button] = true
      }
      if (!isOnPage) settleWays(buttons)
      plunge(buttons, held.has("plunge") && !isOnPage)
      return buttons
    },
    press(button) {
      if (!isClickSpent) clicked.add(button)
    },
    device: () => device,
    aim: () => (aiming > 0 ? mouseAt : null),
    pad: () => (kind === "pad" ? pads.used() : null),
    isPadLost: () => isPadLost,
    setListener(hear) {
      listener = hear
      if (!hear) return
      waiting = []
      keysDown.clear()
    },
  }
}
