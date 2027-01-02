import { mix } from "../between"

/*
 * How the Eiderdowager is posed: by which way each pad of her neck, each arm and her beak
 * point in the room, however her body is held. What hangs on her quilt goes along as that
 * swells or sinks.
 */

type Shift = Partial<Record<"x" | "y" | "turn" | "wide" | "tall", number>>
export type Shifts = Record<string, Shift>

/** Where each part is fastened to her trunk, whose middle is its 0, 0. */
export const AT = {
  neck: [94, -36],
  near: [20, -32],
  far: [50, -44],
  tail: [-126, -12],
} as const

/**
 * An arm: how far it is up, where 0 is straight back, how far its feathers part, and how
 * much larger it is made.
 */
type Wing = readonly [up: number, apart: number, grown?: number]

type Act = Readonly<{
  trunk?: Shift
  /** Her quilt alone, as it swells and sinks. */
  quilt?: Shift
  /** The way of each pad of her neck, from the lowest: 0 is up, and 1.57 is ahead. */
  neck: readonly [number, number, number, number]
  /** How far each pad of it is drawn out of the one below. */
  reach?: number
  /** Her neck is fastened so far from where it usually is. */
  from?: readonly [number, number]
  /** The way of her face: 0 is straight ahead, and more is down. */
  face?: number
  /** How far her beak is open, where 1 is for a honk. */
  gape?: number
  /** Her arms are so much farther from each other than usual. */
  corners?: number
  near?: Wing
  far?: Wing
  /** How far each leg is swung back, and how high it is drawn up. */
  legs?: readonly [near: number, far: number, up?: number]
  tail?: Shift
  /** Above 0 they are up, as with somebody who is taken aback, and below 0 she frowns. */
  brows?: number
  more?: Shifts
}>

const FEATHERS = { near: [0, 1, 2, 3], far: [0, 1, 2] } as const

export const fan = (side: "near" | "far", apart: number): Shifts =>
  Object.fromEntries(
    FEATHERS[side].map((i) => [
      `${side}Quill${i}`,
      { turn: (i - (FEATHERS[side].length - 1) / 2) * apart },
    ]),
  )

export const act = ({
  trunk = {},
  quilt = {},
  neck,
  reach = 0,
  from = [0, 0],
  face = 0,
  gape = 0,
  corners = 0,
  near = [0.05, 0.13],
  far = [0.1, 0.13],
  legs = [0, 0],
  tail = {},
  brows = 0,
  more = {},
}: Act): Shifts => {
  const { turn: held = 0 } = trunk
  const { wide = 0, tall = 0, x = 0, y = 0 } = quilt
  const aside = (at: readonly [number, number], further = 0) => ({
    x: at[0] * wide + x + further,
    y: at[1] * tall + y,
  })
  const armed = ([up, , grown = 0]: Wing) => ({
    turn: up - held,
    wide: grown,
    tall: grown * 0.7,
  })
  const [a, b, c, d] = neck
  const base = aside(AT.neck)
  const [nearLeg, farLeg, up = 0] = legs
  return {
    trunk,
    quilt,
    pad0: { turn: a - held, x: base.x + from[0], y: base.y + from[1] },
    pad1: { y: -reach, turn: b - a },
    pad2: { y: -reach, turn: c - b },
    pad3: { y: -reach, turn: d - c },
    head: { turn: face - d },
    nearArm: { ...armed(near), ...aside(AT.near, -corners) },
    farArm: { ...armed(far), ...aside(AT.far, corners) },
    ...fan("near", near[1]),
    ...fan("far", far[1]),
    nearLeg: { turn: nearLeg, y: -up },
    farLeg: { turn: farLeg, y: -up },
    tail: { ...aside(AT.tail), ...tail },
    upperBeak: { turn: -gape * 0.5 },
    lowerBeak: { turn: gape * 0.62 },
    gullet: { wide: gape - 1, tall: gape - 1 },
    nearBrow: { y: brows * -11, turn: Math.min(0, brows) * -0.55 },
    farBrow: { y: brows * -11, turn: Math.min(0, brows) * 0.45 },
    ...more,
  }
}

/** Adds numbers of one pose to those of another. */
export const addTo = (all: Shifts, more: Shifts) => {
  for (const [part, shift] of Object.entries(more)) {
    const sum = (all[part] ??= {})
    for (const [name, value] of Object.entries(shift)) {
      const key = name as keyof Shift
      sum[key] = (sum[key] ?? 0) + value
    }
  }
}

/** From 0 up to 1 and back again, between two steps. */
export const swell = (at: number, from: number, to: number) =>
  at <= from || at >= to ? 0 : Math.sin(((at - from) / (to - from)) * Math.PI)

/** Fast up at once, and then it dies away. */
export const fade = (at: number, from: number, steps: number) =>
  at < from ? 0 : mix(1, 0, Math.min(1, (at - from) / steps))
