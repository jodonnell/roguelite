/*
 * What a gamepad says, made plain: which of its buttons are pressed, by their
 * numbers in the standard one, and which way its stick points.
 */

export type Pad = Readonly<{
  index?: number
  id?: string
  mapping?: string
  /** Some browsers still list one that is gone. */
  connected?: boolean
  axes: readonly number[]
  buttons: readonly Readonly<{ pressed: boolean; value?: number }>[]
}>

/** What is painted on its buttons. */
export type PadFamily = "letters" | "shapes" | "turned"

/**
 * By the maker's number or a name in what a browser calls it. Those with shapes
 * have a cross at the bottom. Those that are turned have A and B, and X and Y, the
 * other way round.
 */
export const familyOf = ({ id = "" }: Pick<Pad, "id">): PadFamily => {
  if (/054c|playstation|dualshock|dualsense|^wireless controller/i.test(id)) {
    return "shapes"
  }
  if (/057e|nintendo|joy-?con|switch pro/i.test(id)) return "turned"
  return "letters"
}

type Way = "left" | "right" | "up" | "down"
const PAD_WAYS: Readonly<Record<Way, string>> = {
  up: "Pad12",
  down: "Pad13",
  left: "Pad14",
  right: "Pad15",
}

/**
 * A stick has to go so far to be meant, and comes back further until it is let go.
 * Worn ones rest a little off their middle, and tremble.
 */
const STICK_ON = 0.5
const STICK_OFF = 0.36
/** How far it has to lean to a side, as a part of how far it is out. */
const LEAN_ON = { across: 0.4, down: 0.5, up: 0.64 }
const LEAN_OFF = { across: 0.3, down: 0.4, up: 0.54 }

type Stick = Readonly<{ read: (x: number, y: number) => ReadonlySet<Way> }>

export const createStick = (): Stick => {
  let ways: ReadonlySet<Way> = new Set()
  return {
    read(x, y) {
      const far = Math.hypot(x, y)
      const isOut = far >= (ways.size > 0 ? STICK_OFF : STICK_ON)
      const now = new Set<Way>()
      const lean = (way: Way, part: number, side: keyof typeof LEAN_ON) => {
        const least = (ways.has(way) ? LEAN_OFF : LEAN_ON)[side]
        if (isOut && part / far >= least) now.add(way)
      }
      lean("left", -x, "across")
      lean("right", x, "across")
      // Up and down need more, so that who only runs doesn't look down. And up needs the
      // most, as it turns blows and opens things.
      lean("up", -y, "up")
      lean("down", y, "down")
      ways = now
      return now
    },
  }
}

/** Triggers go in softly. Only from here on are they pressed. */
const TRIGGER_ON = 0.3
const TRIGGERS = [6, 7]

/** Old gamepads have their cross as one axis that goes round, in sevenths of 2. */
const HAT_AXIS = 9
const HAT: readonly (readonly Way[])[] = [
  ["up"],
  ["up", "right"],
  ["right"],
  ["right", "down"],
  ["down"],
  ["down", "left"],
  ["left"],
  ["left", "up"],
]
const waysOfHat = ({ mapping, axes }: Pad): readonly Way[] => {
  const at = axes[HAT_AXIS]
  if (mapping === "standard" || at === undefined || Math.abs(at) > 1.01) {
    return []
  }
  const eighth = ((at + 1) / 2) * 7
  const nearest = Math.round(eighth)
  return Math.abs(eighth - nearest) < 0.1 ? HAT[nearest] : []
}

/** The buttons that are pressed on it: "Pad0" and so on. */
export const pressedOn = (pad: Pad): Set<string> => {
  const pressed = new Set<string>()
  pad.buttons.forEach(({ pressed: isPressed, value }, number) => {
    const isSoft = TRIGGERS.includes(number) && (value ?? 1) < TRIGGER_ON
    if (isPressed && !isSoft) pressed.add(`Pad${number}`)
  })
  for (const way of waysOfHat(pad)) pressed.add(PAD_WAYS[way])
  return pressed
}
