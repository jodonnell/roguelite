import { strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { abyss, chimney, cutSky, litWindow, roof } from "./openSky"
import { at, beam, cells, range, slab, upright } from "./tools"

const IRON = ["#4a6474", "#54707e", "#40586a"]
const WOOD = ["#7c6a5a", "#887464", "#6e5e50"]
const SAIL = ["#7a86a8", "#8a96b4", "#6c789c"]

/** A crane, which has had nothing to lift since there were ships. */
const crane = (
  cut: Cutter,
  [x, top, foot]: readonly [number, number, number],
  way: number,
) => {
  const look = { colors: IRON, light: 0.44 }
  beam(cut, [x, foot, x, top], 14, look)
  beam(cut, [x - way * 2, top + 1.6, x + way * 6, top - 1], 9, look)
  beam(cut, [x, top + 3.4, x + way * 3.4, top], 6, look)
}

/** The mast of a ship that was left where it lay. */
const mast = (cut: Cutter, x: number, top: number, foot: number) => {
  beam(cut, [x, top, x, foot], 9, { colors: WOOD, light: 0.42 })
  beam(cut, [x - 2.4, top + 1.6, x + 2.4, top + 1.6], 6, {
    colors: WOOD,
    light: 0.42,
  })
  cut(
    cells(
      x - 2.1,
      top + 1.8,
      x + 2.1,
      top + 1.8,
      x + 1.5,
      top + 4.4,
      x - 1.7,
      top + 3.8,
    ),
    { colors: SAIL, light: 0.36, unlit: 0.7, cut: upright(64) },
  )
}

/** Where the middle of the ship is that missed the tide. */
const SHIP = 31.5
const HULL = ["#7a4a52", "#86545a", "#6c404a"]
const GILT = ["#b88a4c", "#c89a58"]

/** All of a great ship that is seen from the quay: its stern, and who still lives there. */
const stern = (cut: Cutter) => {
  const put = (...points: number[]) =>
    cells(...points.map((n, i) => (i % 2 ? n : SHIP + n)))
  cut(
    put(
      -4.6,
      14,
      -6.4,
      10.4,
      -6,
      7.4,
      -5.1,
      4.9,
      0,
      3.6,
      5.1,
      4.9,
      6,
      7.4,
      6.4,
      10.4,
      4.6,
      14,
    ),
    {
      colors: HULL,
      light: 0.5,
      unlit: 0.66,
      cut: strips(Math.PI / 2, 46),
      inner: 2.6,
      lead: 7,
      isSoft: true,
    },
  )
  // A garland along each deck, as round as the hull is
  for (const [half, y, sag] of [
    [5.5, 5.4, -1],
    [6.1, 8.5, 0.35],
    [6.1, 11.5, 0.4],
  ]) {
    beam(
      cut,
      [
        -half,
        y,
        -half / 2,
        y + sag * 0.75,
        0,
        y + sag,
        half / 2,
        y + sag * 0.75,
        half,
        y,
      ].map((n, i) => (i % 2 ? n : n + SHIP)),
      8,
      {
        colors: GILT,
        light: 0.52,
        cut: upright(52),
        lead: 4,
      },
    )
  }
  for (const x of [-3.6, -1.2, 1.2, 3.6]) {
    litWindow(cut, [SHIP + x, 7.9, 1.5, 2.1 - Math.abs(x) * 0.08])
  }
  for (const x of [-4.4, -2.2, 0, 2.2, 4.4]) {
    litWindow(cut, [SHIP + x, 11.2, 1.4, 1.8], x === 0 ? SEA : undefined)
  }
  // Two lanterns, for a tide that may still come
  for (const way of [-1, 1]) {
    beam(cut, [SHIP + way * 5, 5, SHIP + way * 5.3, 3.9], 5, { colors: GILT })
    cut(ellipse(at(SHIP + way * 5.3), at(3.3), at(0.42), at(0.6), 16), {
      colors: ["#ffdb92", "#ffc86a"],
      light: 0.95,
      unlit: 0.42,
      shines: true,
      cut: upright(20),
      lead: 5,
    })
  }
}
/** The one window in which one can still see it. */
const SEA = ["#4ac0c8", "#6ad4d0", "#3aa8c0"]

export const dryDock: Character = {
  hues: {
    wall: ["#234c5e", "#2a5668", "#1e4252"],
    column: ["#4c8490", "#588e96"],
    niche: ["#34687a", "#3c7282"],
    deep: ["#16323e", "#1b3a46"],
  },
  stone: ["#35566c", "#3e6076", "#2d4c62", "#476a80"],
  window: null,
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  shine: { x: at(SHIP), y: at(8) },
  back(cut) {
    cutSky(cut, 64, 18)
    roof(cut, [1, 18, 9.6, 12.5], 0.3)
    roof(cut, [45, 63, 9.2, 12.5], 0.3)
    chimney(cut, 3.4, 8, 12)
    crane(cut, [20.4, 4.6, 12.4], -1)
    crane(cut, [47, 4.2, 12.4], 1)
    mast(cut, 23.4, 5.4, 14)
    mast(cut, 39.8, 6, 14)
    stern(cut)
    // What the jackdaw has built on: a hook that was never hauled in
    beam(cut, [31.5, 1, 31.5, 7], 5, { colors: IRON, light: 0.5 })
    // The rail that the ferry hangs on, from one quay to the other
    slab(cut, [18, 1.15, 45, 1.6], {
      colors: IRON,
      light: 0.6,
      cut: upright(150),
    })
    for (const x of range(19, 44, 5)) {
      slab(cut, [x, 1, x + 0.4, 1.8], { colors: IRON, light: 0.7 })
    }
  },
  front(cut) {
    for (const [from, to] of [
      [19, 22],
      [25, 29],
      [33, 37],
      [40, 43],
    ]) {
      abyss(cut, [from, to, 14, 18])
    }
  },
}
