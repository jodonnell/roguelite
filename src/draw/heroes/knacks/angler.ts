import { Container, Graphics } from "pixi.js"
import {
  type AnglerKnack,
  BITE_STEPS,
  CARRY_STEPS,
  MOST_ON_BOAT,
} from "@/src/sim/heroes/knacks/angler"
import { bodyOf, type Load, type Toss } from "@/src/sim/heroes/knacks/boat/load"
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
import { MOAT_GLASS } from "./moat"

const GOLD = "#ffc83a"
const AQUA = "#1fb4c4"
const FOAM = "#c8fbff"
const DEEP = "#164a78"
const ROPE = "#e8cf9a"
const DARK = "#4a4458"
const SPLASH = [AQUA, FOAM, "#7ae4ee", "#ffffff"]
const FLYING: StreakLook = { colors: SPLASH, taper: 0.5, width: 0.7 }

/** Where the hand holds the line, and how high over the floor. */
const HAND = { x: 62, y: 92 }
const SLOT_APART = 32
const SLOT_SIZE = 13
const SPIN = 0.24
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
        .fill({ color: load ? "#24508a" : INK, alpha: load ? 1 : 0.75 })
        .stroke({ color: load ? FOAM : DARK, width: 3.5 })
      if (load?.look !== "foe") return
      // A foe has two eyes, and only so much patience.
      const left = 1 - load.steps / CARRY_STEPS
      const from = -Math.PI / 2
      drawing
        .circle(place - 4.5, -10, 3)
        .circle(place + 4.5, -10, 3)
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
    draw({ boat, bite }: AnglerKnack) {
      dial.clear()
      for (const [i, { place, signs, spring }] of slots.entries()) {
        const load = boat[i]
        drawSlot(load, place)(dial)
        for (const { look, sign } of signs) {
          sign.visible = load?.look === look
          sign.scale.set(0.32 * Math.max(0.4, spring.now()))
        }
      }
      const near = 1 - bite / BITE_STEPS
      dial.roundRect(-47, 14, 94, 10, 4).fill(INK)
      if (near > 0) dial.rect(-44, 17, 88 * near, 4).fill(AQUA)
    },
  }
}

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
        sparks.ring({ x, y: y - 20 }, 70, [FOAM, AQUA])
        break
      case "hop":
        sparks.burst({ x, y }, { count: 6, colors: SPLASH, vy: -4, speed: 6 })
        break
      case "crash":
        sparks.ring({ x, y: y - 20 }, 105, [GOLD, ...SPLASH])
        sparks.crack(
          { x, y: y - 20 },
          { reach: 100, colors: [FOAM, "#ffffff"] },
        )
        sparks.burst(
          { x, y: y - 10 },
          { count: 18, colors: SPLASH, vy: -9, speed: 12, inFront: 6 },
        )
        break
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
  pictures: [boat, ...Object.values(MOAT_GLASS)],
  create(sparks) {
    const pool = new Graphics()
    const afloat = createPart(boat).view
    afloat.visible = false
    let time = 0
    const things = new Container()
    const flying = new Container()
    /** Each thing has a picture for as long as it is there. */
    const pictures = new Map<Body, Container>()
    /** Whatever flies leaves light behind. */
    const trails = new Map<Toss, Trail>()
    const gauge = createGauge()
    const shaken = new Container({ children: [gauge.view] })
    let shaking = 0
    let lastStep = -1
    let isStill = false

    const trail = (run: Run, toss: Toss) => {
      const body = bodyOf(run, toss)
      if (!body) return
      let mine = trails.get(toss)
      if (!mine) {
        mine = { streaks: createStreaks(), gone: 0 }
        mine.streaks.begin(FLYING)
        trails.set(toss, mine)
        flying.addChild(mine.streaks.view)
      }
      // Across the way that it flies, and ending behind it.
      const [vx, vy] = [body.x - body.wasX, body.y - body.wasY]
      const far = Math.hypot(vx, vy) || 1
      const half = body.height * 0.42
      const middle = { x: body.x - vx, y: body.y - vy - body.height / 2 }
      const [across, down] = [(-vy / far) * half, (vx / far) * half]
      mine.streaks.add({
        outer: { x: middle.x + across, y: middle.y + down },
        inner: { x: middle.x - across, y: middle.y - down },
      })
    }

    const follow = (run: Run, { tosses }: AnglerKnack) => {
      for (const toss of tosses) trail(run, toss)
      for (const [toss, mine] of trails) {
        mine.streaks.step()
        if (!tosses.includes(toss)) mine.gone += 1
        if (mine.gone < TRAIL_STEPS) continue
        mine.streaks.view.destroy({ children: true })
        trails.delete(toss)
      }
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
        picture.position.set(x, y - body.height / 2)
        const way = isFlying ? Math.sign(body.vx) || 1 : run.hero.facing
        picture.scale.x = way
        picture.rotation = !isFlying
          ? Math.sin(load.steps * 0.13 + i) * 0.12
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
      behind: flying,
      before: new Container({ children: [afloat, pool, things] }),
      gauge: shaken,
      step(run) {
        const state = run.hero.knack
        if (state?.of !== "angler") return
        feel(run, sparks)
        for (const event of run.events) {
          if (event.type === "room") clear()
          if (event.type === "knack" && event.what === "full") shaking = 12
        }
        if (run.step !== lastStep) follow(run, state)
        isStill = run.step === lastStep || run.freeze > 0
        lastStep = run.step
        time += 1
        shaking = Math.max(0, shaking - 1)
        gauge.step(state)
      },
      draw(run, alpha) {
        const state = run.hero.knack
        if (state?.of !== "angler") return
        const part = isStill ? 1 : alpha
        pool.clear()
        const at = placeOf(run.hero, part)
        if (state.phase === "fish") drawPool(pool, run, state, at)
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
        for (const { streaks } of trails.values()) streaks.draw(part)
        gauge.draw(state)
        shaken.x = Math.sin(shaking * 1.7) * shaking * 0.4
      },
    }
  },
}
