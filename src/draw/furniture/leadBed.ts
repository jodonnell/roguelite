import { burns } from "@/src/sim/hidden/leadLamp"
import { line, ring, spot, wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import type { FurnitureLook } from "./figure"
import { bareOf, createLead } from "./lead"

const WOOD = {
  deep: "#5a2a5c",
  high: "#ffd0b0",
  round: 8,
  hatch: 0.1,
}
const TIMBER = ["#9a6a80", "#a8788c", "#8c5e78"]
const post = (x: number, high: number): Glass => [
  {
    points: [x - 10, 0, x - 11, -high, x + 11, -high, x + 10, 0],
    colors: TIMBER,
    light: 1,
    outer: 5,
    painted: { ...WOOD, strokes: [line([x - 4, -8, x - 4, -high + 6], 3)] },
  },
  {
    points: ellipse(x, -high - 10, 14, 13, 20),
    colors: ["#ffc65a"],
    light: 1.25,
    outer: 4.5,
    painted: {
      deep: "#a85a5c",
      high: "#fff8d0",
      round: 8,
      strokes: [spot(ring(x - 4, -high - 14, 3), "light")],
    },
  },
]

/** A bed for somebody small. It is quite dark under it. */
const bed: Glass = [
  {
    points: [-122, -14, -122, -52, 122, -52, 122, -14],
    colors: ["#150a2a"],
    light: 0.3,
    isSharp: true,
    outer: 4,
  },
  // Somebody is looking out.
  ...[-14, 14].map((x) => ({
    points: ellipse(x + 20, -30, 6, 5, 14),
    colors: ["#ffc23a"],
    light: 1.6,
    outer: 2.4,
  })),
  {
    points: [-118, -74, -116, -148, -70, -170, -58, -120, -60, -74],
    colors: ["#b8808c", "#a87084"],
    light: 1,
    outer: 5,
    cut: (_, y) => Math.floor(y / 34),
    inner: 2.4,
    painted: { ...WOOD, strokes: [] },
  },
  {
    points: [-112, -72, -114, -104, -86, -116, -46, -108, -42, -74],
    colors: ["#fff2dc"],
    light: 1.35,
    outer: 5,
    painted: {
      deep: "#b88ab0",
      high: "#ffffff",
      round: 14,
      strokes: [line([-100, -92, -84, -98, -62, -94], 3)],
    },
  },
  {
    points: [
      -64, -84, -40, -106, 40, -104, 118, -94, 122, -40, 88, -28, 56, -40, 22,
      -28, -12, -40, -44, -28, -70, -42,
    ],
    colors: ["#5aa8b8", "#7a78c8", "#c878a0", "#e0a860", "#6ab890"],
    light: 1.12,
    outer: 5.5,
    inner: 3,
    cut: (x, y) =>
      Math.floor((x + 200) / 38) * 7 +
      Math.floor((y + x * 0.06 + 200) / 32) * 3,
    painted: {
      deep: "#3a2a78",
      high: "#fff4d8",
      round: 16,
      hatch: 0.08,
      strokes: [wash([-60, -40, 20, -34, 112, -40], 10, 0.35)],
    },
  },
  {
    points: ellipse(24, -76, 15, 15, 20),
    colors: ["#ffe08a", "#ffd060"],
    light: 1.4,
    outer: 3.6,
    inner: 1.8,
    cut: fan(24, -76, 5),
  },
  ...post(-122, 160),
  ...post(122, 112),
]

export const leadBed: FurnitureLook = {
  glasses: [bed, bareOf(bed)],
  create: (piece) =>
    createLead(piece, {
      glass: bed,
      burns,
      says(what) {
        if (what === "cold") return "The lamp is out. Nobody minds."
        if (what !== "empty") return null
        return "There is nobody under the bed. He has nothing to wear."
      },
    }),
}
