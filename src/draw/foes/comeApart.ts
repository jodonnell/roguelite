import { Container, Graphics, GraphicsContext, type PointData } from "pixi.js"
import type { FoeName } from "@/src/sim/foes"
import { type Grid, isStoneAt } from "@/src/sim/grid"
import { kindOf } from "@/src/sim/stepFoes"
import { clamp } from "@/src/sim/between"
import { chance } from "../between"
import { ofLords } from "../lords"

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
  /** On the floor it gets so much wider, and so much flatter. */
  melts?: Readonly<{ wide: number; tall: number }>
  /** It doesn't fall over, however tall it is. */
  stays?: boolean
  /** It is round, and rolls on until it falls over. */
  rolls?: boolean
  /** It lies on its round side, and rocks for a while. */
  rocks?: boolean
  /** It turns over and over in the air, as a page does. */
  flips?: boolean
  /** It is nothing until it is on the floor, and spreads there. */
  pools?: boolean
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
    gravity: 0.2,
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
    melts: { wide: 0.45, tall: 0.72 },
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
  /** Wax: it hardly moves away, and is much wider than high in the end. */
  runs: {
    out: 0.01,
    up: 0,
    carried: 1.8,
    spin: 0.004,
    gravity: 0.5,
    drag: 0.92,
    bounce: 0,
    melts: { wide: 0.5, tall: 0.86 },
    stays: true,
    lasts: 74,
  },
  drips: {
    out: 0.06,
    up: 7,
    carried: 6,
    spin: 0.03,
    gravity: 0.7,
    drag: 0.98,
    bounce: 0,
    melts: { wide: 0.9, tall: 0.65 },
    stays: true,
    lasts: 84,
  },
  pools: {
    out: 0,
    up: 0,
    carried: 0,
    spin: 0,
    gravity: 1.6,
    drag: 1,
    bounce: 0,
    pools: true,
    lasts: 112,
  },
  rolls: {
    out: 0.05,
    up: 7,
    carried: 7.5,
    spin: 0.1,
    gravity: 0.9,
    drag: 0.99,
    bounce: 0.5,
    rolls: true,
    lasts: 112,
  },
  /** Halves of something round. */
  rocks: {
    out: 0.14,
    up: 3.5,
    carried: 2.6,
    spin: 0.05,
    gravity: 0.95,
    drag: 0.98,
    bounce: 0.24,
    rocks: true,
    lasts: 104,
  },
  flutters: {
    out: 0.13,
    up: 7.5,
    carried: 7,
    spin: 0.04,
    gravity: 0.23,
    drag: 0.945,
    bounce: 0,
    sways: 2.8,
    flips: true,
    lasts: 116,
  },
  /** Nothing is in it any more that would hold it up. */
  crumples: {
    out: 0.02,
    up: 3.5,
    carried: 4.5,
    spin: 0.02,
    gravity: 0.6,
    drag: 0.95,
    bounce: 0,
    melts: { wide: 0.22, tall: 0.55 },
    lasts: 84,
  },
} satisfies Record<string, Manner>
export type MannerName = keyof typeof manners

export type Parting = Readonly<{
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

/** Lords bring their own: see `lords/`. */
export const partings: Readonly<Record<FoeName, Parting>> = {
  ...ofLords("parting"),
  alphabite: {
    most: "springs",
    but: { sinks: ["lower"], clatters: ["upper"] },
  },
  battledore: {
    most: "springs",
    but: {
      sails: ["farWing", "nearWing", "tail"],
      clatters: ["grip", "shaft"],
    },
  },
  biter: {
    most: "sails",
    but: { clatters: ["spine", "upper", "lower"], sinks: ["drips"] },
  },
  // His head goes one way, his wreath another, and his plinth stays a plinth.
  blunderbust: {
    most: "topples",
    but: {
      clatters: ["plinth", "curls"],
      sails: ["wreath"],
      springs: ["eyes", "nearCheek", "farCheek"],
    },
    apart: 2,
  },
  buttress: {
    most: "topples",
    but: { clatters: ["horn", "farHorn"], sails: ["moss"] },
    apart: 2,
  },
  // Its horn and its legs hop away, and the cake stays where it is.
  candleback: {
    most: "sinks",
    but: {
      clatters: ["shell", "farShell"],
      topples: ["head"],
      springs: ["horn", "leg0", "leg1", "leg2", "leg3", "leg5"],
      sails: ["wing", "farWing"],
    },
    apart: 1,
  },
  // Its legs go their own ways at last.
  circumspect: {
    most: "clatters",
    but: { topples: ["farLeg", "nearLeg"], springs: ["head", "bow"] },
    apart: 4,
  },
  cousin: {
    most: "rises",
    but: { topples: ["sack"], clatters: ["monocle"], sails: ["moustache"] },
    apart: 1,
  },
  crumbailiff: {
    most: "bursts",
    but: { springs: ["hat", "lid"], clatters: ["pin"] },
  },
  dandelord: {
    most: "bursts",
    but: {
      sails: ["nearHand", "farHand", "nearTail", "farTail", "ruff", "bow"],
      springs: ["skull"],
    },
  },
  dingle: {
    most: "springs",
    but: { sails: ["leftWing", "rightWing"], clatters: ["bell"] },
  },
  dustpanic: {
    most: "clatters",
    but: {
      springs: ["nearBrush", "farBrush", "bunny"],
      sails: ["puff"],
      topples: ["upper", "gullet"],
    },
  },
  eavesdropper: {
    most: "springs",
    but: {
      sails: ["bonnet", "nearEar", "farEar"],
      clatters: ["horn", "tube", "bell"],
    },
  },
  fortywink: {
    most: "bursts",
    but: { sails: ["cap", "tailTop", "tailEnd"], rises: ["bubble"] },
  },
  gavelkind: {
    most: "topples",
    but: { springs: ["head", "capBack", "capFront"], sails: ["strap"] },
    apart: 3,
  },
  glimmer: { most: "rises" },
  tureen: {
    most: "clatters",
    but: { sails: ["nearWing", "farWing"], springs: ["lid"] },
    apart: 2,
  },
  hatboa: {
    most: "sails",
    but: {
      springs: ["lid"],
      topples: ["base", "middle", "box"],
      sinks: ["inside"],
    },
  },
  highstrung: {
    most: "sails",
    but: {
      clatters: ["spine"],
      springs: ["bow0", "bow1", "bow2"],
      sinks: ["stub", "mouth"],
    },
    apart: 1,
  },
  inglecrook: {
    most: "topples",
    but: { clatters: ["door", "cap"], springs: ["elbow"] },
    apart: 2,
  },
  // The hand is out of it: it was only ever a glove.
  hushpuppet: {
    most: "sails",
    but: { springs: ["button", "fingertip"], sinks: ["hem", "sleeve"] },
    apart: 3,
  },
  leaflet: {
    most: "sails",
    but: { rises: ["sideFlames", "middleFlame"] },
  },
  lonesole: {
    most: "springs",
    but: {
      sails: ["tongue", "loopBack", "loopFront"],
      crumples: ["foot", "shaft"],
    },
  },
  lumbago: {
    most: "topples",
    but: {
      sails: ["shade", "fringe", "shawl"],
      springs: ["bulb", "eyes", "cord"],
      clatters: ["cane"],
    },
    apart: 3,
    isFromBelow: true,
  },
  moonbob: {
    most: "topples",
    but: { sails: ["cap", "tail"], clatters: ["bobble"] },
    apart: 2,
  },
  mortarboard: {
    most: "clatters",
    but: {
      sails: ["cap", "tassel"],
      topples: ["bowl", "body"],
      springs: ["glasses", "eyes"],
    },
    apart: 1,
  },
  omnibus: {
    most: "topples",
    but: {
      sails: ["bookmark", "page0", "page1", "page2", "page3", "page4"],
      springs: ["tongue"],
      clatters: ["lowTeeth", "topTeeth"],
    },
    apart: 3,
  },
  overdue: {
    most: "rises",
    but: { sails: ["bill"], clatters: ["glasses"], topples: ["sack"] },
    apart: 2,
    isFromBelow: true,
  },
  pewter: {
    most: "clatters",
    but: { springs: ["cushion", "cushionBack", "cushionFront"] },
  },
  puddlewick: {
    most: "sinks",
    // Its head goes splat, its sleeves too, and its feet make off.
    but: {
      rises: ["flame", "smoke"],
      drips: ["head", "crust", "nearSleeve", "farSleeve"],
      springs: ["nearFoot", "farFoot", "nose"],
    },
    apart: 1,
  },
  // Rubber bounces, and what it had on its feet doesn't.
  rubric: {
    most: "springs",
    but: { clatters: ["back", "backFar", "front", "frontFar"] },
  },
  // Its eye goes back to where it came from.
  skylurk: {
    most: "clatters",
    but: { rises: ["eye"], topples: ["frame"] },
    apart: 2,
  },
  // It shuts up like a telescope, and then doesn't.
  rodomontade: {
    most: "springs",
    but: { topples: ["gown"], clatters: ["head", "nearArm", "farArm"] },
    apart: 3,
  },
  // Its pipe goes off joint after joint, from the tip down, and its collar rolls away.
  slipsmith: {
    most: "clatters",
    but: {
      springs: ["tip", "nose3", "nose2", "nose", "eyes"],
      rolls: ["collar"],
      sinks: ["drop"],
      sails: ["apron", "rag"],
    },
    apart: 2,
  },
  sloshpot: {
    most: "sinks",
    but: { clatters: ["glass", "pot", "rim", "nearWing", "farWing"] },
  },
  // All air, to the last.
  sockdolager: { most: "sails", but: { clatters: ["hoop"], bursts: ["cuff"] } },
  tapewyrm: {
    most: "springs",
    but: { clatters: ["pin1", "pin2", "pin3", "pin4", "pin5"] },
    apart: 4,
  },
  // It ends as most eggs do: fried.
  yolkel: {
    most: "clatters",
    but: {
      sinks: ["yolk", "eyes", "mouth"],
      springs: ["farLeg", "nearLeg", "farWing", "nearWing"],
    },
  },
  vespergilt: {
    most: "sails",
    but: {
      springs: ["nearCord", "farCord"],
      topples: ["head", "skull"],
    },
    apart: 3,
    isFromBelow: true,
  },
}

const mannerOf = ({ most, but = {} }: Parting, name: string): Manner => {
  for (const [manner, names] of Object.entries(but)) {
    if (names.includes(name)) return manners[manner as MannerName]
  }
  return manners[most]
}

/** A part as it was when the foe fell. Its place is from the middle of the feet. */
export type Loose = Readonly<{
  name: string
  view: Container
  /** What it does, if not what `partings` says. */
  manner?: MannerName
  /** Its color, if it isn't painted in one. */
  tint?: number
  /** For so many steps it stays where it is. */
  stands?: number
  /** Nobody would take it for a foe, so it stays brighter. */
  isBright?: boolean
}>

type Wreck = {
  readonly view: Container
  readonly manner: Manner
  /** Its corners, from its 0, 0. */
  readonly corners: readonly PointData[]
  /** How it has to be turned to lie flat, and any half turn more. */
  readonly flat: number
  /** It lies on its long side, or else on its end. */
  readonly isWide: boolean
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
  readonly tint: number
  /** How bright it is in the end. */
  readonly dimmed: number
  /** For how many steps it has been on the floor. */
  lain: number
}

type Remains = Readonly<{
  /** One step of falling apart. Tells whether there is anything left. */
  step: (grid: Grid) => boolean
}>

const SHRINKING_STEPS = 14
/** What has turned into the floor is lifted by so much at a time, and so far in a step. */
const LIFTED_BY = 3
const MOST_LIFTED = 24
/**
 * Most of a common foe is gone in half a second, and all of it after so many steps: others
 * are to be seen, and the next one is to be hit. Its parts go one after the other.
 */
const GONE_STEPS = 42
const LONGEST_WAIT_IN_A_FIGHT = 8
/** How far a foe of this weight flies: lighter ones further, and a heavy one hardly. */
const MIDDLING_WEIGHT = 1.7
const LEAST_THROWN = 0.45
const MOST_THROWN = 1.7
/** Soon after it came off it is darker, so that it isn't taken for a foe. */
const DIMMING_STEPS = 24
const DIMMED = 0.62
const BRIGHT = 0.86
const MELTING_STEPS = 34
/** In a fight it has to be quick. */
const MELTING_STEPS_IN_A_FIGHT = 12
/** For what is far down it doesn't wait forever. */
const LONGEST_WAIT = 22
/** How fast what lies turns until it is flat. */
const SETTLING = 0.24
/** What is slower than this lies still. */
const STILL = 1.6
/** What rolls keeps so much of its speed. */
const ROLLING = 0.978
/** Slower than this it falls over. */
const TIPPING = 0.7
const ROCKS_STEPS = 34
const ROCKS_BY = 0.34
const POOLING_STEPS = 26
const POOLING_STEPS_IN_A_FIGHT = 12
/** The hero's blow is worth this much to the pieces, at least and more. */
const SOFT = 0.72
const HARD = 1.15

/** When most of it lies there, a light goes over it once, the way of the blow. */
const LIGHT_FROM = 36
const LIGHT_SPEED = 7
const LIGHT_REACH = 74
const LIGHT_COMES_FROM = 150
const MOST_GLINTS = 6
/** No two stars are closer than this. */
const GLINTS_APART = 34
const GLINT_STEPS = 15
const GLINT = new GraphicsContext()
  .poly([
    0, -22, 2.6, -2.6, 22, 0, 2.6, 2.6, 0, 22, -2.6, 2.6, -22, 0, -2.6, -2.6,
  ])
  .fill("#fffbe8")

const shaded = (tint: number, dim: number) =>
  [16, 8, 0].reduce(
    (sum, by) => sum | (Math.round(((tint >> by) & 255) * dim) << by),
    0,
  )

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
    force = 0.25,
  }: Readonly<{
    kind?: FoeName
    direction: number
    /** They lie about for so many times as long. */
    scatters?: number
    height: number
    /** How hard the last blow was, from 0 to 1. */
    force?: number
  }>,
): Remains => {
  const parting = kind ? partings[kind] : PLAIN
  const { apart = 0, isFromBelow = false } = parting
  const order = parts
    .map(({ view: { y } }, i) => ({ i, y }))
    .toSorted((a, b) => (isFromBelow ? b.y - a.y : a.y - b.y))
    .map(({ i }) => i)
  const thrown = SOFT + force * HARD
  const nature = kind && kindOf(kind)
  const isCommon = !!nature && !nature.isBoss
  const flies = isCommon
    ? clamp(
        Math.sqrt(MIDDLING_WEIGHT / nature.weight),
        LEAST_THROWN,
        MOST_THROWN,
      )
    : 1
  const melting = isCommon ? MELTING_STEPS_IN_A_FIGHT : MELTING_STEPS
  const pooling = isCommon ? POOLING_STEPS_IN_A_FIGHT : POOLING_STEPS
  const longestWait = isCommon ? LONGEST_WAIT_IN_A_FIGHT : LONGEST_WAIT
  const wrecks = parts.map((loose, i): Wreck => {
    const { name, view: part, tint = 0xffffff, stands = 0 } = loose
    const manner = loose.manner
      ? (manners[loose.manner] as Manner)
      : mannerOf(parting, name)
    const { x, y, width, height: high } = part.getLocalBounds()
    const { a, b } = part.localTransform
    const { x: scaleX, y: scaleY } = part.scale
    const isWide =
      manner.stays || width * Math.abs(scaleX) >= high * Math.abs(scaleY)
    // As it may be mirrored, its own turn isn't all that turns it.
    const turned = Math.atan2(b, a) - part.rotation
    const waits =
      stands +
      (loose.manner ? 0 : Math.min(longestWait, order.indexOf(i) * apart))
    const above = part.y + height / 2
    return {
      view: part,
      manner,
      corners: [x, x + width].flatMap((cornerX) =>
        [y, y + high].map((cornerY) => ({ x: cornerX, y: cornerY })),
      ),
      flat: (isWide ? 0 : Math.PI / 2) - turned,
      isWide,
      scaleX,
      scaleY,
      phase: chance(0, 6),
      vx:
        part.x * manner.out * thrown +
        direction * around(manner.carried) * thrown * flies,
      vy:
        above * manner.out -
        around(manner.up) * (0.85 + force * 0.45) * flies ** 0.5,
      spin: chance(-1, 1) * manner.spin + direction * manner.spin * 0.4,
      waits,
      age: 0,
      life: isCommon
        ? Math.round(
            Math.min(GONE_STEPS, manner.lasts) * chance(0.72, 1) - waits,
          )
        : Math.round(manner.lasts * chance(0.8, 1.15) * scatters),
      tint,
      dimmed: loose.isBright ? BRIGHT : DIMMED,
      lain: 0,
    }
  })
  for (const { view: part, manner } of wrecks) {
    view.addChild(part)
    if (manner.pools) part.visible = false
  }

  /** How far under its 0, 0 it reaches, as it is turned now. */
  const lowOf = ({ view: part, corners }: Wreck) => {
    part.updateLocalTransform()
    const { b, d } = part.localTransform
    return Math.max(...corners.map(({ x, y }) => b * x + d * y))
  }

  const move = (wreck: Wreck, grid: Grid) => {
    const { view: part, manner } = wreck
    const { position } = part
    const { sways = 0, melts, rolls, rocks, drag, bounce, gravity } = manner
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
    // A wall throws it back.
    const low = lowOf(wreck)
    const ahead = view.x + position.x + wreck.vx + Math.sign(wreck.vx) * 8
    if (
      gravity > 0 &&
      isStoneAt(grid, ahead, view.y + position.y + Math.min(low, 0) - 14)
    ) {
      wreck.vx *= -0.45
      aside = 0
    }
    if (isDown) {
      wreck.vy *= -bounce
      wreck.vx *= rolls ? ROLLING : 0.62
      wreck.spin *= -0.5
      const isStill = Math.abs(wreck.vy) < STILL
      if (isStill) {
        wreck.vy = 0
        aside = 0
        wreck.lain += 1
        turn = toFlat(part.rotation, wreck.flat) * SETTLING
        if (rolls && Math.abs(wreck.vx) > TIPPING) turn = wreck.vx / low
        else if (rolls) wreck.vx = 0
        if (rocks) {
          const left = Math.max(0, 1 - wreck.lain / ROCKS_STEPS)
          turn += Math.cos(wreck.lain * 0.42) * ROCKS_BY * 0.42 * left ** 1.5
        }
      } else turn = wreck.spin
      if (melts) wreck.vx *= 0.5
    }
    position.set(position.x + wreck.vx + aside, position.y + wreck.vy)
    part.rotation += turn
    // As it turns over on the floor, its corners are not to go through it.
    if (!isCommon || !isDown) return
    const deep = lowOf(wreck) - LIFTED_BY
    for (let up = 0; up < MOST_LIFTED; up += LIFTED_BY) {
      if (!isStoneAt(grid, view.x + position.x, view.y + position.y + deep))
        break
      position.y -= LIFTED_BY
    }
  }

  const show = (wreck: Wreck) => {
    const {
      view: part,
      manner,
      age,
      life,
      scaleX,
      scaleY,
      tint,
      dimmed,
      isWide,
    } = wreck
    const { melts, flips, pools } = manner
    const left = Math.max(0, Math.min(1, (life - age) / SHRINKING_STEPS))
    // What is over is left there without a size: to hide each by itself has all of the
    // picture built anew.
    part.visible = true
    if (pools) {
      const spread = 1 - (1 - Math.min(1, wreck.lain / pooling)) ** 3
      part.scale.set(scaleX * spread * left ** 0.5, scaleY * spread * left)
    } else {
      const melted = left > 0 ? Math.min(1, wreck.lain / melting) : 0
      const wide = melts ? 1 + melted * melts.wide : 1
      const tall = melts ? 1 - melted * melts.tall : 1
      // It is thin, and seen from its edge now and then.
      const isTurning = flips && wreck.lain === 0
      const flip = isTurning ? Math.cos(wreck.phase + age * 0.17) : 1
      const across = Math.sign(flip) * Math.max(0.16, Math.abs(flip))
      // What lies on its side gets flatter across.
      const [x, y] = isWide ? [wide, tall] : [tall, wide]
      part.scale.set(scaleX * left * x, scaleY * left * y * across)
    }
    if (manner.gravity < 0) {
      // Nobody takes that for a foe: it is thin air soon.
      part.alpha = isCommon ? Math.max(0, 1 - age / life) : left ** 0.5
      part.tint = tint
      return
    }
    const dim = 1 - (1 - dimmed) * Math.min(1, age / DIMMING_STEPS)
    const off = Math.abs(part.x - crest) / LIGHT_REACH
    const lit = time > LIGHT_FROM ? Math.max(0, 1 - off) : 0
    part.tint = shaded(tint, dim + (1 - dim) * lit)
  }

  let time = 0
  /** Where the light is that goes over them. */
  let crest = 0
  const glints: { view: Graphics; age: number }[] = []
  // Common ones are gone before that.
  const stars = (isCommon ? [] : wrecks.slice(0, MOST_GLINTS)).map(() => {
    const star = view.addChild(new Graphics(GLINT))
    star.scale.set(0)
    return star
  })
  const lit = new Set<Wreck>()

  /** What lies there catches it, a few of them with a star. */
  const shine = () => {
    time += 1
    const way = direction || 1
    crest = way * ((time - LIGHT_FROM) * LIGHT_SPEED - LIGHT_COMES_FROM)
    for (const wreck of wrecks) {
      if (time < LIGHT_FROM || stars.length === 0) break
      const { view: part, lain, age, life } = wreck
      if (lain === 0 || life - age < GLINT_STEPS || lit.has(wreck)) continue
      if (Math.abs(part.x - crest) > LIGHT_SPEED) continue
      if (glints.some(({ view: { x } }) => Math.abs(x - part.x) < GLINTS_APART))
        continue
      const star = stars.pop()
      if (!star) break
      lit.add(wreck)
      star.position.set(part.x, part.y - 6)
      glints.push({ view: star, age: 0 })
    }
    for (const glint of glints) {
      glint.age += 1
      const part = Math.min(1, glint.age / GLINT_STEPS)
      glint.view.scale.set(Math.sin(part * Math.PI))
      glint.view.rotation = part * 0.5
    }
  }

  return {
    step(grid) {
      shine()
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
      const isLeft = wrecks.some(({ age, life }) => age <= life)
      if (!isLeft) for (const { view: part } of wrecks) part.visible = false
      return isLeft
    },
  }
}
