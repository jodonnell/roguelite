import { isWon } from "@/src/sim/room"
import { EYE_LIGHT } from "@/src/draw/glass/gaze"
import { Container, Graphics } from "pixi.js"
import {
  LOWER_DOWN,
  LOWER_WIDE,
  RISE,
  RUN_STEPS,
  runOf,
  UPPER_HIGH,
  UPPER_WIDE,
} from "@/src/sim/furniture/sand"
import { CELL } from "@/src/sim/grid"
import { createPart } from "../glass/part"
import type { Painted } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { oval, slices } from "../things/shapes"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

/** One sinks through the sand above, and whoever is in it is seen through it. */
const SEEN = 0.72
/** From the light of its top down to what has lain there for longest. */
const LAYERS = [
  ["#f2dca4", "#ecd294"],
  ["#e2c484", "#dabb7a"],
  ["#cfab6e", "#c8a266"],
  ["#b8925e", "#b08a58"],
  ["#9c7850", "#94704c"],
]
/** It is loose: grains in it, and hardly any lead. */
const GRAINY: Painted = {
  deep: "#8a5a4a",
  high: "#fff6d8",
  round: 10,
  relief: 0.5,
  depth: 0.5,
  hatch: 0,
  grain: 1.6,
}
const ALONG = 60

/**
 * Sand whose foot is at 0, in layers as it has run there. In the middle they are
 * heaped up by so much, or sag if that is less than nothing.
 */
const heap = (wide: number, high: number, middle: number): Glass => {
  const thick = high / LAYERS.length
  const edge = (layer: number, x: number) => {
    if (layer === 0) return -high
    if (layer === LAYERS.length) return 0
    const swell = middle * Math.exp(-((x / (wide * 0.2)) ** 2))
    const wave =
      (Math.sin(x / 130 + layer * 2.3) + Math.sin(x / 57 + layer) * 0.4) *
      thick *
      0.3
    return Math.max(-high, Math.min(0, -high + layer * thick - swell + wave))
  }
  const stops = Array.from(
    { length: wide / ALONG + 1 },
    (_, i) => i * ALONG - wide / 2,
  )
  return LAYERS.map((colors, layer) => ({
    points: [
      ...stops.flatMap((x) => [x, edge(layer, x)]),
      ...stops.toReversed().flatMap((x) => [x, edge(layer + 1, x)]),
    ],
    colors,
    isSharp: true,
    light: 0.66 - layer * 0.06,
    outer: 1,
    inner: 0.8,
    // Where one dune lies against the next.
    cut: (x, y) =>
      Math.floor((x + layer * 190 + Math.sin(y / 20) * 24 + y * 2.4) / 420),
    painted: GRAINY,
  }))
}
const upper = heap(UPPER_WIDE, UPPER_HIGH, -22)
const lower = heap(LOWER_WIDE, RISE, 20)
/** Where it comes down it stands up in a cone, for as long as it runs. */
const cone: Glass = [
  {
    points: [-170, 4, -84, -16, -26, -46, 0, -54, 26, -46, 84, -16, 170, 4],
    colors: LAYERS[0],
    light: 0.74,
    outer: 2,
    inner: 0.8,
    cut: (x, y) => (x + y * 0.5 < -12 ? 0 : 1),
    painted: GRAINY,
  },
]
const CONE_STEPS = 50
const GRAINS = 14

/** What runs through the neck: a strand that never hangs quite still, and grains. */
const pour = (
  stream: Graphics,
  { x, top, bottom, age }: Record<"x" | "top" | "bottom" | "age", number>,
) => {
  const swing = (y: number) => Math.sin(y / 38 - age * 0.55) * 2.4
  const strand = (wide: number, color: string) => {
    const side = (way: 1 | -1) =>
      Array.from({ length: 13 }, (_, i) => {
        const y = top + ((bottom - top) * i) / 12
        const half = wide * (1 - 0.45 * Math.sin((Math.PI * i) / 12))
        return { x: x + way * half + swing(y), y }
      })
    stream.poly([...side(-1), ...side(1).toReversed()]).fill(color)
  }
  stream.clear()
  strand(22, "#2b2433")
  strand(17, "#d2ad6c")
  strand(7, "#f6e2ac")
  for (let i = 0; i < GRAINS; i += 1) {
    // They fall along with it, faster and faster.
    const part = ((age * 0.028 + i * 0.381) % 1) ** 1.6
    const y = top + (bottom - top) * part
    const aside = ((i * 37) % 23) - 11
    stream.rect(x + aside + swing(y), y, 3, 16).fill("#fff4d0")
    // And where they land they hop away.
    const hop = (age * 0.05 + i * 0.619) % 1
    const way = (i % 2 === 0 ? 1 : -1) * (30 + ((i * 53) % 90))
    const up = Math.sin(hop * Math.PI) * (16 + ((i * 29) % 26))
    stream
      .rect(x + way * hop, bottom - up, 5, 5)
      .fill({ color: "#f6e2ac", alpha: 1 - hop * hop })
  }
}
const upperLip: Glass = [lip(-UPPER_WIDE / 2, UPPER_WIDE / 2)]
const lowerLip: Glass = [lip(-LOWER_WIDE / 2, LOWER_WIDE / 2)]
/** The cork is a face that has held its breath for long. */
const cork: Glass = [
  {
    points: [-34, -36, 34, -36, 24, 38, -24, 38],
    colors: ["#b06a4a", "#a05c40", "#bc7854"],
    isSharp: true,
    light: 0.95,
    outer: 6,
    cut: (x, y) => (y < 6 ? 0 : 1) + (x < 0 ? 0 : 2),
  },
  ...[-13, 13].flatMap((x) => [
    { points: oval(x, -10, 9), colors: [EYE_LIGHT], light: 1.4, outer: 3.4 },
    { points: oval(x, -9, 3.5), colors: ["#24163a"], light: 0.3, outer: 1 },
  ]),
  { points: oval(0, 14, 7, 5), colors: ["#5a2a2a"], light: 0.4, outer: 3 },
]
const ring: Glass = [
  {
    points: oval(0, 0, 56, 14, 18),
    colors: ["#ffcf4a", "#e0a838"],
    light: 0.9,
    outer: 5,
    cut: slices(10),
  },
]

export const sand: FurnitureLook = {
  glasses: [cork, upper, lower, cone, upperLip, lowerLip, ring],
  create(piece) {
    const above = createPart(upper).view
    const below = createPart(lower).view
    const peak = createPart(cone).view
    above.alpha = SEEN
    // It sinks into the neck, and comes up out of the floor, and isn't pressed flat.
    const aboveHole = new Graphics()
      .rect(-UPPER_WIDE / 2, -UPPER_HIGH, UPPER_WIDE, UPPER_HIGH)
      .fill("#ffffff")
    const belowHole = new Graphics()
      .rect(-LOWER_WIDE / 2, -RISE, LOWER_WIDE, RISE)
      .fill("#ffffff")
    above.mask = aboveHole
    below.mask = belowHole
    const aboveTop = createPart(upperLip).view
    const belowTop = createPart(lowerLip).view
    const plug = createPart(cork).view
    const neck = createPart(ring).view
    const stream = new Graphics()
    const view = new Container({
      children: [stream, peak, below, belowHole, belowTop, neck, plug],
    })
    const front = new Container({ children: [above, aboveHole, aboveTop] })
    const flight = { x: 0, y: 0, vx: 7, vy: -9 }
    return {
      view,
      front,
      trembling: [plug, neck],
      step({ rooms, at }) {
        // Its face is no foe's either. The ledges of the sand stay as they are.
        const light = isWon(rooms[at]) ? "#ffffff" : "#8a8494"
        for (const part of [plug, above, below, peak]) part.tint = light
        if (piece.state === "") return
        flight.x += flight.vx
        flight.y += flight.vy
        flight.vy += 0.9
        plug.visible = flight.y < 900
      },
      draw(_, alpha) {
        const late = piece.state === "runs" ? alpha / RUN_STEPS : 0
        const run = Math.min(1, runOf(piece) + late)
        const { x, y } = piece
        const floor = y + LOWER_DOWN
        above.position.set(x, y - CELL + UPPER_HIGH * run)
        aboveHole.position.set(x, y - CELL)
        aboveTop.position.set(x, y - CELL - UPPER_HIGH * (1 - run))
        below.position.set(x, floor + RISE * (1 - run))
        belowHole.position.set(x, floor)
        below.visible = run > 0
        belowTop.position.set(x, floor - RISE * run)
        belowTop.visible = run > 0
        above.visible = run < 1
        neck.position.set(x, y + 44)
        plug.position.set(x + flight.x, y + flight.y)
        plug.rotation = flight.x * 0.02
        const isRunning = piece.state === "runs"
        stream.visible = isRunning
        peak.visible = isRunning
        if (!isRunning) return
        const age = piece.steps + alpha
        const bottom = floor - RISE * run
        const left = Math.min(age, RUN_STEPS - age) / CONE_STEPS
        peak.position.set(x, bottom)
        peak.scale.set(
          0.5 + 0.5 * Math.min(1, left),
          Math.max(0, Math.min(1, left)),
        )
        pour(stream, { x, top: y - CELL, bottom, age })
      },
    }
  },
}
