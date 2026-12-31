import { Container } from "pixi.js"
import {
  BEADS,
  BEADS_HEIGHT as H,
  BEADS_WIDTH as W,
  beadsAt,
  ROD_REACH,
  TAGS,
} from "@/src/sim/furniture/countingBeads"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import { dimmed } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lightOf } from "./ready"

const BRASS = ["#c8963c", "#b8862e", "#d8a84c"]
const COLORS = [
  ["#3fb0a4", "#34a094", "#56c2b4"],
  ["#f2b04a", "#e6a038", "#ffc466"],
  ["#5f8ed8", "#527ecb", "#78a4e6"],
]
const PAPER = ["#fff0cc", "#f4e2b8"]
const INK = ["#3a2a5c"]
const ONE = W / BEADS
/** The rod goes through the middle of its beads, and ends where they do. */
const END = ROD_REACH + W / 2

/** 0, 0 is the middle of the rod, at the foot of its beads. */
const rod = cutGlass((cut) => {
  cut(box(-END, -H / 2 - 5, END * 2, 10), {
    colors: BRASS,
    light: 0.7,
    cut: strips(0, 90),
    lead: 4,
  })
  for (const side of [-1, 1]) {
    cut(ellipse(side * (END + 8), -H / 2, 15, 19, 16), {
      colors: BRASS,
      light: 0.85,
      cut: fan(side * (END + 8), -H / 2, 6),
      lead: 4,
    })
  }
})

/** Their tops are flat, as they are for standing on. */
const beads = cutGlass((cut) => {
  for (let i = 0; i < BEADS; i += 1) {
    const x = -W / 2 + ONE * (i + 0.5)
    const [a, b] = [ONE / 2 - 1, H / 2]
    cut(
      [
        [-0.62, -1],
        [0.62, -1],
        [0.94, -0.62],
        [1, 0],
        [0.94, 0.62],
        [0.62, 1],
        [-0.62, 1],
        [-0.94, 0.62],
        [-1, 0],
        [-0.94, -0.62],
      ].flatMap(([u, v]) => [x + u * a, -H / 2 + v * b]),
      {
        colors: COLORS[i % COLORS.length],
        light: 0.92,
        cut: fan(x, -H / 2, 8, [b * 0.42]),
        lead: 6,
      },
    )
    // They are of polished wood: a light above, and the hole that the rod goes in by.
    cut(ellipse(x - a * 0.3, -H / 2 - b * 0.56, a * 0.4, b * 0.17, 14), {
      colors: ["#fffaf0"],
      light: 1,
      lead: 2,
    })
    cut(ellipse(x, -H / 2, a * 0.36, b * 0.24, 14), {
      colors: BRASS,
      light: 0.8,
      cut: fan(x, -H / 2, 5),
      lead: 4,
    })
  }
})

/** A slip on a wire, with what they have come to on it. */
const tagWith = (strokes: number) =>
  cutGlass((cut) => {
    cut(limb([0, 6, 0, -TAGS * 0.4], [3]), { colors: BRASS, light: 0.7 })
    cut(box(-19, -TAGS, 38, TAGS * 0.66), {
      colors: PAPER,
      light: 1,
      lead: 4,
    })
    for (let i = 0; i < strokes; i += 1) {
      const x = (i - (strokes - 1) / 2) * 9
      cut(limb([x - 1, -TAGS + 7, x + 1, -TAGS * 0.34 - 7], [2.4]), {
        colors: INK,
        light: 0.4,
        lead: 1,
      })
    }
  })
const tags = [tagWith(1), tagWith(3)]

export const countingBeads: FurnitureLook = dimmed({
  glasses: [rod, beads, ...tags],
  create(piece) {
    const { homeX, homeY } = piece
    const bar = createPart(rod).view
    bar.position.set(homeX, homeY)
    const slips = tags.map((one, i) => {
      const { view } = createPart(one)
      view.position.set((i === 0 ? -1 : 1) * (W / 2 - 24), -H + 4)
      return view
    })
    const row = new Container({ children: [...slips, createPart(beads).view] })
    let swing = 0
    let speed = 0
    let was = piece.turn
    let now = piece.turn
    return {
      view: new Container({ children: [bar, row] }),
      trembling: [row],
      told({ what }) {
        if (what === "counts") speed += piece.spin === 1 ? 0.14 : -0.14
        if (what === "clicks") speed += 0.08
      },
      step() {
        was = now
        now = piece.turn
        speed = (speed - (now - was) * 0.4 - swing * 0.12) * 0.86
        swing += speed
      },
      draw(_, alpha) {
        const turn = was + (now - was) * alpha
        row.position.set(beadsAt(piece, turn), homeY)
        for (const slip of slips) slip.rotation = swing
      },
      lights: () =>
        lightOf(piece, beadsAt(piece, piece.turn), homeY - H, false),
    }
  },
})
