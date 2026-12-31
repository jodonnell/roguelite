import { fan, shards } from "../cuts"
import { scatter } from "../noise"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, range, slab } from "./tools"

const FACE = { x: 15.5, y: 25 }
const AIR = ["#2c3a78", "#344486", "#28346c", "#3a4c92"]
const BRASS = ["#8c7850", "#9a865c", "#7e6c48"]

/** Rings that go out from the face of the clock, and stop. */
const rings = (x: number, y: number) => {
  const [across, down] = [x - at(FACE.x), y - at(FACE.y)]
  const ring = Math.floor((Math.hypot(across, down) - 330) / 118)
  const count = 13 + Math.max(0, ring) * 4
  const turn = Math.atan2(down, across) / (Math.PI * 2) + 1.02
  return (ring + 4) * 200 + Math.floor((turn + ring * 0.071) * count)
}

/** A wheel with teeth. It would go round if there were any time to do it in. */
const wheel = (
  cut: Cutter,
  x: number,
  y: number,
  size: number,
  teeth: number,
) => {
  const points = range(0, teeth * 4 - 1).flatMap((i) => {
    const turn = (i / (teeth * 4)) * Math.PI * 2
    const far = i % 4 < 2 ? size : size * 0.84
    return [x + Math.cos(turn) * far, y + Math.sin(turn) * far]
  })
  cut(cells(...points), {
    colors: BRASS,
    light: 0.5,
    unlit: 0.8,
    cut: fan(at(x), at(y), 6, [at(size * 0.24), at(size * 0.62)]),
    lead: 5,
    inner: 2.4,
  })
}

/** The inside of a tower clock, in an hour in which it doesn't go. */
export const thirteenth: Character = {
  hues: {
    wall: AIR,
    column: ["#4a5090"],
    niche: AIR,
    deep: ["#1a2048"],
  },
  stone: ["#46487c", "#505288", "#3e4070", "#5a5c94"],
  stoneCut: shards(92, 8),
  window: null,
  shine: { x: at(FACE.x), y: at(FACE.y) },
  sun: { x: at(16), y: -300 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  hasLamps: false,
  back(cut) {
    slab(cut, [0, 0, 32, 36], {
      colors: AIR,
      light: glow(FACE.x, FACE.y, 15, 0.3, 0.6),
      unlit: 0.8,
      cut: rings,
      lead: 4.6,
      inner: 2.6,
    })
    wheel(cut, 6.4, 25.4, 2.5, 12)
    wheel(cut, 25.8, 24.2, 3, 14)
    wheel(cut, 22, 16.6, 2.1, 11)
    wheel(cut, 9.4, 15.4, 2.6, 13)
    wheel(cut, 17.6, 10.4, 1.9, 10)
    wheel(cut, 13.4, 6.2, 1.5, 9)
    // The rope of the bell, which nobody has pulled
    beam(cut, [16.2, 0, 16.1, 4, 16.3, 9, 16.1, 13], 3.4, {
      colors: ["#a89878"],
      light: 0.5,
      cut: (_, y) => Math.floor(y / 40),
    })
    // Drops that have stopped on their way down
    for (const i of range(0, 26)) {
      const [x, y] = [3 + scatter(i, 1) * 26, 3 + scatter(i, 2) * 26]
      cut(cells(x, y - 0.24, x + 0.09, y, x, y + 0.1, x - 0.09, y), {
        colors: ["#a8c8f0"],
        light: 0.62,
        unlit: 0.85,
        lead: 2.8,
      })
    }
  },
}
