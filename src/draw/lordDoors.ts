import { Container, FillGradient, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import {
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
const LIGHT_REACH = 760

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
      light: 1.25,
      outer: 4,
      inner: 2,
      cut: fan(0, -120, 20, [90, 190, 290]),
    },
    {
      points: gate.shade,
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

const createDoor = (door: LordDoor, gate: Gate) => {
  const { leaves, behind, frame, beyond, slab, eyes } = paintedOf(gate)
  const rows = door.isSmall
    ? Math.min(door.rows, MOST_ROWS_OF_LODGER)
    : door.rows
  const size = (rows * CELL) / DOOR_HEIGHT
  const [color] = gate.light

  const halo = createHalo(frame, 60)
  Object.assign(halo, { blendMode: "add", tint: color })
  const inside = createPart(beyond).view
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

  const view = new Container({
    children: [floor, slide, frameOfSlab, upright],
  })
  view.scale.x = door.side === "left" ? -1 : 1
  view.position.set(sillOf(door), door.box.bottom)

  let awake = 0
  let time = 0
  return {
    view,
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
      glare.alpha =
        part > 0 ? 0.15 + 0.6 * Math.sin(Math.min(1, part) * Math.PI) : 0
      glare.scale.set(1 + 1.4 * part)
      halo.alpha = 0.3 + 0.14 * breath + 0.4 * part
      floor.alpha = 0.16 + 0.07 * breath + 0.34 * part
      slide.y = -SLAB.height * 1.05 * smooth(part)
      slide.visible = part < 1
    },
  }
}

export const createLordDoorsView = () => {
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
          const made = createDoor(door, gate)
          view.addChild(made.view)
          ;({ step } = made)
        }
      }
      if (run.freeze === 0) step?.(run)
    },
  }
}
