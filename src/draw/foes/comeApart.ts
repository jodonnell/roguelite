import type { Container, PointData } from "pixi.js"
import type { FoeName } from "@/src/sim/foes"
import { type Grid, isStoneAt } from "@/src/sim/grid"

/*
 * How the parts of a foe leave each other when it falls. Each kind does it as what it
 * is made of would: pages sail, wax sinks into a puddle, brass clatters, and a ghost
 * goes up.
 */

/** Lengths are in pixels, and times in steps. */
type Manner = Readonly<{
  /** How fast it flies away from the middle, for each pixel that it is off it. */
  out: number
  up: number
  /** How fast the blow carries it. */
  carried: number
  spin: number
  /** Below 0 it goes up. */
  gravity: number
  /** What is left of its speed after each step. */
  drag: number
  /** What is left of it when it meets the floor. */
  bounce: number
  /** It swings from side to side by this much, as a leaf does. */
  sways?: number
  /** It spreads on the floor, and is flat in the end. */
  melts?: boolean
  lasts: number
}>

const manners = {
  clatters: {
    out: 0.05,
    up: 7,
    carried: 6,
    spin: 0.13,
    gravity: 0.95,
    drag: 0.985,
    bounce: 0.36,
    lasts: 60,
  },
  /** Heavier still: it hardly leaves its place, and stays where it lands. */
  topples: {
    out: 0.02,
    up: 2.5,
    carried: 3.4,
    spin: 0.05,
    gravity: 1.15,
    drag: 0.98,
    bounce: 0.22,
    lasts: 70,
  },
  sails: {
    out: 0.12,
    up: 8,
    carried: 5,
    spin: 0.05,
    gravity: 0.17,
    drag: 0.94,
    bounce: 0,
    sways: 2.6,
    lasts: 80,
  },
  sinks: {
    out: 0.015,
    up: 0.6,
    carried: 1.2,
    spin: 0.012,
    gravity: 0.42,
    drag: 0.93,
    bounce: 0,
    melts: true,
    lasts: 66,
  },
  rises: {
    out: 0.05,
    up: 1.5,
    carried: 3,
    spin: 0.02,
    gravity: -0.1,
    drag: 0.95,
    bounce: 0,
    sways: 1.5,
    lasts: 60,
  },
  /** As if it had been full of air. */
  bursts: {
    out: 0.32,
    up: 5,
    carried: 3,
    spin: 0.24,
    gravity: 0.36,
    drag: 0.92,
    bounce: 0.3,
    lasts: 50,
  },
  springs: {
    out: 0.08,
    up: 15,
    carried: 5,
    spin: 0.3,
    gravity: 0.78,
    drag: 0.99,
    bounce: 0.74,
    lasts: 70,
  },
} satisfies Record<string, Manner>
type MannerName = keyof typeof manners

type Parting = Readonly<{
  /** What most of its parts do. */
  most: MannerName
  /** The parts that do something else. */
  but?: Partial<Record<MannerName, readonly string[]>>
  /** Each part comes off so many steps after the one over it, or before it. */
  apart?: number
  /** Its feet go first, and its head last. */
  isFromBelow?: boolean
}>

const PLAIN: Parting = { most: "clatters" }

export const partings: Readonly<Record<FoeName, Parting>> = {
  battledore: {
    most: "springs",
    but: { sails: ["farWing", "nearWing", "tassel"], clatters: ["racket"] },
  },
  biter: {
    most: "sails",
    but: { clatters: ["spine", "upper", "lower"], sinks: ["drips"] },
  },
  buttress: { most: "topples", but: { clatters: ["horn"] }, apart: 2 },
  candleback: {
    most: "sinks",
    but: { clatters: ["shell"], topples: ["head"] },
    apart: 3,
  },
  cousin: {
    most: "rises",
    but: { topples: ["sack"], clatters: ["monocle"], sails: ["moustache"] },
    apart: 1,
  },
  crumbailiff: {
    most: "bursts",
    but: { springs: ["hat"], clatters: ["pin"] },
  },
  dandelord: {
    most: "bursts",
    but: {
      sails: ["nearLeaf", "farLeaf", "nearRoot", "farRoot", "ruff", "bow"],
      springs: ["skull"],
    },
  },
  dingle: {
    most: "springs",
    but: { sails: ["cap", "leftTail", "rightTail"], clatters: ["bell"] },
  },
  eavesdropper: {
    most: "springs",
    but: { sails: ["bonnet", "nearEar", "farEar"], clatters: ["trumpet"] },
  },
  eiderdowager: {
    most: "sails",
    but: { springs: ["pearls", "cap"], clatters: ["lorgnette", "crown"] },
    apart: 1,
  },
  fortywink: {
    most: "bursts",
    but: { sails: ["cap", "tip"], rises: ["bubble"] },
  },
  gavelkind: {
    most: "topples",
    but: { sails: ["robe", "lace", "curls", "wig"], springs: ["head"] },
    apart: 3,
    isFromBelow: true,
  },
  glimmer: { most: "rises" },
  // It stays whole: see `moonrise.ts`.
  hundredwight: PLAIN,
  huffkin: { most: "clatters", but: { springs: ["lid"] }, apart: 1 },
  // The hand is out of it: it was only ever a glove.
  hushpuppet: {
    most: "sails",
    but: { springs: ["button", "fingertip"], sinks: ["cuff"] },
    apart: 3,
  },
  leaflet: {
    most: "sails",
    but: { rises: ["leftFlame", "middleFlame", "rightFlame"] },
  },
  lonesole: {
    most: "springs",
    but: { sails: ["bow", "tongue"], topples: ["boot"] },
  },
  // Its back gives way bone by bone, and its hat comes down last.
  lumbago: {
    most: "topples",
    but: {
      sails: ["shade", "fringe", "shawl"],
      springs: ["bulb", "cord"],
      clatters: ["cane"],
    },
    apart: 3,
    isFromBelow: true,
  },
  moonbob: {
    most: "clatters",
    but: { rises: ["starA", "starB", "starC"], topples: ["weight"] },
    apart: 2,
  },
  omnibus: {
    most: "topples",
    but: { sails: ["bookmark", "teeth", "lowTeeth", "topTeeth", "tongue"] },
    apart: 3,
  },
  overdue: {
    most: "rises",
    but: { sails: ["bill"], clatters: ["glasses"], topples: ["sack"] },
    apart: 2,
    isFromBelow: true,
  },
  pewter: { most: "clatters", but: { springs: ["cushion"] } },
  puddlewick: {
    most: "sinks",
    but: { rises: ["flame"] },
    apart: 3,
    isFromBelow: true,
  },
  slipsmith: {
    most: "clatters",
    but: { sinks: ["drop"], sails: ["apron", "rag"] },
  },
  // He stays whole too, and somebody writes about him: see `lastPage.ts`.
  stenotaph: PLAIN,
  sloshpot: {
    most: "sinks",
    but: { clatters: ["glass", "pot", "rim", "lid"], sails: ["quill"] },
  },
  tapewyrm: { most: "springs", but: { clatters: ["pins"] }, apart: 4 },
  tollcrab: { most: "clatters", but: { topples: ["bell", "dome"] }, apart: 1 },
  treble: { most: "springs", but: { sails: ["skirt"] }, apart: 1 },
}

const mannerOf = ({ most, but = {} }: Parting, name: string): Manner => {
  for (const [manner, names] of Object.entries(but)) {
    if (names.includes(name)) return manners[manner as MannerName]
  }
  return manners[most]
}

/** A part as it was when the foe fell. Its place is from the middle of the feet. */
type Loose = Readonly<{ name: string; view: Container }>

type Wreck = {
  readonly view: Container
  readonly manner: Manner
  /** Its corners, from its 0, 0. */
  readonly corners: readonly PointData[]
  /** How it has to be turned to lie flat, and any half turn more. */
  readonly flat: number
  readonly scaleX: number
  readonly scaleY: number
  readonly phase: number
  vx: number
  vy: number
  spin: number
  /** So long it stays where it was. */
  waits: number
  age: number
  life: number
  /** Since when it lies on the floor, for what melts. */
  lain: number
}

type Remains = Readonly<{
  /** One step of falling apart. Tells whether there is anything left. */
  step: (grid: Grid) => boolean
}>

const SHRINKING_STEPS = 14
/** Soon after it came off it is darker, so that it isn't taken for a foe. */
const DIMMING_STEPS = 24
const DIMMED = 0.62
const MELTING_STEPS = 34
/** For what is far down it doesn't wait forever. */
const LONGEST_WAIT = 22
/** How fast what lies turns until it is flat. */
const SETTLING = 0.24
/** What is slower than this lies still. */
const STILL = 1.6

const chance = (from: number, to: number) => from + Math.random() * (to - from)
const around = (value: number) => value * chance(0.6, 1.4)

/** The nearest turn from here at which it lies flat. */
const toFlat = (rotation: number, flat: number) => {
  const off = (rotation - flat) % Math.PI
  if (off > Math.PI / 2) return Math.PI - off
  if (off < -Math.PI / 2) return -Math.PI - off
  return -off
}

/**
 * Lets the parts go, which hang in `view` with its 0, 0 at the feet. They lie one
 * over the other in the order in which they are given.
 */
export const comeApart = (
  view: Container,
  parts: readonly Loose[],
  {
    kind,
    direction,
    scatters = 1,
    height,
  }: Readonly<{
    kind?: FoeName
    direction: number
    /** They lie about for so many times as long. */
    scatters?: number
    height: number
  }>,
): Remains => {
  const parting = kind ? partings[kind] : PLAIN
  const { apart = 0, isFromBelow = false } = parting
  const order = parts
    .map(({ view: { y } }, i) => ({ i, y }))
    .toSorted((a, b) => (isFromBelow ? b.y - a.y : a.y - b.y))
    .map(({ i }) => i)
  const wrecks = parts.map(({ name, view: part }, i): Wreck => {
    const manner = mannerOf(parting, name)
    const { x, y, width, height: high } = part.getLocalBounds()
    const { a, b } = part.localTransform
    const { x: scaleX, y: scaleY } = part.scale
    const isWide = width * Math.abs(scaleX) >= high * Math.abs(scaleY)
    // As it may be mirrored, its own turn isn't all that turns it.
    const turned = Math.atan2(b, a) - part.rotation
    const waits = Math.min(LONGEST_WAIT, order.indexOf(i) * apart)
    const above = part.y + height / 2
    return {
      view: part,
      manner,
      corners: [x, x + width].flatMap((cornerX) =>
        [y, y + high].map((cornerY) => ({ x: cornerX, y: cornerY })),
      ),
      flat: (isWide ? 0 : Math.PI / 2) - turned,
      scaleX,
      scaleY,
      phase: chance(0, 6),
      vx: part.x * manner.out + direction * around(manner.carried),
      vy: above * manner.out - around(manner.up),
      spin: chance(-1, 1) * manner.spin + direction * manner.spin * 0.4,
      waits,
      age: 0,
      life: Math.round(manner.lasts * chance(0.8, 1.15) * scatters),
      lain: 0,
    }
  })
  for (const { view: part } of wrecks) view.addChild(part)

  /** How far under its 0, 0 it reaches, as it is turned now. */
  const lowOf = ({ view: part, corners }: Wreck) => {
    part.updateLocalTransform()
    const { b, d } = part.localTransform
    return Math.max(...corners.map(({ x, y }) => b * x + d * y))
  }

  const move = (wreck: Wreck, grid: Grid) => {
    const { view: part, manner } = wreck
    const { position } = part
    const { sways = 0, melts, drag, bounce, gravity } = manner
    wreck.vx *= drag
    wreck.vy = wreck.vy * drag + gravity
    let turn = wreck.spin
    let aside = 0
    if (sways) {
      // It leans the way it slides, as a page does.
      const swing = Math.sin(wreck.phase + wreck.age * 0.13)
      aside = swing * sways * Math.min(1, wreck.age / 14)
      turn += swing * 0.012 * sways
    }
    const isDown =
      wreck.vy > 0 &&
      isStoneAt(
        grid,
        view.x + position.x,
        view.y + position.y + lowOf(wreck) + wreck.vy,
      )
    if (isDown) {
      wreck.vy *= -bounce
      wreck.vx *= 0.62
      wreck.spin *= -0.5
      const isStill = Math.abs(wreck.vy) < STILL
      if (isStill) {
        wreck.vy = 0
        aside = 0
        wreck.lain += 1
        turn = toFlat(part.rotation, wreck.flat) * SETTLING
      } else turn = wreck.spin
      if (melts) wreck.vx = 0
    }
    position.set(position.x + wreck.vx + aside, position.y + wreck.vy)
    part.rotation += turn
  }

  const show = (wreck: Wreck) => {
    const { view: part, manner, age, life, scaleX, scaleY } = wreck
    const lain = manner.melts ? wreck.lain : 0
    const left = Math.max(0, Math.min(1, (life - age) / SHRINKING_STEPS))
    const melted = Math.min(1, lain / MELTING_STEPS)
    const isMelting = lain > 0 && left > 0
    const wide = isMelting ? 1 + melted * 0.45 : 1
    const tall = isMelting ? 1 - melted * 0.72 : 1
    part.scale.set(scaleX * left * wide, scaleY * left * tall)
    part.visible = left > 0
    if (manner.gravity < 0) {
      // Nobody takes that for a foe: it is thin air soon.
      part.alpha = left ** 0.5
      return
    }
    const dim = 1 - (1 - DIMMED) * Math.min(1, age / DIMMING_STEPS)
    part.tint = Math.round(255 * dim) * 0x10101
  }

  return {
    step(grid) {
      for (const wreck of wrecks) {
        if (wreck.waits > 0) {
          wreck.waits -= 1
          // It has been hit, and only doesn't know it yet.
          wreck.view.x += wreck.waits % 2 ? 1.5 : -1.5
          continue
        }
        wreck.age += 1
        if (wreck.age > wreck.life) continue
        move(wreck, grid)
        show(wreck)
      }
      return wrecks.some(({ age, life }) => age <= life)
    },
  }
}
