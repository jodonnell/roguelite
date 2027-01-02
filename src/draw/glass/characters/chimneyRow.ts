import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { abyss, chimney, cutSky, gable, litWindow, roof } from "./openSky"
import { at, beam, range, slab, upright } from "./tools"

const COPPER = ["#4c988e", "#5aa89c", "#3f867e"]
const WOOD = ["#7c6a5a", "#887464", "#6e5e50"]

/** Whoever lives between so many chimneys never sleeps, and keeps a light on. */
const HOUSE = 28.4
/** Where the jackdaw has built. */
const NEST = 43.5

/** Poles and a ladder, for a sweep who has given notice. */
const scaffold = (cut: Cutter, from: number, to: number, y: number) => {
  for (const x of [from + 0.5, to - 0.5]) {
    beam(cut, [x, y, x, 14.6], 6, { colors: WOOD, light: 0.42 })
  }
  beam(cut, [from + 0.5, y + 0.8, to - 0.5, y + 3.4], 4, {
    colors: WOOD,
    light: 0.4,
  })
}

export const chimneyRow: Character = {
  hues: {
    wall: ["#234c5e", "#2a5668", "#1e4252"],
    column: ["#4c8490", "#588e96"],
    niche: ["#34687a", "#3c7282"],
    deep: ["#16323e", "#1b3a46"],
  },
  stone: ["#2a5058", "#325a60", "#24464e", "#3a6468"],
  window: null,
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  shine: { x: at(HOUSE), y: at(8) },
  back(cut) {
    cutSky(cut, 64, 18)
    roof(cut, [0, 9, 13, 17], 0.3)
    roof(cut, [20, 35, 12.4, 17], 0.3)
    roof(cut, [46, 63, 12, 17], 0.3)
    chimney(cut, HOUSE + 2.6, 4.2, 9)
    gable(cut, [HOUSE, 4.6, 3.4, 15])
    litWindow(cut, [HOUSE, 10.6, 3.9, 4.6])
    for (const aside of [-2.9, 2.9]) {
      litWindow(cut, [HOUSE + aside, 13.3, 0.9, 1.5])
    }
    gable(cut, [57.8, 2.6, 8.2, 15])
    litWindow(cut, [57.8, 13, 1.6, 2.2], ["#f6a4b4", "#f08c9e"])
    for (const [x, top] of [
      [5.5, 11.4],
      [61.4, 10.8],
    ]) {
      chimney(cut, x, top, 17)
    }
    // One is taller than all others, and no smoke has come out of it for years.
    chimney(cut, NEST, 4, 13)
    scaffold(cut, 8, 15, 7)
    scaffold(cut, 18, 25, 10)
    scaffold(cut, 51, 57, 10)
    // The flue that they all share goes from roof to roof.
    for (const [from, to, y] of [
      [14, 33, 14.2],
      [32, 42, 14.2],
      [41, 51, 14.2],
    ]) {
      slab(cut, [from, y, to, y + 0.8], {
        colors: COPPER,
        light: 0.44,
        cut: upright(110),
      })
      for (const x of range(from + 2, to - 1, 4)) {
        slab(cut, [x, y - 0.15, x + 0.35, y + 0.95], {
          colors: COPPER,
          light: 0.54,
        })
      }
    }
  },
  front(cut) {
    abyss(cut, [8, 11, 15, 18])
    abyss(cut, [19, 22, 15, 18])
    abyss(cut, [34, 37, 15, 18])
    abyss(cut, [45, 48, 15, 18])
  },
}
