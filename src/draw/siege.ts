import { clamp01 } from "./between"
import { heldTint } from "./clear"
import { Container, Graphics } from "pixi.js"
import type { Box } from "@/src/sim/body"
import type { Run } from "@/src/sim/state"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { fan } from "./glass/cuts"
import { ellipse } from "./glass/shapes"
import { disc } from "./foes/pieces"
import { box } from "./things/shapes"
import { hangSign } from "./signs"
import { STAGE_WIDTH } from "./stage"
import { boxAround } from "./sparks/place"
import { turns } from "./turns"
import { words } from "./words"

type SiegeView = Readonly<{
  /** The gates, and the signs of those that are about to come. */
  view: Container
  /** What is written over the room. */
  banner: Container
  step: (run: Run) => void
}>

const STEEL = ["#5d6fc4", "#6f84d8", "#4f5cae"]
const BRASS = ["#d99a3a", "#ffcf4a"]
/** How far a gate that is up hangs into its doorway, so that it is seen before. */
const TEETH = 30
const COMES_BY = 0.34
const RISES_BY = 0.07
/** The gate shakes for a moment when it has come down. */
const SHAKES_STEPS = 9
/** Once it was seen to come down it steps back, as it is no part of the fight. */
const SEEN_STEPS = 24
const STEPS_BACK = 40
const LOCK = 15
const LOCKS_APART = 40

const gateGlasses = new Map<string, Glass>()
/** Gates of the same size are the same one, as each picture is kept. */
const gateOf = (wide: number, long: number): Glass => {
  const key = `${wide} ${long}`
  const made = gateGlasses.get(key) ?? paintGate(wide, long)
  gateGlasses.set(key, made)
  return made
}

/** Bars that end in points, `long` along the way that they slide. */
const paintGate = (wide: number, long: number): Glass => {
  const bars = Math.max(2, Math.round(wide / 28))
  const each = wide / bars
  const rows = Math.max(1, Math.round(long / 62))
  return [
    ...Array.from({ length: bars }, (_, i) => {
      const x = i * each + 3
      return {
        points: [
          x,
          0,
          x + each - 6,
          0,
          x + each - 6,
          long - 16,
          x + each / 2 - 3,
          long,
          x,
          long - 16,
        ],
        colors: STEEL,
        isSharp: true,
        light: 0.85,
        outer: 5,
        inner: 3,
        cut: (_: number, y: number) => Math.floor(y / 34) + i,
      }
    }),
    ...Array.from({ length: rows }, (_, i) => ({
      points: box(-1, (long * (i + 0.5)) / rows - 9, wide + 2, 17),
      colors: BRASS,
      isSharp: true,
      light: 0.95,
      outer: 4.5,
      inner: 2.6,
      cut: (x: number) => Math.floor(x / 26),
    })),
  ]
}

/** One for each wave: dark while that is still to fall, and then full of light. */
const lock = (isBroken: boolean): Glass => [
  disc(0, 0, LOCK + 5, LOCK + 5, "#ffcf4a", { light: 1, outer: 5 }),
  disc(0, 0, LOCK - 2, LOCK - 2, isBroken ? "#fff6c8" : "#4a3f9c", {
    light: isBroken ? 1.9 : 0.8,
    outer: 4,
  }),
]
const darkLock = lock(false)
const brightLock = lock(true)

/** A ring of panes around somebody who is about to be there. */
const SIGN_REACH = 90
const sign: Glass = [
  {
    points: [
      ...ellipse(0, 0, SIGN_REACH, SIGN_REACH, 48),
      SIGN_REACH,
      0,
      ...ellipse(0, 0, SIGN_REACH - 17, -(SIGN_REACH - 17), 48),
      SIGN_REACH - 17,
      0,
    ],
    colors: ["#c9a2ff", "#efe0ff", "#a47cf0"],
    isSharp: true,
    light: 1.4,
    outer: 4.5,
    cut: fan(0, 0, 14),
  },
]

const BANNER_Y = 196
const BANNER_STEPS = 120
const FADE_STEPS = 18

type Gate = Readonly<{
  view: Container
  /** Slides, and is seen only in the doorway. */
  leaf: Container
  /** Without its locks, which tell how many waves are left. */
  bars: Container
  locks: readonly Readonly<{ dark: Container; bright: Container }>[]
  long: number
}>

const createGate = ({ left, right, top, bottom }: Box, count: number): Gate => {
  const [wide, high] = [right - left, bottom - top]
  const isTall = high > wide
  const [across, long] = isTall ? [wide, high] : [high, wide]
  const leaf = new Container()
  const bars = createPart(gateOf(across, long)).view
  leaf.addChild(bars)
  const locks = Array.from({ length: count }, (_, i) => {
    const dark = createPart(darkLock).view
    const bright = createPart(brightLock).view
    const y = long / 2 + (i - (count - 1) / 2) * LOCKS_APART
    for (const one of [dark, bright]) one.position.set(across / 2, y)
    leaf.addChild(dark, bright)
    return { dark, bright }
  })
  const mask = new Graphics().rect(0, 0, across, long).fill("#ffffff")
  const view = new Container({ children: [leaf, mask] })
  leaf.mask = mask
  view.position.set(left, top)
  if (!isTall) {
    // The gate of a hatch slides in from the side.
    view.rotation = -Math.PI / 2
    view.position.set(left, bottom)
  }
  return { view, leaf, bars, locks, long }
}

/** How many waves have fallen. */
const wavesFallen = ({ rooms, at }: Run) => {
  const { siege, foes } = rooms[at]
  if (!siege) return 0
  if (siege.state === "won") return siege.count
  const isFighting = foes.length + siege.coming.length > 0
  return siege.count - siege.waves.length - (isFighting ? 1 : 0)
}

/** The gates of a room with waves, and all that tells of those. */
export const createSiegeView = (): SiegeView => {
  preloadGlass([darkLock, brightLock, sign])
  const doorways = new Container()
  const signs = new Container()
  const line = words("", STAGE_WIDTH / 2, BANNER_Y, {
    size: 46,
    color: "#fff2c0",
    hasEdge: true,
  })
  line.alpha = 0
  let gates: Gate[] = []
  let shown: { run: Run; at: number } | null = null
  /** From 0, up, to 1, down. */
  let down = 0
  let toldIn: Run | null = null
  let sinceShut = 1000
  let sinceLine = 1000
  let time = 0

  const say = (what: string) => {
    line.text = what
    sinceLine = 0
  }
  /** Each has a pane for each wave, and one wave more may have followed the hero. */
  const hangGates = (run: Run) => {
    for (const { view } of gates) view.destroy({ children: true })
    const { siege } = run.rooms[run.at]
    gates = siege?.gates.map((gate) => createGate(gate, siege.count)) ?? []
    if (gates.length > 0) doorways.addChild(...gates.map(({ view }) => view))
  }
  const enter = (run: Run) => {
    shown = { run, at: run.at }
    hangGates(run)
    const { siege } = run.rooms[run.at]
    down = siege?.state === "shut" ? 1 : 0
    sinceLine = 1000
  }

  return {
    view: new Container({ children: [doorways, signs] }),
    banner: line,
    step(run) {
      if (shown?.run !== run || shown.at !== run.at) enter(run)
      time += 1
      sinceLine += 1
      sinceShut += 1
      const out = Math.min(
        1,
        Math.max(0, (BANNER_STEPS - sinceLine) / FADE_STEPS),
      )
      line.alpha = Math.min(1, sinceLine / 6) * out
      line.scale.set(1 + 0.35 * Math.max(0, 1 - sinceLine / 8))
      const isSaid =
        sinceLine < BANNER_STEPS && turns.ask("siege", "danger", line.text)
      hangSign("waves", isSaid ? boxAround(line, line) : null)
      const { siege } = run.rooms[run.at]
      signs.visible = !!siege?.coming.length
      if (!siege) return
      for (const { type } of run.events) {
        // They slam, and are on the map: words are needed once in a run.
        if (type === "gatesShut" && toldIn !== run) {
          toldIn = run
          say("The gates are shut!")
        }
        if (type === "followed") {
          hangGates(run)
          say("You were followed!")
        }
        if (type === "waveComes") {
          const isLast = siege.waves.length === 0
          const isSecond = siege.gates.length === 0
          // How many have fallen is seen in the panes over the gates.
          if (isSecond) say("Here come their friends!")
          else if (isLast) say("The last wave")
        }
      }
      const isDown = siege.state === "shut"
      const before = down
      down = isDown
        ? Math.min(1, down + (1.08 - down) * COMES_BY)
        : Math.max(0, down - RISES_BY)
      if (isDown && down === 1 && before < 1) sinceShut = 0
      const fallen = wavesFallen(run)
      const shake = Math.max(0, 1 - sinceShut / SHAKES_STEPS)
      const back = isDown ? clamp01((sinceShut - SEEN_STEPS) / STEPS_BACK) : 0
      for (const { leaf, bars, long, locks } of gates) {
        bars.tint = heldTint(back)
        // Once the room is won, nothing hangs into the way.
        const teeth = siege.state === "won" ? 0 : TEETH
        leaf.y = (down - 1) * (long - teeth) - (1 - down) * (TEETH - teeth)
        leaf.x = Math.sin(time * 2.4) * 5 * shake
        locks.forEach(({ dark, bright }, i) => {
          bright.visible = i < fallen
          dark.visible = !bright.visible
        })
      }
      siege.coming.forEach((foe, i) => {
        const ring = signs.children[i] ?? signs.addChild(createPart(sign).view)
        ring.visible = true
        const part = Math.min(1, siege.steps / 16)
        const size = (Math.max(foe.width, foe.height) * 0.72) / SIGN_REACH
        ring.position.set(foe.x, foe.y - foe.height / 2)
        ring.rotation = time * 0.05
        ring.scale.set(size * (1.8 - 0.8 * part))
        ring.alpha = part
      })
      for (const ring of signs.children.slice(siege.coming.length)) {
        ring.visible = false
      }
    },
  }
}
