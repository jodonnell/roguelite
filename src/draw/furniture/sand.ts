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
import { shards } from "../glass/cuts"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { box, oval, slices } from "../things/shapes"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const SAND = ["#d9a24a", "#c98f3e", "#e4b25a", "#bf8638"]
/** A heap of sand, whose foot is at 0. */
const heap = (wide: number, high: number, seed: number): Glass => [
  {
    points: box(-wide / 2, -high, wide, high),
    colors: SAND,
    isSharp: true,
    light: 0.36,
    outer: 5,
    inner: 2.6,
    cut: shards(74, seed),
  },
]
const upper = heap(UPPER_WIDE, UPPER_HIGH, 3)
const lower = heap(LOWER_WIDE, RISE, 8)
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
  glasses: [cork, upper, lower, upperLip, lowerLip, ring],
  create(piece) {
    const above = createPart(upper).view
    const below = createPart(lower).view
    const aboveTop = createPart(upperLip).view
    const belowTop = createPart(lowerLip).view
    const plug = createPart(cork).view
    const neck = createPart(ring).view
    const stream = new Graphics()
    const view = new Container({
      children: [stream, below, belowTop, neck, plug],
    })
    // What is in it is seen only once it has run down.
    const front = new Container({ children: [above, aboveTop] })
    const flight = { x: 0, y: 0, vx: 7, vy: -9 }
    return {
      view,
      front,
      trembling: [plug, neck],
      step({ rooms, at }) {
        // Its face is no foe's either. The ledges of the sand stay as they are.
        plug.tint = isWon(rooms[at]) ? "#ffffff" : "#8a8494"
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
        above.position.set(x, y - CELL)
        above.scale.y = 1 - run
        aboveTop.position.set(x, y - CELL - UPPER_HIGH * (1 - run))
        below.position.set(x, floor)
        below.scale.y = run
        belowTop.position.set(x, floor - RISE * run)
        belowTop.visible = run > 0
        above.visible = run < 1
        neck.position.set(x, y + 44)
        plug.position.set(x + flight.x, y + flight.y)
        plug.rotation = flight.x * 0.02
        stream.clear()
        if (piece.state !== "runs") return
        const wide = 15 + Math.sin(piece.steps * 0.7) * 3
        const bottom = floor - RISE * run
        stream
          .rect(x - wide - 4, y - CELL, wide * 2 + 8, bottom - y + CELL)
          .fill("#2b2433")
          .rect(x - wide, y - CELL, wide * 2, bottom - y + CELL)
          .fill("#d9a24a")
        for (let i = 0; i < 9; i += 1) {
          const at = ((piece.steps * 14 + i * 71) % (bottom - y)) + y
          stream.rect(x - wide + i * 3, at, 7, 26).fill("#ffe0a0")
        }
      },
    }
  },
}
