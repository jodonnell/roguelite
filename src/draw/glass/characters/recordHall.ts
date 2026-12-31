import { bricks } from "../cuts"
import { lancet } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, level, slab, upright } from "./tools"

const LEATHERS = {
  brown: ["#7a5a48", "#86644e"],
  blue: ["#4a6488", "#526e94"],
  violet: ["#5e5484", "#685e90"],
}
/** The volumes that are full, from the door inwards: from where to where, and how high. */
const VOLUMES = [
  { from: 1.1, to: 2.35, high: 11.4, leather: LEATHERS.brown },
  { from: 2.4, to: 3.35, high: 9.8, leather: LEATHERS.blue },
  { from: 3.4, to: 4.85, high: 4.6, leather: LEATHERS.violet },
  { from: 4.9, to: 6.2, high: 4.1, leather: LEATHERS.brown },
  { from: 6.25, to: 7.2, high: 11.8, leather: LEATHERS.violet },
  { from: 7.25, to: 8.25, high: 9.4, leather: LEATHERS.blue },
] as const
/** The castle looks in here: `castleEyes.ts` hangs an eye in each. */
const WINDOW = { middle: 4.8, wide: 2.5, sill: 11.1, high: 7.9 }
const GILT = ["#c8a05c", "#d4ac66"]
const WALL = { edge: 1, inner: 8.3 }

/** What stands left of the fold stands right of it too, as in a mirror. */
const side = (cut: Cutter, isLeft: boolean) => {
  const across = (from: number, to: number): [number, number] =>
    isLeft ? [from, to] : [32 - to, 32 - from]
  const [left, right] = across(WALL.edge, WALL.inner)
  slab(cut, [left, 1, right, 16], {
    colors: ["#2e2c46", "#34324e", "#282640"],
    light: 0.42,
    unlit: 0.72,
    cut: bricks(170, 90, 4),
    inner: 2,
  })
  const { middle, wide: opening, sill, high: tall } = WINDOW
  const [x] = across(middle, middle)
  for (const { more, colors, light } of [
    { more: 34, colors: ["#56547a", "#605e86"], light: 0.44 },
    { more: 0, colors: ["#161430", "#1c1a3a"], light: 0.4 },
  ]) {
    cut(lancet(at(x), at(sill), at(opening) + more, at(tall) + more / 2), {
      colors,
      light,
      cut: level(200),
      lead: 5,
    })
  }
  for (const { from, to, high, leather } of VOLUMES) {
    const [near, far] = across(from, to)
    const top = 16 - high
    slab(cut, [near, top, far, 16], {
      colors: leather,
      light: 0.37,
      unlit: 0.58,
      shines: true,
      cut: level(260),
      lead: 6,
    })
    for (const y of [top + 0.7, 14.6]) {
      slab(cut, [near, y, far, y + 0.28], {
        colors: GILT,
        light: 0.4,
        unlit: 0.6,
        cut: upright(200),
        lead: 4,
      })
    }
  }
}

/**
 * Where all is written down. The far wall is the volume that lies open, and beside it
 * stand those that are full, as high as the roof lets them.
 */
export const recordHall: Character = {
  hues: {
    wall: ["#2c2a44", "#32304c", "#26243c", "#383652"],
    column: ["#5a5880", "#64628c"],
    niche: ["#46446a", "#4e4c74"],
    deep: ["#1a1830", "#201e38"],
  },
  isEven: true,
  hasNave: false,
  back(cut) {
    side(cut, true)
    side(cut, false)
  },
}
