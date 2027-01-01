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

/**
 * One sinks through the sand above, and whoever is in it is seen through what lies
 * before them. Behind them it is as thick as sand is, and no wall is seen through it.
 */
const SEEN = 0.55
/** From the light of its top down to what has lain there for longest. */
const LAYERS = [
  ["#ffe2a0", "#fbdc96"],
  ["#f6d286", "#f2cc7e"],
  ["#eec276", "#eabc6e"],
  ["#e2b068", "#deaa62"],
  ["#d29c5a", "#cc9656"],
]
/** It is loose: no lead between its layers, or it would be a board. */
const GRAINY: Painted = {
  deep: "#b07a4a",
  high: "#fff6d8",
  round: 6,
  relief: 0.25,
  depth: 0.3,
  hatch: 0,
  grain: 0,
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
    light: 0.8 - layer * 0.05,
    outer: 0,
    inner: 0,
    painted: GRAINY,
  }))
}

/** A number from 0 to 1 that is always the same for the same one. */
const chance = (i: number) => {
  const wild = Math.sin(i * 127.1 + 3.7) * 43758.5453
  return wild - Math.floor(wild)
}

/** What makes sand of it: grains, light ones and dark ones, all over it. */
const grains = (wide: number, high: number) => {
  const view = new Graphics()
  const count = (wide * high) / 420
  for (let i = 0; i < count; i += 1) {
    const size = 2 + chance(i + 0.3) * 3.4
    view
      .rect((chance(i) - 0.5) * wide, -chance(i + 0.6) * high, size * 1.3, size)
      .fill(
        i % 3 === 0
          ? { color: "#fff6d4", alpha: 0.75 }
          : { color: "#9a6238", alpha: 0.5 },
      )
  }
  return view
}

/** Its surface: loose little heaps, as no board has them. The feet sink into them. */
const crest = (wide: number, seed: number) => {
  const points = [-wide / 2, 16]
  for (let x = -wide / 2; x <= wide / 2; x += 20) {
    const ends = Math.min(1, (wide / 2 - Math.abs(x)) / 40)
    const swell = Math.sin(x / 47 + seed) * 4 + Math.sin(x / 19 + seed * 2) * 3
    points.push(x, -ends * (8 + swell))
  }
  return new Graphics()
    .poly([...points, wide / 2, 16])
    .fill("#ffe8ae")
    .stroke({ color: "#7a4a34", width: 2.5, alignment: 1 })
}
const upper = heap(UPPER_WIDE, UPPER_HIGH, -22)
const lower = heap(LOWER_WIDE, RISE, 20)
/** Where it comes down it stands up in a cone, for as long as it runs. */
const cone: Glass = [
  {
    points: [-230, 4, -120, -22, -38, -62, 0, -74, 38, -62, 120, -22, 230, 4],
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

/** The neck of glass under the sand above: wide at its top, and so narrow at its ring. */
const NECK = { wide: 176, from: -CELL, to: 40, narrow: 30 }
const neckAt = (part: number) =>
  NECK.narrow + (NECK.wide - NECK.narrow) * (1 - part) ** 1.7
/** One side of it, from so far down. */
const neckSide = (way: 1 | -1, from = 0) =>
  Array.from({ length: 9 }, (_, i) => {
    const part = from + ((1 - from) * i) / 8
    return {
      x: way * neckAt(part),
      y: NECK.from + (NECK.to - NECK.from) * part,
    }
  })
const neckShape = (from: number) => [
  ...neckSide(-1, from),
  ...neckSide(1, from).toReversed(),
]
/** It is full until only so much is left to run. */
const NECK_LASTS = 0.14
/** It is glass: a dark edge, and a light one in it. */
const neckGlass = () => {
  const view = new Graphics()
  for (const way of [-1, 1] as const) {
    for (const [color, width] of [
      ["#1a1428", 13],
      ["#a8dcd4", 5],
    ] as const) {
      const [first, ...rest] = neckSide(way)
      view.moveTo(first.x, first.y)
      for (const { x, y } of rest) view.lineTo(x, y)
      view.stroke({ color, width, join: "round" })
    }
  }
  return view
}

const RUNNERS = 46
/**
 * How the sand above runs: from all sides towards its middle, and down into the neck.
 * `high` is what is left of it, and its foot is at 0.
 */
const runDown = (view: Graphics, high: number, age: number) => {
  view.clear()
  if (high < 6) return
  // What is on its way is brighter than what still lies there.
  for (const [part, alpha] of [
    [0.9, 0.2],
    [0.5, 0.28],
  ]) {
    const top = (UPPER_WIDE / 2) * part
    const foot = NECK.wide * part * 0.8
    view
      .poly([-top, -high, top, -high, foot * 0.9, -high * 0.3, foot, 0])
      .poly([-top, -high, foot, 0, -foot, 0, -foot * 0.9, -high * 0.3])
      .fill({ color: "#fff0c0", alpha: alpha * 0.5 })
  }
  for (let i = 0; i < RUNNERS; i += 1) {
    const way = i % 2 === 0 ? 1 : -1
    const from = (0.12 + 0.84 * chance(i)) * (UPPER_WIDE / 2)
    const part = (age * 0.011 + chance(i + 0.5)) % 1
    // First along the surface, and then down.
    const x = way * from * (1 - part) ** 1.3
    const y = -high * (1 - part ** 2.2)
    const next = Math.min(1, part + 0.05)
    view
      .moveTo(x, y)
      .lineTo(way * from * (1 - next) ** 1.3, -high * (1 - next ** 2.2))
      .stroke({
        color: i % 3 ? "#fffbe6" : "#a86c3c",
        width: 4.5,
        alpha: Math.min(1, part * 8, (1 - part) * 8),
        cap: "round",
      })
  }
}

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
    const sandOf = (glass: Glass, wide: number, high: number) =>
      new Container({ children: [createPart(glass).view, grains(wide, high)] })
    const above = sandOf(upper, UPPER_WIDE, UPPER_HIGH)
    // The same again behind whoever is in it.
    const behind = sandOf(upper, UPPER_WIDE, UPPER_HIGH)
    const below = sandOf(lower, LOWER_WIDE, RISE)
    const running = new Graphics()
    const aboveCrest = crest(UPPER_WIDE, 1)
    const belowCrest = crest(LOWER_WIDE, 4)
    // What is in the neck is the last to run out of it.
    const inNeck = new Graphics()
    const neckGrains = grains(NECK.wide * 2, NECK.to - NECK.from)
    neckGrains.y = NECK.to
    const neckHole = new Graphics()
    let emptied = -1
    const fillNeck = (run: number) => {
      const from = Math.max(0, 1 - (1 - run) / NECK_LASTS)
      if (from === emptied) return
      emptied = from
      inNeck.clear().poly(neckShape(from)).fill("#e2b068")
      neckHole.clear().poly(neckShape(from)).fill("#ffffff")
    }
    neckGrains.mask = neckHole
    const neckSand = new Container({
      children: [inNeck, neckGrains, neckHole],
    })
    const bulb = neckGlass()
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
    const behindHole = aboveHole.clone()
    behind.mask = behindHole
    below.mask = belowHole
    const aboveTop = createPart(upperLip).view
    const belowTop = createPart(lowerLip).view
    const plug = createPart(cork).view
    const neck = createPart(ring).view
    const stream = new Graphics()
    const view = new Container({
      children: [
        behind,
        behindHole,
        neckSand,
        bulb,
        stream,
        peak,
        belowCrest,
        below,
        belowHole,
        belowTop,
        neck,
        plug,
      ],
    })
    const front = new Container({
      children: [aboveCrest, above, aboveHole, running, aboveTop],
    })
    const flight = { x: 0, y: 0, vx: 7, vy: -9 }
    return {
      view,
      front,
      trembling: [plug, neck],
      step({ rooms, at }) {
        // Its face is no foe's either. The ledges of the sand stay as they are.
        // It keeps the color of sand in a fight, or it would be a board.
        const isLit = isWon(rooms[at])
        plug.tint = isLit ? "#ffffff" : "#8a8494"
        for (const part of [
          above,
          behind,
          below,
          peak,
          running,
          aboveCrest,
          belowCrest,
          neckSand,
          bulb,
        ])
          part.tint = isLit ? "#ffffff" : "#948471"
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
        behind.position.copyFrom(above.position)
        behindHole.position.copyFrom(aboveHole.position)
        aboveCrest.position.set(x, y - CELL - UPPER_HIGH * (1 - run))
        running.position.set(x, y - CELL)
        neckSand.position.set(x, y)
        fillNeck(run)
        bulb.position.set(x, y)
        aboveTop.position.set(x, y - CELL - UPPER_HIGH * (1 - run))
        below.position.set(x, floor + RISE * (1 - run))
        belowHole.position.set(x, floor)
        below.visible = run > 0
        belowTop.position.set(x, floor - RISE * run)
        belowTop.visible = run > 0
        belowCrest.position.set(x, floor - RISE * run)
        belowCrest.visible = run > 0
        for (const part of [above, behind, aboveCrest, neckSand])
          part.visible = run < 1
        neck.position.set(x, y + 44)
        plug.position.set(x + flight.x, y + flight.y)
        plug.rotation = flight.x * 0.02
        const isRunning = piece.state === "runs"
        stream.visible = isRunning
        peak.visible = isRunning
        running.visible = isRunning
        if (!isRunning) return
        const age = piece.steps + alpha
        const bottom = floor - RISE * run
        const left = Math.min(age, RUN_STEPS - age) / CONE_STEPS
        peak.position.set(x, bottom)
        peak.scale.set(
          0.5 + 0.5 * Math.min(1, left),
          Math.max(0, Math.min(1, left)),
        )
        pour(stream, { x, top: y + NECK.to - 8, bottom, age })
        runDown(running, UPPER_HIGH * (1 - run), age)
      },
    }
  },
}
