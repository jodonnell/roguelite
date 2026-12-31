import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { chimney, cutSky, roof } from "./openSky"
import { at, beam, range, slab, upright } from "./tools"

const COPPER = ["#4c988e", "#5aa89c", "#3f867e"]
const WOOD = ["#7c6a5a", "#887464", "#6e5e50"]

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
  shine: { x: at(32), y: at(6) },
  back(cut) {
    cutSky(cut, 64, 18)
    roof(cut, [1, 14, 12, 17], 0.3)
    roof(cut, [21, 35, 11, 17], 0.3)
    roof(cut, [47, 63, 11.5, 17], 0.3)
    for (const [x, top] of [
      [4.5, 9.4],
      [24.4, 8],
      [31.6, 9],
      [57, 8.8],
    ]) {
      chimney(cut, x, top, 13)
    }
    scaffold(cut, 12, 18, 7)
    scaffold(cut, 18, 25, 9)
    scaffold(cut, 37, 44, 4)
    scaffold(cut, 49, 57, 7)
    // The flue that they all share comes out here and there.
    for (const [from, to, y] of [
      [18, 46, 14.7],
      [14, 20, 13.4],
      [43, 50, 13.4],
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
}
