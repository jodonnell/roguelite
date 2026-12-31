import { Container, FillGradient, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import {
  canOpenDoor,
  type LordDoor,
  lordDoorIn,
  OPENING_STEPS,
  sillOf,
} from "@/src/sim/lordDoors"
import type { Run } from "@/src/sim/state"
import { clamp01, mix, smooth } from "./between"
import { fan, strips } from "./glass/cuts"
import { lampEye, type Look } from "./glass/gaze"
import { createHalo } from "./glass/halo"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { arch, box } from "./glass/shapes"
import { gates } from "./lordDoors/index"
import { flame, signs, stub, STUBS } from "./lordDoors/signs"
import { createHints } from "./pages/keys"
import type { Hands } from "./pages/page"
import { turns } from "./turns"
import { DOOR_HEIGHT, FRAME, type Gate, LEAVES } from "./lordDoors/gate"
import { overshoot } from "./pose"

/*
 * The great door before the hall of a lord. It stands against the wall beside its
 * doorway, and in that is a slab. The eyes in its glass are shut until somebody comes
 * near. When it opens, both go wide, the leaves swing in, and light falls out, before
 * which one sees who waits.
 */

/** A lodger's is no higher than this, in rows. */
const MOST_ROWS_OF_LODGER = 7
const SLAB = { width: CELL, height: 3 * CELL }
/** Whoever is this near wakes it, first one eye and then the other. */
const WAKES_WITHIN = 11 * CELL
const SECOND_EYE_AFTER = 26
/** It shudders so long before it gives way. */
const SHUDDERS = 12
/** For one who knows the lord it flies open in so many steps. */
const FLIES_OPEN = 11
/** What is left of a leaf's width when it is open, and how far it leans then. */
const EDGE_ON = 0.2
const LEANS = 0.1
/** Who waits there is larger than whoever stands before it. */
const SHADE_SIZE = 1.42
/** The eyes in the dark open so many steps after the door has begun to. */
const PEERS_AFTER = 32
const LIGHT_REACH = 760
/** So far before it, it begins to get darker. */
const DUSK = 15 * CELL
/** Where something lies that others have left. */
const SIGN_AT = -372
/** Their candles stand around both feet of the arch, as each found a place. */
const CANDLES = [
  { x: -292, y: 5 },
  { x: -16, y: 5 },
  { x: -266, y: 9 },
  { x: -318, y: 9 },
  { x: -42, y: 9 },
] as const
const MOTES = 7
const MOTE_STEPS = 420
/** Its key is shown so far from the sill, beside the glass, and so high. */
const HINT = { aside: 400, high: 118 }
const HINT_WAITS = 14
const HINT_WAITS_IF_KNOWN = 100

const LOOKS = ["shut", "sly", "wide"] as const satisfies readonly Look[]
type Seen = (typeof LOOKS)[number]

type Painted = Readonly<{
  leaves: Glass
  behind: Glass | null
  frame: Glass
  beyond: Glass
  slab: Glass
  eyes: readonly Readonly<Record<Seen, Glass>>[]
}>

const paint = (gate: Gate): Painted => ({
  leaves: gate.leaves,
  behind: gate.behind ?? null,
  frame: gate.frame,
  beyond: [
    {
      points: arch(0, 0, LEAVES.width + 8, LEAVES.height + 4),
      colors: gate.light,
      isSharp: true,
      light: 1.02,
      outer: 4,
      inner: 2,
      cut: fan(0, -120, 20, [90, 190, 290]),
    },
    {
      points: gate.shade.map((at) => at * SHADE_SIZE),
      colors: ["#2a1448"],
      isSharp: true,
      light: 0.4,
      outer: 5,
    },
  ],
  slab: [
    {
      points: box(0, -SLAB.height, SLAB.width, SLAB.height),
      colors: gate.slab,
      isSharp: true,
      light: 0.8,
      outer: 6,
      inner: 3.4,
      cut: strips(Math.PI / 2, 45),
      painted: { deep: "#1c1040", high: "#fff0d0", round: 9, hatch: 0.12 },
    },
  ],
  eyes: gate.eyes.map(({ x, y, size }, i) => {
    const [color, high] = gate.gaze
    const eye = { x, y, size, color, high, inward: i % 2 ? -1 : 1 } as const
    const as = (look: Look) => lampEye(eye, look)
    return { shut: as("shut"), sly: as("sly"), wide: as("wide") }
  }),
})

const stubs = STUBS.map(stub)

const known = new Map<Gate, Painted>()
const paintedOf = (gate: Gate): Painted => {
  const painted = known.get(gate) ?? paint(gate)
  known.set(gate, painted)
  return painted
}

/** How far it is open, from 0 to 1. */
const openPart = ({ state, isKnown, steps }: LordDoor): number => {
  if (state !== "opening") return state === "open" ? 1 : 0
  if (isKnown) return clamp01(steps / FLIES_OPEN)
  return clamp01((steps - SHUDDERS) / (OPENING_STEPS - SHUDDERS))
}

const lightOf = (color: string) => {
  const fill = new FillGradient({
    type: "radial",
    center: { x: 0.5, y: 0.5 },
    innerRadius: 0,
    outerCenter: { x: 0.5, y: 0.5 },
    outerRadius: 0.5,
    colorStops: [
      { offset: 0, color: `${color}ff` },
      { offset: 0.35, color: `${color}66` },
      { offset: 1, color: `${color}00` },
    ],
  })
  return new Graphics().circle(0, 0, 200).fill(fill)
}

/** It gets darker towards the door, so that its light is what one sees. */
const duskOf = (rows: number) => {
  const fill = new FillGradient({
    type: "radial",
    center: { x: 0.5, y: 0.5 },
    innerRadius: 0,
    outerCenter: { x: 0.5, y: 0.5 },
    outerRadius: 0.5,
    colorStops: [
      { offset: 0, color: "#0c0824c0" },
      { offset: 0.4, color: "#0c082490" },
      { offset: 1, color: "#0c082400" },
    ],
  })
  // It ends at the ground and at the wall, and fades out before the ceiling.
  const high = rows * CELL * 1.15
  const dark = new Graphics().ellipse(0, 0, DUSK, high).fill(fill)
  const mask = new Graphics().rect(-DUSK, -high, DUSK, high).fill("#ffffff")
  dark.mask = mask
  return new Container({ children: [dark, mask] })
}

/** Whether the ground is even so far, so that something can lie on it. */
const isEven = ({ rooms, at }: Run, door: LordDoor, aside: number) => {
  const way = door.side === "left" ? 1 : -1
  const { grid } = rooms[at]
  const floor = door.box.bottom / CELL
  const column = Math.floor((sillOf(door) + way * aside) / CELL)
  const [on, over] = [grid[floor]?.[column], grid[floor - 1]?.[column]]
  return on === "solid" && over === "empty"
}

/**
 * What others have left there, and the candles that they lit: one for each of the
 * family who has gone before, as far as there is room.
 */
const createSigns = (
  run: Run,
  door: LordDoor,
  { color, size }: Readonly<{ color: string; size: number }>,
) => {
  const view = new Container()
  const left = signs[door.lord]
  if (left && [-50, 50].every((by) => isEven(run, door, by - SIGN_AT))) {
    const part = createPart(left).view
    part.position.set(SIGN_AT, 4)
    view.addChild(part)
  }
  const flames = stubs.slice(0, 1 + run.gone).map((glass, i) => {
    const candle = new Container({ children: [createPart(glass).view] })
    candle.position.set(CANDLES[i].x * size, CANDLES[i].y)
    const light = lightOf("#ffc860")
    light.blendMode = "add"
    const burning = createPart(flame).view
    for (const one of [light, burning]) one.y = -STUBS[i] - 4
    candle.addChild(light, burning)
    view.addChild(candle)
    return { light, burning }
  })
  const motes = Array.from({ length: MOTES }, () => {
    const mote = new Graphics().circle(0, 0, 3).fill(color)
    mote.blendMode = "add"
    view.addChild(mote)
    return mote
  })
  return {
    view,
    step(time: number, part: number) {
      flames.forEach(({ light, burning }, i) => {
        const flicker =
          Math.sin(time * 0.19 + i * 2.1) * Math.sin(time * 0.071 + i)
        // The draft from the door bends them.
        burning.scale.set(0.9 - 0.05 * flicker, 0.92 + 0.12 * flicker)
        burning.rotation = 0.06 * flicker - 0.5 * part
        light.scale.set(0.42 + 0.04 * flicker)
        light.alpha = 0.2
      })
      // They come out under the door, and rise as they go.
      motes.forEach((mote, i) => {
        const way = (time / MOTE_STEPS + i / MOTES) % 1
        const sway = Math.sin(time * 0.02 + i * 1.7) * 12
        mote.position.set(-60 - i * 34 - way * 260, -8 - way * 150 + sway * way)
        mote.alpha = Math.sin(way * Math.PI) * 0.55
        mote.scale.set(0.7 + 0.5 * ((i * 7) % 5) * 0.2)
      })
    },
  }
}

const createDoor = (run: Run, door: LordDoor, gate: Gate, hands: Hands) => {
  const { leaves, behind, frame, beyond, slab, eyes } = paintedOf(gate)
  const rows = door.isSmall
    ? Math.min(door.rows, MOST_ROWS_OF_LODGER)
    : door.rows
  const size = (rows * CELL) / DOOR_HEIGHT
  const [color] = gate.light

  const halo = createHalo(frame, 60)
  Object.assign(halo, { blendMode: "add", tint: color })
  const inside = createPart(beyond).view
  // Whoever waits there has been awake for a while.
  const peers = gate.peers.map(([x, y]) => {
    const eye = new Graphics().ellipse(0, 0, 6.5, 8).fill(gate.gaze[1])
    eye.position.set(x * SHADE_SIZE, y * SHADE_SIZE)
    return eye
  })
  const glare = lightOf(color)
  Object.assign(glare, { blendMode: "add", y: -LEAVES.height * 0.42 })

  const halves = ([-1, 1] as const).map((way) => {
    const half = LEAVES.width / 2
    const mask = new Graphics()
      .rect(way < 0 ? -half - 8 : 0, -LEAVES.height - 8, half + 8, 500)
      .fill("#ffffff")
    const picture = createPart(leaves).view
    const gazes = eyes.flatMap((eye, i) => {
      if (gate.eyes[i].x * way < 0) return []
      const looks = LOOKS.map((look) => createPart(eye[look]).view)
      return [{ looks, isSecond: i % 2 === 1, y: gate.eyes[i].y }]
    })
    const edge = new Graphics()
      .rect(-2.5, -LEAVES.height, 5, LEAVES.height)
      .fill("#140a22")
    const all = new Container({
      children: [picture, ...gazes.flatMap(({ looks }) => looks), edge, mask],
    })
    all.mask = mask
    // It turns about its hinge.
    all.pivot.x = half * way
    all.x = half * way
    return { way, all, gazes }
  })

  const upright = new Container({
    children: [
      halo,
      ...(behind ? [createPart(behind).view] : []),
      inside,
      glare,
      ...peers,
      ...halves.map(({ all }) => all),
      createPart(frame).view,
    ],
    scale: size,
  })
  upright.x = (-FRAME.width / 2) * size

  const slide = createPart(slab).view
  const frameOfSlab = new Graphics()
    .rect(-6, -SLAB.height - 6, SLAB.width + 12, SLAB.height + 8)
    .fill("#ffffff")
  slide.mask = frameOfSlab
  const floor = lightOf(color)
  floor.blendMode = "add"
  floor.scale.set(LIGHT_REACH / 200, 0.3)
  floor.x = upright.x

  const left = createSigns(run, door, { color: gate.light[0], size })
  const view = new Container({
    children: [
      duskOf(door.rows),
      floor,
      slide,
      frameOfSlab,
      upright,
      left.view,
    ],
  })
  view.scale.x = door.side === "left" ? -1 : 1
  view.position.set(sillOf(door), door.box.bottom)

  const way = door.side === "left" ? 1 : -1
  const hints = createHints(
    sillOf(door) + way * HINT.aside,
    door.box.bottom - HINT.high,
    30,
  )
  hints.view.alpha = 0

  let awake = 0
  let time = 0
  let atDoor = 0
  return {
    view,
    words: hints.view,
    step(run: Run) {
      time += 1
      const { hero } = run
      const isNear =
        Math.abs(hero.x - sillOf(door)) < WAKES_WITHIN &&
        Math.abs(hero.y - door.box.bottom) < 5 * CELL
      awake = isNear || door.state !== "shut" ? awake + 1 : 0
      const part = openPart(door)
      const swung = door.isKnown ? smooth(part) : overshoot(smooth(part * 1.05))
      const isShuddering =
        door.state === "opening" && !door.isKnown && door.steps < SHUDDERS
      const shake = isShuddering ? Math.sin(door.steps * 2.4) * 2.4 : 0
      for (const { way, all, gazes } of halves) {
        const open = clamp01(swung)
        all.scale.x = mix(1, EDGE_ON, Math.sin((open * Math.PI) / 2))
        all.skew.y = -way * LEANS * swung
        all.x = (LEAVES.width / 2) * way + shake * way
        for (const { looks, isSecond } of gazes) {
          const isOpen = awake > (isSecond ? SECOND_EYE_AFTER : 4)
          // It blinks now and then, as it is only glass.
          const isBlinking = (time + (isSecond ? 3 : 0)) % 230 < 7
          const now: Seen =
            door.state === "opening"
              ? "wide"
              : isOpen && !isBlinking
                ? "sly"
                : "shut"
          looks.forEach((look, i) => {
            look.visible = LOOKS[i] === now
          })
        }
      }
      const breath = 0.5 + 0.5 * Math.sin(time / 34)
      inside.visible = part > 0
      const since = door.state === "shut" ? 0 : door.steps
      peers.forEach((eye, i) => {
        const isAwake = since > PEERS_AFTER + Math.floor(i / 2) * 5
        eye.visible = part > 0 && isAwake
        // They blink once, as the light is new to them too.
        const isBlinking = Math.abs(since - PEERS_AFTER - 16) < 3
        eye.scale.y = isBlinking ? 0.12 : 1
      })
      glare.alpha =
        part > 0 ? 0.05 + 0.5 * Math.sin(Math.min(1, part * 1.3) * Math.PI) : 0
      glare.scale.set(1 + part)
      halo.alpha = 0.3 + 0.14 * breath + 0.4 * part
      left.step(time, part)
      hints.draw([["take", "Open it"]], hands.device())
      // Who has met this lord knows how, and only wants to know if it stays there.
      const waits = door.isKnown ? HINT_WAITS_IF_KNOWN : HINT_WAITS
      atDoor = canOpenDoor(run) ? atDoor + 1 : 0
      const isTold = atDoor > waits && turns.ask("lordDoor", "hint", "Open it")
      hints.view.alpha += ((isTold ? 1 : 0) - hints.view.alpha) * 0.2
      floor.alpha = 0.12 + 0.06 * breath + 0.34 * part
      slide.y = -SLAB.height * 1.05 * smooth(part)
      slide.visible = part < 1
    },
  }
}

export const createLordDoorsView = (hands: Hands) => {
  const view = new Container()
  let shown: LordDoor | null = null
  let step: ((run: Run) => void) | null = null
  let preparedFor: number | null = null

  return {
    view,
    step(run: Run) {
      if (preparedFor !== run.began + run.part) {
        preparedFor = run.began + run.part
        for (const { lord } of run.lordDoors) {
          const gate = gates[lord]
          if (!gate) continue
          const { leaves, behind, frame, beyond, slab, eyes } = paintedOf(gate)
          preloadGlass([
            leaves,
            ...(behind ? [behind] : []),
            frame,
            beyond,
            slab,
            ...(signs[lord] ? [signs[lord]] : []),
            flame,
            ...stubs,
            ...eyes.flatMap((eye) => LOOKS.map((look) => eye[look])),
          ])
        }
      }
      const door = lordDoorIn(run) ?? null
      if (door !== shown) {
        shown = door
        step = null
        for (const child of view.removeChildren()) {
          child.destroy({ children: true })
        }
        const gate = door && gates[door.lord]
        if (door && gate) {
          const made = createDoor(run, door, gate, hands)
          view.addChild(made.view, made.words)
          ;({ step } = made)
        }
      }
      if (run.freeze === 0) step?.(run)
    },
  }
}
