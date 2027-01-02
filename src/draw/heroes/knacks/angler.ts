import { Container, Graphics } from "pixi.js"
import {
  type AnglerKnack,
  BITE_STEPS,
  CARRY_STEPS,
  KICK_STEPS,
  MOST_ON_BOAT,
  nextUp,
} from "@/src/sim/heroes/knacks/angler"
import {
  bodyOf,
  type Load,
  type MoatName,
  SNAP_STEPS,
  type Toss,
} from "@/src/sim/heroes/knacks/boat/load"
import { hasFind } from "@/src/sim/finds/harm"
import { handOf } from "@/src/sim/heroes/knacks/boat/hook"
import type { Body } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../../between"
import { createPart } from "../../glass/part"
import { createStreaks, type StreakLook } from "../../glass/streaks"
import { INK } from "../../look"
import type { Sparks } from "../../sparks/sparks"
import { createSpring } from "../../spring"
import type { KnackLook } from "./look"
import { boat } from "../angler"
import { sailorHat, wormOnHook } from "./crew"
import { MOAT_GLASS } from "./moat"

const GOLD = "#ffc83a"
const AQUA = "#1fb4c4"
const FOAM = "#c8fbff"
const DEEP = "#164a78"
const ROPE = "#e8cf9a"
const DARK = "#4a4458"
const SPLASH = [AQUA, FOAM, "#7ae4ee", "#ffffff"]
/** Behind what flies, by how full the boat was: the last is as hot as a great blow. */
const FLYING: readonly StreakLook[] = [
  { colors: SPLASH, taper: 0.5, width: 0.6 },
  { colors: SPLASH, taper: 0.5, width: 0.95 },
  { colors: [GOLD, FOAM, "#ffe89a", "#ffffff"], taper: 0.5, width: 1.25 },
]

/** Where the hand holds the line, and how high over the floor. */
const HAND = { x: 62, y: 92 }
const SLOT_APART = 32
const SLOT_SIZE = 13
const SPIN = 0.24
const TOP_SIZE = 1.25
/** The fuller the boat was, the larger it flies, as it hits so much harder. */
const FLYING_SIZES = [1.25, 1.5, 1.8] as const
const sizeOf = ({ heft = 1 }: Partial<Toss>) => FLYING_SIZES[heft - 1]

/** A pike points at whom it bites, a boot kicks, and a helmet butts. */
const biteTurn = (
  look: MoatName,
  { left, x, y }: NonNullable<Load["snap"]>,
  way: number,
) => {
  if (look === "pike") return Math.atan2(y * way, Math.abs(x))
  const part = Math.sin((left / SNAP_STEPS) * Math.PI)
  return (look === "boot" ? -1.5 : 1.1) * part * way
}
/** By then nothing is left of a trail. */
const TRAIL_STEPS = 40

type Trail = {
  streaks: ReturnType<typeof createStreaks>
  /** Steps since what left it has come down. */
  gone: number
}
type Draw = (drawing: Graphics) => void

/** The moat, which is wherever the angler wants it to be. */
const drawPool = (
  drawing: Graphics,
  run: Run,
  { bite, steps }: AnglerKnack,
  at: Readonly<{ x: number; y: number }>,
) => {
  const { facing } = run.hero
  const x = at.x + facing * CELL
  const open = Math.min(1, steps / 7)
  const near = 1 - bite / BITE_STEPS
  const wide = (38 + near * 10) * open
  drawing
    .ellipse(x, at.y + 1, wide, 9 * open)
    .fill(DEEP)
    .stroke({ color: INK, width: 5 })
    .ellipse(x, at.y + 1, wide * 0.82, 6 * open)
    .fill(AQUA)
  const ring = (steps % 22) / 22
  drawing
    .ellipse(x, at.y + 1, wide * ring * 0.8, 5 * open * ring)
    .stroke({ color: FOAM, width: 2.5, alpha: 1 - ring })
  // It nibbles, and then the float goes under.
  const nibble = near > 0.55 ? Math.abs(Math.sin(steps * 0.7)) * 7 * near : 0
  const float = { x, y: at.y - 9 + Math.sin(steps * 0.2) * 1.5 + nibble }
  const hand = { x: at.x + facing * HAND.x, y: at.y - HAND.y }
  const slack = x + facing * (22 - near * 18)
  for (const [color, width] of [
    [INK, 7],
    [ROPE, 3.5],
  ] as const) {
    drawing
      .moveTo(hand.x, hand.y)
      .quadraticCurveTo(slack, (hand.y + float.y) / 2, float.x, float.y)
      .stroke({ color, width, cap: "round" })
  }
  drawing
    .circle(float.x, float.y, 7)
    .fill("#ff7ab0")
    .stroke({ color: INK, width: 3.5 })
}

/** The same without a line, for as long as something looks out of it. */
const drawPuddle = (
  drawing: Graphics,
  { x, y }: Readonly<{ x: number; y: number }>,
  facing: number,
  left: number,
) => {
  const wide = 46 * Math.min(1, left / 8)
  drawing
    .ellipse(x + facing * CELL, y + 1, wide, wide * 0.2)
    .fill(DEEP)
    .stroke({ color: INK, width: 5 })
    .ellipse(x + facing * CELL, y + 1, wide * 0.82, wide * 0.13)
    .fill(AQUA)
}

const STRING = "#ffb0c8"

/** Two rows of teeth that close in front of whoever snaps. */
const drawJaws = (
  drawing: Graphics,
  from: Readonly<{ x: number; y: number }>,
  { left, x, y }: NonNullable<Load["snap"]>,
) => {
  // Wide open at first, and shut where it bites.
  const open = Math.max(0.06, (left / SNAP_STEPS - 0.35) * 0.9)
  const way = Math.atan2(y, x)
  for (const side of [-1, 1]) {
    const turn = way + side * open
    const [ahead, across] = [Math.cos(turn), Math.sin(turn)]
    // Along the jaw, and from it to the other one.
    const place = (far: number, high: number) => [
      from.x + ahead * far + across * high * side,
      from.y + across * far - ahead * high * side,
    ]
    drawing
      .poly(
        [
          place(26, -14),
          place(92, -10),
          place(96, 7),
          place(82, -3),
          place(74, 10),
          place(62, -3),
          place(52, 10),
          place(42, -3),
          place(32, 8),
        ].flat(),
      )
      .fill(FOAM)
      .stroke({ color: INK, width: 4.5, join: "round" })
  }
}

/** A cord from here to there, that hangs through by so much. */
const drawCord = (
  drawing: Graphics,
  from: Readonly<{ x: number; y: number }>,
  to: Readonly<{ x: number; y: number }>,
  sag: number,
  color: string,
) => {
  const [x, y] = [(from.x + to.x) / 2, (from.y + to.y) / 2 + sag]
  for (const [paint, width] of [
    [INK, 8],
    [color, 4],
  ] as const) {
    drawing
      .moveTo(from.x, from.y)
      .quadraticCurveTo(x, y, to.x, to.y)
      .stroke({ color: paint, width, cap: "round" })
  }
}

/** From this part of the wait on, what bites is seen to come up. */
const PEEKS_FROM = 0.3
const PEEK_HIGH = 30
/** For so many steps one sees what is next, after a tap has changed it. */
const SHOWN_FOR = 34
const LEAP_HIGH = 105

/** How deep it lies, and how much of the size that it has on the head. */
const AFLOAT = { y: -9, scale: 0.7 }
/** By then it has gone under. */
const SUNK_AFTER = 3

/** The water that the boat goes through, and the wave at its bow. */
const drawWake = (
  drawing: Graphics,
  { x, y }: Readonly<{ x: number; y: number }>,
  way: number,
  time: number,
) => {
  const wave = Math.sin(time * 0.6) * 3
  drawing
    .ellipse(x - way * 14, y + 2, 92, 11)
    .fill(DEEP)
    .stroke({ color: INK, width: 5 })
    .ellipse(x - way * 14, y + 2, 82, 7)
    .fill(AQUA)
  for (const [from, high] of [
    [66, 24],
    [40, 15],
  ] as const) {
    const bow = x + way * from
    drawing
      .poly([
        bow - way * 34,
        y + 4,
        bow - way * 6,
        y - high * 0.5 - wave,
        bow + way * 22,
        y - high - wave,
        bow + way * 16,
        y - 3,
        bow + way * 26,
        y + 5,
      ])
      .fill(from > 50 ? FOAM : "#7ae4ee")
      .stroke({ color: INK, width: 4, join: "round" })
  }
}

const createGauge = () => {
  const dial = new Graphics()
  const view = new Container({ children: [dial] as Container[] })
  const slots = Array.from({ length: MOST_ON_BOAT }, (_, i) => {
    const place = (i - (MOST_ON_BOAT - 1) / 2) * SLOT_APART
    const signs = Object.entries(MOAT_GLASS).map(([look, glass]) => {
      const sign = createPart(glass).view
      sign.scale.set(0.32)
      sign.position.set(place, -9)
      view.addChild(sign)
      return { look, sign }
    })
    const spring = createSpring(1, { stiffness: 0.3, damping: 0.72 })
    return { place, signs, spring, had: "" }
  })
  const drawSlot = (load: Load | undefined, place: number): Draw => {
    return (drawing) => {
      drawing
        .circle(place, -9, SLOT_SIZE)
        .fill({
          color: load?.isSpent ? "#5a2a78" : load ? "#24508a" : INK,
          alpha: load ? 1 : 0.75,
        })
        .stroke({ color: load ? FOAM : DARK, width: 3.5 })
      if (load?.look !== "foe") return
      // A foe has two eyes, and only so much patience.
      const left = 1 - load.steps / CARRY_STEPS
      const from = -Math.PI / 2
      const isKicking = load.steps > CARRY_STEPS - KICK_STEPS
      const jolt = isKicking ? Math.sin(load.steps * 0.9) * 3 : 0
      drawing
        .circle(place - 4.5 + jolt, -10, isKicking ? 4 : 3)
        .circle(place + 4.5 + jolt, -10, isKicking ? 4 : 3)
        .fill(GOLD)
        .moveTo(place, -9 - SLOT_SIZE)
        .arc(place, -9, SLOT_SIZE, from, from + left * Math.PI * 1.999)
        .stroke({ color: GOLD, width: 4.5 })
    }
  }
  return {
    view,
    step({ boat }: AnglerKnack) {
      for (const [i, slot] of slots.entries()) {
        const has = boat[i]?.look ?? ""
        if (has && has !== slot.had) slot.spring.kick(0.5)
        slot.had = has
        slot.spring.step(1)
      }
    },
    draw(state: AnglerKnack) {
      const { boat, bite } = state
      const next = nextUp(state)
      dial.clear()
      // What is on top goes next, whether it is thrown or hit.
      const top = slots[boat.length - 1]
      if (top) {
        dial
          .circle(top.place, -9, SLOT_SIZE + 5)
          .fill(INK)
          .circle(top.place, -9, SLOT_SIZE + 3.5)
          .fill(GOLD)
      }
      for (const [i, { place, signs, spring }] of slots.entries()) {
        const load = boat[i]
        drawSlot(load, place)(dial)
        for (const { look, sign } of signs) {
          // What comes out of the moat next is dimly seen where it will be.
          const isNext = i === boat.length && look === next
          sign.visible = load?.look === look || isNext
          sign.alpha = isNext ? 0.4 : 1
          sign.scale.set(0.32 * Math.max(0.4, spring.now()))
        }
      }
      const near = 1 - bite / BITE_STEPS
      dial.roundRect(-47, 14, 94, 10, 4).fill(INK)
      if (near > 0) dial.rect(-44, 17, 88 * near, 4).fill(AQUA)
    },
  }
}

/** A crash is felt more than this if the boat was full. */
const GREAT = 0.65

const feel = (run: Run, sparks: Sparks) => {
  for (const event of run.events) {
    if (event.type !== "knack") continue
    const { x, y } = event
    const chest = { x, y: y - 40 }
    switch (event.what) {
      case "scoop":
        sparks.crack(chest, { reach: 74, colors: [FOAM, "#ffffff"] })
        sparks.burst(chest, { count: 9, colors: SPLASH, vy: -5, speed: 8 })
        break
      case "bite":
        sparks.burst(
          { x, y: y - 6 },
          { count: 14, colors: SPLASH, vy: -11, speed: 6, size: 18 },
        )
        break
      case "throw":
        sparks.ring({ x, y: y - 20 }, 50 + event.force * 120, [FOAM, AQUA])
        sparks.burst(
          { x, y },
          {
            count: Math.round(event.force * 26),
            colors: SPLASH,
            vx: run.hero.facing * 9,
            vy: -4,
            speed: 6,
          },
        )
        break
      case "hop":
        sparks.burst({ x, y }, { count: 6, colors: SPLASH, vy: -4, speed: 6 })
        break
      // The more was on the boat, the more there is to see of it.
      case "crash": {
        const { force } = event
        const isGreat = force > GREAT
        const middle = { x, y: y - 20 }
        sparks.ring(middle, 60 + force * 150, [GOLD, ...SPLASH])
        sparks.crack(middle, {
          reach: 45 + force * 165,
          colors: isGreat ? [GOLD, FOAM, "#ffffff"] : [FOAM, "#ffffff"],
          count: isGreat ? 13 : 9,
        })
        sparks.burst(
          { x, y: y - 10 },
          {
            count: Math.round(6 + force * 34),
            colors: SPLASH,
            vy: -6 - force * 9,
            speed: 9 + force * 8,
            size: 20 + force * 20,
            inFront: 6,
          },
        )
        if (isGreat) sparks.dust({ x, y }, { count: 7, vx: 0, vy: -2 })
        break
      }
      case "dive":
      case "surface":
        sparks.burst(
          { x, y: y - 8 },
          {
            count: event.what === "dive" ? 14 : 24,
            colors: SPLASH,
            vy: event.what === "dive" ? -8 : -15,
            speed: 9,
            size: 18,
          },
        )
        if (event.what === "surface") {
          sparks.ring({ x, y: y - 50 }, 130, [FOAM, AQUA])
        }
        break
      case "shield":
        sparks.crack(chest, { reach: 90, colors: [FOAM, GOLD] })
        sparks.burst(chest, { count: 14, colors: SPLASH, vy: -5, speed: 10 })
        break
      case "holds":
        sparks.crack({ x, y: y - 20 }, { reach: 110, colors: [GOLD, FOAM] })
        sparks.ring({ x, y: y - 20 }, 90, [GOLD, FOAM])
        break
      case "answer":
        sparks.ring(chest, 110, [GOLD, FOAM])
        break
      case "kick":
        sparks.burst(
          { x, y: y - 10 },
          {
            count: 3 + Math.round(event.force * 5),
            colors: [GOLD, FOAM],
            vy: -4,
            speed: 8,
          },
        )
        break
      case "turn":
        sparks.ring({ x, y: y - 20 }, 80, [FOAM, AQUA])
        break
      case "slip":
        sparks.burst(
          { x, y: y - 120 },
          { count: 12, colors: SPLASH, vy: -5, speed: 9 },
        )
        break
    }
  }
}

/** Then only its boat is seen, keel up, as ever. */
const hides = ({ hero: { knack } }: Run) =>
  knack?.of === "angler" && knack.phase === "dive" && knack.steps > SUNK_AFTER

export const angler: KnackLook = {
  pictures: [boat, ...Object.values(MOAT_GLASS), sailorHat, wormOnHook],
  create(sparks) {
    const pool = new Graphics()
    const afloat = createPart(boat).view
    afloat.visible = false
    let time = 0
    /** What is about to bite looks out of the water. */
    const rim = new Graphics()
    const peeks = Object.entries(MOAT_GLASS).map(([look, glass]) => ({
      look,
      view: createPart(glass).view,
    }))
    const peeking = new Container({
      children: [rim, ...peeks.map(({ view }) => view)],
      visible: false,
    })
    peeking.mask = rim
    const cords = new Graphics()
    /** They are tied to the keel, behind the hero. */
    const strings = new Graphics()
    const jaws = new Graphics()
    const worm = createPart(wormOnHook).view
    worm.visible = false
    const hats = Array.from(
      { length: MOST_ON_BOAT },
      () => createPart(sailorHat).view,
    )
    const things = new Container()
    const flying = new Container()
    /** Each thing has a picture for as long as it is there. */
    const pictures = new Map<Body, Container>()
    /** Whatever flies leaves light behind. */
    const trails = new Map<Toss, Trail>()
    const gauge = createGauge()
    const turned = new Container({ children: [gauge.view] })
    let turning = 0
    let showing = 0
    let lastStep = -1
    let isStill = false

    const trail = (run: Run, toss: Toss) => {
      const body = bodyOf(run, toss)
      if (!body) return
      let mine = trails.get(toss)
      if (!mine) {
        mine = { streaks: createStreaks(), gone: 0 }
        mine.streaks.begin(FLYING[(toss.heft ?? 1) - 1])
        trails.set(toss, mine)
        flying.addChild(mine.streaks.view)
      }
      // Across the way that it flies, and ending behind it.
      const [vx, vy] = [body.x - body.wasX, body.y - body.wasY]
      const far = Math.hypot(vx, vy) || 1
      const size = toss.look === "foe" ? 1 : sizeOf(toss)
      const half = body.height * 0.42 * size
      const middle = { x: body.x - vx, y: body.y - vy - body.height / 2 }
      const [across, down] = [(-vy / far) * half, (vx / far) * half]
      mine.streaks.add({
        outer: { x: middle.x + across, y: middle.y + down },
        inner: { x: middle.x - across, y: middle.y - down },
      })
    }

    const follow = (run: Run, { tosses }: AnglerKnack) => {
      for (const toss of tosses) if (!toss.home) trail(run, toss)
      for (const [toss, mine] of trails) {
        mine.streaks.step()
        if (!tosses.includes(toss)) mine.gone += 1
        if (mine.gone < TRAIL_STEPS) continue
        mine.streaks.view.destroy({ children: true })
        trails.delete(toss)
      }
    }

    const peek = (
      run: Run,
      state: AnglerKnack,
      at: Readonly<{ x: number; y: number }>,
    ) => {
      // Whoever has just changed what is next sees it at once, right at their feet.
      const leap = Math.sin((showing / SHOWN_FOR) * Math.PI) ** 0.5
      const near = 1 - state.bite / BITE_STEPS
      peeking.visible =
        showing > 0 || (state.phase === "fish" && near > PEEKS_FROM)
      if (!peeking.visible) return
      const { facing } = run.hero
      const x = at.x + facing * CELL
      const up = (near - PEEKS_FROM) / (1 - PEEKS_FROM)
      rim
        .clear()
        .rect(x - 90, at.y - 170, 180, 170)
        .fill("#ffffff")
      const next = nextUp(state)
      for (const { look, view } of peeks) {
        view.visible = look === next
        const size = showing > 0 ? 1.3 : 0.85
        const high =
          showing > 0 ? LEAP_HIGH * (leap - 0.4) : PEEK_HIGH * (up * 1.1 - 0.8)
        view.position.set(x, at.y - high)
        view.scale.set(facing * size, size)
        // It comes nose first, and has a look round.
        view.rotation =
          (look === "pike" ? -facing * 1.1 : 0) + Math.sin(time * 0.3) * 0.1
      }
    }

    /** Everybody aboard is on duty, and dressed for it. */
    const dress = (run: Run, { boat }: AnglerKnack, alpha: number) => {
      jaws.clear()
      const isCrew = hasFind(run, "bosunsWhistle")
      for (const [i, hat] of hats.entries()) {
        const load = boat[i]
        const body = load && bodyOf(run, load)
        hat.visible = isCrew && !!body
        if (!body) continue
        const { x, y } = placeOf(body, alpha)
        // A boot and a helmet have no teeth. They don't need any.
        if (load.snap && (load.look === "foe" || load.look === "pike")) {
          const middle = { x, y: y - body.height / 2 }
          drawJaws(jaws, middle, load.snap)
        }
        // On the side of its head, where the next one doesn't sit on it.
        const aside = load.look === "foe" ? 0 : -run.hero.facing * 8
        hat.position.set(x + aside, y - body.height + 6)
        const jolt = load.snap ? 0.3 : 0
        hat.rotation = Math.sin(time * 0.13 + i) * 0.08 - 0.12 - jolt
        hat.scale.set(load.look === "foe" ? 0.9 : 0.72)
      }
    }

    const drawCords = (run: Run, state: AnglerKnack, alpha: number) => {
      const at = placeOf(run.hero, alpha)
      cords.clear()
      strings.clear()
      if (hasFind(run, "homesickString")) {
        for (const toss of state.tosses) {
          const body = bodyOf(run, toss)
          if (!body) continue
          const to = placeOf(body, alpha)
          const sag = toss.home ? -8 : 46
          const over = { x: at.x, y: at.y - 122 }
          const end = { x: to.x, y: to.y - body.height / 2 }
          drawCord(strings, over, end, sag, STRING)
        }
      }
      const { hook, phase } = state
      worm.visible = !!hook && (phase === "hook" || phase === "reel")
      if (!hook || !worm.visible) return
      const hand = handOf({ ...run.hero, ...at })
      const isTaut = phase === "reel"
      drawCord(cords, hand, hook, isTaut ? 0 : 26, ROPE)
      worm.position.set(hook.x, hook.y)
      const { facing } = run.hero
      worm.scale.x = facing
      const way = Math.atan2(hook.y - hand.y, Math.abs(hook.x - hand.x) || 1)
      const wriggle = isTaut ? 0.12 : 0.3
      worm.rotation = facing * way + Math.sin(time * 0.8) * wriggle
    }

    const clear = () => {
      for (const { streaks } of trails.values()) {
        streaks.view.destroy({ children: true })
      }
      trails.clear()
    }

    const drawThings = (run: Run, state: AnglerKnack, alpha: number) => {
      const there = new Set<Body>()
      for (const [i, load] of [...state.boat, ...state.tosses].entries()) {
        if (load.look === "foe") continue
        const { body } = load
        there.add(body)
        let picture = pictures.get(body)
        if (!picture) {
          picture = createPart(MOAT_GLASS[load.look]).view
          pictures.set(body, picture)
          things.addChild(picture)
        }
        const { x, y } = placeOf(body, alpha)
        const isFlying = i >= state.boat.length
        // What is on top is what counts, so it is the largest.
        const isTop = i === state.boat.length - 1
        // A pike that has eaten is round, and a helmet that was hit sits askew.
        const isFull = load.isSpent && load.look === "pike"
        const askew = load.isSpent && load.look === "helmet" ? 0.55 : 0
        const size =
          (isTop ? TOP_SIZE : isFlying ? sizeOf(load) : 1) * (isFull ? 1.35 : 1)
        const had = picture.scale.y
        picture.scale.y = had + (size - had) * 0.25
        picture.position.set(x, y - body.height / 2)
        const way = isFlying ? Math.sign(body.vx) || 1 : run.hero.facing
        picture.scale.x = (way * picture.scale.y) / (isFull ? 1.35 : 1)
        picture.rotation = !isFlying
          ? load.snap
            ? biteTurn(load.look, load.snap, way)
            : Math.sin(load.steps * 0.13 + i) * 0.12 - askew * way
          : load.look === "pike"
            ? Math.atan2(body.vy * way, Math.abs(body.vx)) * 0.9
            : load.steps * SPIN * way
      }
      for (const [body, picture] of pictures) {
        if (there.has(body)) continue
        picture.destroy({ children: true })
        pictures.delete(body)
      }
    }

    return {
      hides,
      behind: new Container({ children: [flying, strings] }),
      before: new Container({
        children: [afloat, pool, cords, peeking, things, ...hats, jaws, worm],
      }),
      gauge: turned,
      step(run) {
        const state = run.hero.knack
        if (state?.of !== "angler") return
        feel(run, sparks)
        for (const event of run.events) {
          if (event.type === "room") clear()
          if (event.type !== "knack" || event.what !== "turn") continue
          turning = 12
          // With more on the boat it is that which is turned.
          if (state.boat.length < 2) showing = SHOWN_FOR
        }
        if (run.step !== lastStep) follow(run, state)
        isStill = run.step === lastStep || run.freeze > 0
        lastStep = run.step
        time += 1
        if (state.phase === "reel" && time % 3 === 0) {
          const { x, y, facing } = run.hero
          sparks.burst(
            { x: x - facing * 20, y: y - 4 },
            { count: 4, colors: SPLASH, vy: -7, speed: 6, size: 18 },
          )
        }
        turning = Math.max(0, turning - 1)
        showing = state.phase === "dive" ? 0 : Math.max(0, showing - 1)
        gauge.step(state)
      },
      draw(run, alpha) {
        const state = run.hero.knack
        if (state?.of !== "angler") return
        const part = isStill ? 1 : alpha
        pool.clear()
        const at = placeOf(run.hero, part)
        if (state.phase === "fish") drawPool(pool, run, state, at)
        else if (showing > 0) drawPuddle(pool, at, run.hero.facing, showing)
        peek(run, state, at)
        const isUnder = hides(run)
        afloat.visible = isUnder
        if (isUnder) {
          const { facing } = run.hero
          drawWake(pool, at, facing, time)
          afloat.position.set(at.x, at.y + AFLOAT.y + Math.sin(time * 0.45) * 2)
          afloat.scale.set(facing * AFLOAT.scale, AFLOAT.scale)
          afloat.rotation = facing * (Math.sin(time * 0.45 - 0.8) * 0.05 - 0.06)
        }
        drawThings(run, state, part)
        dress(run, state, part)
        drawCords(run, state, part)
        for (const { streaks } of trails.values()) streaks.draw(part)
        gauge.draw(state)
        turned.y = -Math.sin((turning / 12) * Math.PI) * 7
      },
    }
  },
}
