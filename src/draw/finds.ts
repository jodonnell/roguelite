import { clamp01 } from "@/src/draw/between"
import { Container, Graphics } from "pixi.js"
import type { FindName } from "@/src/sim/finds"
import { isWhole } from "@/src/sim/finds/eggshellCrown"
import { BITES_EVERY, BURN_STEPS } from "@/src/sim/finds/burn"
import type { Thing } from "@/src/sim/finds/find"
import { isLit } from "@/src/sim/finds/lastCandleEnd"
import { faceOf } from "@/src/sim/finds/borrowedFace"
import { GUEST_WINDUP } from "@/src/sim/finds/guestBook"
import { CLAP_STEPS } from "@/src/sim/finds/jestersApplause"
import { SISTER } from "@/src/sim/finds/olderSister"
import { LATE_STEPS, lateFor } from "@/src/sim/finds/lateClock"
import { SHADOW_WAITS } from "@/src/sim/finds/leftBehindShadow"
import { GHOST_LIFTS } from "@/src/sim/finds/movingGhost"
import { type Foe, foeWith } from "@/src/sim/foes/foe"
import { blowStats } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import {
  bee,
  chair,
  coldFlame,
  comet,
  headCrown,
  moon,
  needle,
  slash,
  SLASH_REACH,
  STEAM_WIDE,
  steamCloud,
  sun,
  SUN_SIZE,
} from "./bag/pictures"
import { BLAZE, blaze, BREATH_LENGTH, breath, goldFlame } from "./bag/fire"
import { createMovesView } from "./bag/moves"
import { sister } from "./bag/sister"
import { honeyPool, POOL_WIDE } from "./bag/honeyPool"
import { placeOf } from "./between"
import { FACE_UNDER, face, lining } from "./finds/borrowedFace"
import { createBargains } from "./finds/bargains"
import { createCrowdFinds } from "./finds/crowds"
import { findLooks } from "./finds/index"
import { mover } from "./finds/movingGhost"
import { createPaling } from "./heap"
import { createFoeFigure, type FoeFigure } from "./foes/figure"
import { foeGlasses } from "./foes/index"
import type { Glass } from "./glass/paintPart"
import { drawHero } from "./hero"
import { type HeroFigure, INK } from "./look"
import { createCrowd } from "./things/crowd"
import { propGlass } from "./things/props"

/*
 * What finds do in a room: steam, bees, a comet and the like. It is as wide as it
 * hits, and calmer than any foe.
 */

type FindsView = Readonly<{
  /** Lies behind foes, so that they are always seen in it. */
  back: Container
  /** Flies along with the hero, and is behind it. */
  along: Container
  front: Container
  draw: (run: Run, alpha: number) => void
  /** Shows what the hero wears of them, once it is known where its head is. */
  wear: (run: Run, spots: ReturnType<HeroFigure["spots"]>) => void
}>

type Place = Readonly<{ x: number; y: number }>
type Moment = Readonly<{ run: Run; alpha: number; now: number }>
type Show = (thing: Thing, at: Place, moment: Moment) => void

const TURN = Math.PI * 2
/** So many needles fly apart. */
const NEEDLES = 18
/** So many cold flames are around whoever has little health left. */
const COLD_FLAMES = 6
/** For how long the sun of a bottle is seen to go down, and how far. */
const SUNSET_STEPS = 130
const SINKS = 330
/** The middle of a jar is so far over its foot. */
const JAR_MIDDLE = 33
/** What burns is a fire this much larger than itself, but never larger than this. */
const BLAZES = { wide: 1.35, high: 1.9, most: 1.5 }
/** So often a tongue of it gets loose, and goes up. */
const LOOSE_STEPS = 34
/** For so long the dragon's fire is there once it has come. */
const FIRE_STEPS = 18
/** They lie behind all who fight, and low or only for a moment. */
const HIDES_NOBODY: ReadonlySet<FindName> = new Set([
  "dragonsLeftovers",
  "quarrelsomeKettle",
  "spilledBreakfast",
])
/** How large the ghost of the removal trade is, beside his picture. */
const MOVER_SIZE = 0.8
/** Bees are few and small, and still they have to be seen. */
const BEE_SIZE = 1.5
/** So long a guest takes to get up, and to go. */
const GUEST_FADES = 30

/** So long the older sister keeps her eyes open, and so wide is her rim. */
const AWAKE_STEPS = 34
const SISTER_SIZE = SISTER.height / 146
const SISTER_RIM = 50 * SISTER_SIZE

/** How far over the head a crown hovers. */
const CROWN_OVER = 22

/** The same number for the same two each time, from 0 to 1. */
const scatter = (a: number, b: number) => {
  const wild = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453
  return wild - Math.floor(wild)
}

export const createFindsView = (): FindsView => {
  const [jar] = propGlass.jar
  const applause = findLooks.jestersApplause.emblem
  const clock = findLooks.lateClock.emblem
  const hush = findLooks.librariansShush.emblem
  /** How much is seen of the find that is drawn now. */
  let seenPart = 1
  const paling = createPaling()
  const paled = (crowd: ReturnType<typeof createCrowd>) => ({
    ...crowd,
    put: (glass: Glass, pose: Parameters<typeof crowd.put>[1]) =>
      crowd.put(glass, { ...pose, alpha: (pose.alpha ?? 1) * seenPart }),
  })
  const clouds = paled(
    createCrowd([
      sister.asleep,
      sister.awake,
      lining,
      mover,
      sun,
      moon,
      steamCloud,
      coldFlame,
      breath,
      blaze,
      goldFlame,
      slash,
      honeyPool,
    ]),
  )
  const shadows = new Container()
  const under = new Graphics()
  /** Lightning is seen in front of steam. */
  const bolts = new Graphics()
  const small = paled(
    createCrowd([applause, clock, hush, needle, comet, bee, jar, chair]),
  )
  const crowds = createCrowdFinds()
  const worn = createCrowd([face, headCrown])
  const moves = createMovesView()
  const bargains = createBargains()
  const over = new Graphics()
  /** Each shadow that is there now has the shape of its hero. */
  const cast = new Map<Thing, Container>()
  const guests = new Map<Thing, { foe: Foe; figure: FoeFigure; step: number }>()

  /** It wells up as far as it scalds, rolls, and is blown thin as it goes. */
  const steam: Show = ({ age, lasts, reach, x }, at, { alpha }) => {
    const old = age + alpha
    const grown = 1 - (1 - clamp01(old / 12)) ** 3
    const gone = 1 - clamp01((lasts - old) / 26)
    const size = (reach / STEAM_WIDE) * grown * (1 + 0.12 * gone)
    const roll = Math.sin(old * 0.11)
    clouds.put(steamCloud, {
      x: at.x,
      y: at.y - 26 * gone - 3 * roll,
      angle: 0.07 * Math.sin(old * 0.07 + x),
      wide: size * (1 + 0.04 * roll) * (x % 2 < 1 ? 1 : -1),
      high: size * (1 - 0.04 * roll),
      alpha: 0.72 * (1 - gone),
    })
  }

  /** A ring of needles that flies apart, as far as they prick. */
  const pricks: Show = ({ age, lasts, reach }, at, { alpha }) => {
    const part = clamp01((age + alpha) / lasts)
    const far = Math.max(20, reach - (1 - alpha) * (reach / Math.max(1, age)))
    for (let i = 0; i < NEEDLES; i += 1) {
      const way = (i / NEEDLES) * TURN + 0.2
      small.put(needle, {
        x: at.x + Math.cos(way) * far,
        y: at.y + Math.sin(way) * far,
        angle: way,
        alpha: 1 - clamp01((part - 0.75) / 0.25),
      })
    }
  }

  const shadow: Show = (thing, { x, y }, { run, alpha }) => {
    let figure = cast.get(thing)
    if (!figure) {
      figure = drawHero(run.heir.hero)
      figure.tint = "#7a5cf0"
      cast.set(thing, figure)
      shadows.addChild(figure)
    }
    const old = thing.age + alpha
    const struck = clamp01((old - SHADOW_WAITS) / (thing.lasts - SHADOW_WAITS))
    // It crouches before it strikes, so that one sees it coming.
    const crouch = struck > 0 ? 0 : clamp01((old - 16) / 14) ** 2
    figure.position.set(x, y + run.hero.height / 2)
    figure.scale.set(
      thing.facing * (1 + crouch * 0.14),
      1 - crouch * 0.2 + 0.1 * Math.sin(struck * Math.PI),
    )
    figure.alpha = 0.64 * clamp01(old / 5) * (1 - struck) * seenPart
    if (struck === 0) return
    const turned = thing.facing * (1 - (1 - struck) ** 2) * TURN * 0.8
    for (const half of [0, Math.PI]) {
      clouds.put(slash, {
        x,
        y,
        angle: turned + half,
        high: thing.facing,
        wide: thing.reach / SLASH_REACH,
        alpha: 1 - struck ** 2,
      })
    }
  }

  /** Whoever signed the book is still itself, but one can see through it. */
  const haunts: Show = (guest, at, { run, alpha }) => {
    if (!guest.kind) return
    let one = guests.get(guest)
    if (!one) {
      const foe = createFoe(guest.kind, guests.size + 1, at.x, at.y)
      const figure = createFoeFigure(foeGlasses[guest.kind], run.step)
      figure.view.tint = "#8ff0d8"
      one = { foe, figure, step: run.step }
      guests.set(guest, one)
      shadows.addChild(figure.view)
    }
    const { foe, figure } = one
    const old = guest.age + alpha
    const aims = guest.since === null ? 0 : old - guest.since
    // It draws back, and lunges.
    const lunge =
      aims < GUEST_WINDUP
        ? -18 * clamp01(aims / GUEST_WINDUP) ** 2
        : 46 * (1 - clamp01((aims - GUEST_WINDUP) / 16)) ** 2
    const rise = clamp01(old / GUEST_FADES)
    foe.x = at.x + guest.facing * lunge
    foe.y = at.y + foe.height / 2 + (1 - rise) * 30 + Math.sin(old * 0.09) * 6
    foe.facing = guest.facing
    if (run.step !== one.step) {
      one.step = run.step
      foe.vx = guest.x - guest.wasX
      figure.step(foe, run.freeze > 0)
    }
    figure.draw(foe, 1)
    const fades = clamp01((guest.lasts - old) / GUEST_FADES)
    const shown = rise * (0.25 + 0.75 * fades)
    figure.view.alpha = 0.6 * shown * seenPart
    // Its own light sets it off from the wall, and from who is still alive.
    for (const far of [1, 0.72]) {
      under
        .circle(foe.x, foe.y - foe.height / 2, (foe.height / 2 + 34) * far)
        .fill({ color: "#c8fff0", alpha: 0.06 * shown })
    }
  }

  const thunder: Show = ({ age, lasts, x }, at, { alpha }) => {
    const old = age + alpha
    const part = clamp01(old / lasts)
    // It flickers: every few steps it takes another way down.
    const way = Math.floor(old / 4)
    const legs = Math.max(4, Math.ceil(at.y / 90))
    const points = Array.from({ length: legs + 1 }, (_, i) => ({
      x:
        at.x +
        (i === legs
          ? 0
          : (scatter(i + x, way) - 0.5) * 76 * (1 - i / legs / 2)),
      y: (at.y * i) / legs,
    }))
    const thick = 1 - part ** 2
    for (const [width, color] of [
      [22, INK],
      [14, "#ffd83e"],
      [6, "#fffbe0"],
    ] as const) {
      bolts.moveTo(points[0].x, points[0].y)
      for (const point of points.slice(1)) bolts.lineTo(point.x, point.y)
      bolts.stroke({ color, width: width * thick, join: "miter", cap: "butt" })
    }
  }

  const runsRound: Show = (thing, at, { run, alpha }) => {
    const { reach, since } = thing
    const hero = placeOf(run.hero, alpha)
    const from = { x: hero.x, y: hero.y - run.hero.height / 2 }
    const x = at.x - from.x
    const y = at.y - from.y
    // The leash hangs through a little.
    for (const [width, color] of [
      [8, INK],
      [3.5, "#ffc84a"],
    ] as const) {
      under
        .moveTo(from.x, from.y)
        .quadraticCurveTo(
          from.x + x / 2,
          from.y + y / 2 + (since === null ? 30 : 0),
          at.x,
          at.y,
        )
        .stroke({ color, width })
    }
    const isLeft = since === null ? y > 0 : thing.x < thing.wasX
    const way =
      since === null
        ? Math.atan2(y, x) + Math.PI / 2
        : Math.atan2(thing.y - thing.wasY, thing.x - thing.wasX)
    // Once it is loose, it is as wide as it hits.
    const size = (reach / 26) * (since === null ? 1 : 1.5)
    small.put(comet, {
      ...at,
      angle: way,
      wide: size,
      high: isLeft ? -size : size,
    })
  }

  const flies: Show = ({ facing, age }, at) => {
    small.put(bee, {
      x: at.x,
      y: at.y + Math.sin(age * 0.9) * 5,
      wide: facing * BEE_SIZE,
      high: BEE_SIZE,
      angle: facing * 0.25,
    })
  }

  const breathes: Show = (fire, at, { run, alpha }) => {
    const { windup } = blowStats(run.hero, run.stats)
    const old = fire.age + alpha - windup
    if (fire.age < windup) {
      // It smolders at the mouth until the blow comes.
      const { facing } = run.hero
      const size = 0.25 + 0.2 * clamp01(1 + old / windup)
      clouds.put(goldFlame, {
        x: at.x + facing * 20,
        y: at.y - 8,
        angle: facing * (0.9 + 0.15 * Math.sin(old)),
        wide: size,
        high: size,
      })
      return
    }
    const out = 1 - (1 - clamp01((old + 3) / 6)) ** 2
    const part = clamp01(old / FIRE_STEPS)
    // At its end it leaves the mouth, and gets thin.
    const gone = clamp01((part - 0.45) / 0.55) ** 2
    const long = fire.facing * fire.reach
    clouds.put(breath, {
      x: at.x + long * gone * 0.4,
      y: at.y,
      wide: (long * out * (1 - 0.4 * gone)) / BREATH_LENGTH,
      high: (1 + 0.1 * Math.sin(old * 1.1)) * (1 - 0.85 * gone),
    })
  }

  /** The sun of a bottle goes down, and lights whoever still comes. */
  const sinks: Show = ({ age }, at, { alpha }) => {
    const old = age + alpha
    const part = clamp01(old / SUNSET_STEPS)
    const grown = clamp01(old / 20)
    const size = grown * (1 + 0.3 * Math.sin(grown * Math.PI))
    const y = at.y + part * SINKS
    // It goes on lighting whoever comes, but isn't in the way of the fight.
    const fade = clamp01((SUNSET_STEPS - old) / 50)
    if (fade === 0) return
    for (const [far, light] of [
      [3.4, 0.05],
      [2.4, 0.07],
      [1.7, 0.09],
    ] as const) {
      under
        .circle(at.x, y, SUN_SIZE * far * size)
        .fill({ color: "#ffb45e", alpha: light * fade })
    }
    clouds.put(sun, {
      x: at.x,
      y,
      angle: Math.sin(old * 0.02) * 0.06,
      wide: size,
      high: size,
      alpha: 0.85 * fade,
    })
  }

  /** One sees it swell, and how far it will reach. */
  const swells: Show = ({ age, lasts, reach }, at, { alpha }) => {
    const part = clamp01((age + alpha) / lasts)
    const size = 0.8 + 0.7 * part ** 2
    under
      .circle(at.x, at.y, reach * (0.4 + 0.6 * part))
      .stroke({ color: "#d8f85e", width: 5, alpha: 0.35 + 0.4 * part })
    small.put(jar, {
      x: at.x,
      y: at.y + JAR_MIDDLE * size,
      angle: Math.sin(age * 1.9) * 0.16 * part,
      wide: size,
      high: size,
    })
  }

  /** One fire behind whoever burns: it stands over it, and never hides its face. */
  const drawBurning = ({ run, alpha, now }: Moment) => {
    for (const { foe: id, steps } of run.finds.burning) {
      const foe = foeWith(run, id)
      if (!foe) continue
      const { x, y } = placeOf(foe, alpha)
      const fade = clamp01((steps - alpha) / 14)
      // It leaps up with each bite.
      const bite =
        1 - ((BURN_STEPS - steps + alpha) % BITES_EVERY) / BITES_EVERY
      const lick = 0.1 * Math.sin(now * 0.31 + id) + 0.12 * bite ** 2
      const sized = (size: number, painted: number, more: number) =>
        Math.max(0.55, Math.min(BLAZES.most, (size * more) / painted))
      const wide = sized(foe.width, BLAZE.wide * 2, BLAZES.wide)
      const high = sized(foe.height, BLAZE.high, BLAZES.high) * fade
      const sway = 0.07 * Math.sin(now * 0.17 + id)
      clouds.put(blaze, {
        x,
        y: y + 2,
        angle: sway,
        wide: wide * (1 - lick * 0.4) * (id % 2 ? 1 : -1),
        high: high * (1 + lick),
      })
      const up = ((now + id * 13) % LOOSE_STEPS) / LOOSE_STEPS
      const size = 0.5 * Math.sin(up * Math.PI) * fade
      clouds.put(goldFlame, {
        x: x + Math.sin(now * 0.12 + id) * 8,
        y: y - high * BLAZE.high * (0.75 + 0.4 * up),
        angle: sway * 2,
        wide: size,
        high: size * 1.2,
      })
    }
  }

  const hurls: Show = ({ age, facing, foe, since }, at, { alpha, now }) => {
    if (foe === null) {
      // He bends his knees, and then up it goes.
      const lift =
        since === null ? 0 : clamp01((age + alpha - since) / GHOST_LIFTS)
      const bent = Math.sin(lift * Math.PI)
      const y = at.y + Math.sin(now * 0.06) * 9 + bent * 10
      // His picture looks to the right.
      clouds.put(mover, {
        x: at.x,
        y,
        wide: facing * MOVER_SIZE * (1 + bent * 0.08),
        high: MOVER_SIZE * (1 - bent * 0.1),
        angle: Math.sin(now * 0.045) * 0.06,
        alpha: 0.85,
      })
      if (lift === 0) return
      small.put(chair, {
        x: at.x + facing * (44 - 24 * lift),
        y: y + 20 - 90 * lift,
        angle: -facing * lift * 0.7,
        wide: clamp01(lift * 3),
        high: clamp01(lift * 3),
      })
      return
    }
    const old = age + alpha
    small.put(chair, {
      ...at,
      angle: facing * (old * 0.31 - 0.7),
    })
  }

  const floats: Show = ({ since, age }, at, { alpha }) => {
    if (since !== null) return
    const size = clamp01((age + alpha) / 9)
    clouds.put(moon, { ...at, wide: size, high: size, alpha: 0.8 })
  }

  /** Here it was done: the pocket of whoever was robbed, inside out. */
  const gapes: Show = ({ age, lasts }, at, { alpha, now }) => {
    const old = age + alpha
    const out = Math.min(
      1,
      clamp01((old - 6) / 12),
      clamp01((lasts - old) / 12),
    )
    const size = out * (1 + 0.04 * Math.sin(now * 0.1))
    clouds.put(lining, { ...at, y: at.y - 4, wide: size, high: size })
  }

  /** She comes down with a thud, and rocks on her rim when she is struck. */
  const stands: Show = ({ age, since, facing }, at, { alpha }) => {
    const old = age + alpha
    const rung = since === null ? Infinity : old - since
    const thud = Math.exp(-old / 5) * Math.cos(old * 0.7)
    const turn =
      since === null
        ? 0
        : facing * Math.sin(rung * 0.42) * 0.17 * Math.exp(-rung / 13)
    clouds.put(rung < AWAKE_STEPS ? sister.awake : sister.asleep, {
      // It is one side of her rim that stays on the floor.
      x: at.x + Math.sign(turn) * (1 - Math.cos(turn)) * SISTER_RIM,
      y: at.y + SISTER.height / 2 - Math.abs(Math.sin(turn)) * SISTER_RIM * 0.6,
      angle: turn,
      wide: SISTER_SIZE * (1 + thud * 0.12),
      high: SISTER_SIZE * (1 - thud * 0.16),
    })
  }

  /** It runs out as wide as it holds foes, and is licked up from its rim. */
  const runsOut: Show = ({ age, lasts, reach }, { x, y }, { alpha }) => {
    const old = age + alpha
    const out = 1 - (1 - clamp01(old / 14)) ** 3
    const left = clamp01((lasts - old) / 30)
    // It is thick, and goes on quivering.
    const quiver = 0.07 * Math.sin(old * 0.13)
    clouds.put(honeyPool, {
      x,
      y: y + 3,
      wide: (reach / POOL_WIDE) * out * (0.35 + 0.65 * left) * (1 - quiver / 4),
      high: (1 + 0.6 * Math.sin(out * Math.PI) + quiver) * left,
    })
  }

  /** Those that are not here are seen in effects alone. */
  const shows: Partial<Record<FindName, Show>> = {
    borrowedFace: gapes,
    quarrelsomeKettle: steam,
    duchessCushion: pricks,
    leftBehindShadow: shadow,
    sockThunder: thunder,
    cometOnALeash: runsRound,
    pickledBees: flies,
    dragonsLeftovers: breathes,
    bottledSunset: sinks,
    pottersApology: swells,
    movingGhost: hurls,
    guestBook: haunts,
    olderSister: stands,
    moonInABucket: floats,
    spilledBreakfast: runsOut,
  }

  /** A picture at the hero's head that says for how long something still lasts. */
  const drawTimer = (
    { run, alpha, now }: Moment,
    picture: Glass,
    { left, side, color }: { left: number; side: 1 | -1; color: string },
  ) => {
    const { x, y } = placeOf(run.hero, alpha)
    const at = { x: x + side * run.hero.facing * 62, y: y - 128 }
    const hurry = 1 - left
    small.put(picture, {
      ...at,
      angle: Math.sin(now * (0.2 + hurry * 0.5)) * (0.06 + hurry * 0.2),
      wide: 0.27,
      high: 0.27,
    })
    over
      .arc(at.x, at.y, 33, -Math.PI / 2, -Math.PI / 2 + TURN * left)
      .stroke({ color, width: 5 })
  }

  /** A block of clear glass around whoever has to be still. */
  const drawIce = (
    { x, y }: Readonly<{ x: number; y: number }>,
    { width, height }: Readonly<{ width: number; height: number }>,
    left: number,
  ) => {
    const [wide, high] = [width / 2 + 16, height + 18]
    const block = [
      { x: x - wide, y },
      { x: x - wide - 5, y: y - high * 0.6 },
      { x: x - wide * 0.5, y: y - high },
      { x: x + wide * 0.7, y: y - high - 5 },
      { x: x + wide + 4, y: y - high * 0.7 },
      { x: x + wide, y },
    ]
    over.poly(block).fill({ color: "#7fd4ff", alpha: 0.32 * left })
    const glint = [x - wide * 0.6, y - high * 0.9, x - wide * 0.1, y - high]
    over
      .poly([...glint, x - wide * 0.8, y - high * 0.25])
      .fill({ color: "#e4f8ff", alpha: 0.5 * left })
    over.poly(block).stroke({ color: "#1b2a55", width: 5, alpha: left })
  }

  /** What hangs at the hero, or flies along with it. */
  const drawAlong = (moment: Moment) => {
    const { run, alpha, now } = moment
    const { finds, hero } = run
    const { x, y } = placeOf(hero, alpha)
    if (lateFor(run) > 0) {
      const left = lateFor(run) / LATE_STEPS
      drawTimer(moment, clock, { left, side: 1, color: "#ffe9a8" })
    }
    const claps = finds.tallies.jestersApplause ?? 0
    if (claps > 0) {
      const left = claps / CLAP_STEPS
      drawTimer(moment, applause, { left, side: -1, color: "#ff9ad0" })
    }
    if (isLit(run)) {
      for (let i = 0; i < COLD_FLAMES; i += 1) {
        const way = (i / COLD_FLAMES) * TURN + now * 0.03
        const high = 1.05 + 0.16 * Math.sin(now * 0.21 + i * 2.4)
        clouds.put(coldFlame, {
          x: x + Math.cos(way) * 74,
          y: y - 34 + Math.sin(way) * 26,
          wide: high,
          high,
          angle: Math.sin(now * 0.13 + i) * 0.1,
        })
      }
    }
    if (!finds.has.includes("librariansShush")) return
    for (const foe of run.rooms[run.at].foes) {
      if (foe.heldSteps === 0) continue
      const place = placeOf(foe, alpha)
      const left = clamp01(foe.heldSteps / 10)
      const size = 0.32 * left
      drawIce(place, foe, left)
      small.put(hush, {
        x: place.x,
        y: place.y - foe.height - 34,
        wide: size,
        high: size,
      })
    }
  }

  return {
    back: new Container({
      children: [under, crowds.back, clouds.view, shadows, bolts],
    }),
    along: new Container({
      children: [moves.view, crowds.front, bargains.view, small.view, over],
    }),
    front: worn.view,
    draw(run, alpha) {
      const { things } = run.finds
      const moment = { run, alpha, now: run.step + alpha }
      under.clear()
      bolts.clear()
      over.clear()
      for (const thing of things) {
        seenPart = HIDES_NOBODY.has(thing.find) ? 1 : paling(run, thing, thing)
        shows[thing.find]?.(thing, placeOf(thing, alpha), moment)
      }
      seenPart = 1
      crowds.draw(moment)
      if (!run.ending) {
        drawBurning(moment)
        drawAlong(moment)
      }
      moves.draw(run, alpha)
      bargains.draw(moment)
      clouds.finish()
      small.finish()
      for (const [thing, figure] of cast) {
        if (things.includes(thing)) continue
        figure.destroy({ children: true })
        cast.delete(thing)
      }
      for (const [thing, { figure }] of guests) {
        if (things.includes(thing)) continue
        figure.destroy()
        guests.delete(thing)
      }
    },
    wear(run, { crown }) {
      const worked = run.ending ? undefined : faceOf(run)
      if (worked) {
        const { facing } = run.hero
        const left = worked.lasts - worked.age
        const on = clamp01(worked.age / 7)
        // It slips more and more before it falls off.
        const slips = clamp01(1 - left / 70)
        const turn =
          crown.turn + facing * (slips * 0.5 + 0.05 * Math.sin(run.step * 0.12))
        const down = FACE_UNDER.y - (1 - on) * 34 + slips * 9
        const aside = facing * FACE_UNDER.x
        const [cos, sin] = [Math.cos(crown.turn), Math.sin(crown.turn)]
        worn.put(face, {
          x: crown.x + aside * cos - down * sin,
          y: crown.y + aside * sin + down * cos,
          angle: turn,
          wide: facing * (1.5 - on * 0.5),
          high: 1.5 - on * 0.5,
          alpha: on,
        })
      }
      if (isWhole(run) && !run.ending) {
        // It hovers over the head, which stays the hero's own.
        const y = crown.y - CROWN_OVER + Math.sin(run.step / 24) * 3
        worn.put(headCrown, { x: crown.x, y, angle: crown.turn * 0.4 })
      }
      worn.finish()
    },
  }
}
