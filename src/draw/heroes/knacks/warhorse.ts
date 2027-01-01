import { Container, Graphics } from "pixi.js"
import {
  isAtFullTilt,
  isGalloping,
  lanceReach,
  MOST_SHOES,
  RUN_UP_STEPS,
  STAMP_REACH,
  type WarhorseKnack,
} from "@/src/sim/heroes/knacks/warhorse"
import { isKicking, KICK_REACH } from "@/src/sim/heroes/styles/warhorse"
import { cutOf } from "../moves"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../../between"
import type { Glass } from "../../glass/paintPart"
import { createPart } from "../../glass/part"
import { createStreaks, type StreakLook } from "../../glass/streaks"
import { INK } from "../../look"
import { createSpring } from "../../spring"
import type { KnackLook } from "./look"
import { createTack, tackPictures } from "./tack"

const GOLD = "#ffcf4a"
const COBALT = "#2f62e0"
const CREAM = "#fff0cc"
const PALE = "#a9c6ff"
const DUST = ["#e8d6b0", "#cbb48c", CREAM]

const shoeOf = (colors: string[], light: number): Glass => [
  {
    points: [
      -11, 22, -22, 6, -20, -13, 0, -24, 20, -13, 22, 6, 11, 22, 4, 16, 11, 2,
      8, -9, 0, -13, -8, -9, -11, 2, -4, 16,
    ],
    colors,
    light,
    cut: (x, y) => (y < -8 ? 0 : x < 0 ? 1 : 2),
  },
]
const SHOE = shoeOf([GOLD, "#ffe07a", "#f0b035"], 1.35)
const NO_SHOE = shoeOf(["#4a4458"], 0.5)
const SHOE_APART = 31
const SHOE_SIZE = 0.66

const PRINT_STEPS = 9

const GALLOPING: StreakLook = {
  colors: [CREAM, PALE, COBALT],
  taper: 0.5,
  width: 0.7,
}
const TILTING: StreakLook = {
  colors: [GOLD, "#ffffff", COBALT, CREAM],
  taper: 0.5,
  width: 1,
}
/** The mane and the hooves leave light behind, so high above the ground. */
const TRAILS = [
  { top: 112, bottom: 78 },
  { top: 40, bottom: 12 },
] as const
/** Each dash of it is so many steps long, and they take turns. */
const DASH_STEPS = 9
const DASH_SHIFT = 4
/** A hoof comes down each time it has got so far. */
const HOOF_EVERY = 72

/** The wave of light that it pushes ahead: where its point is, and how high. */
const WAVE = { tip: 0.98, back: 88, up: 50, middle: 60 }
const WAVE_PANES = 3

/** The panes over the lance and under it, and how far they have opened. */
const drawWave = (
  drawing: Graphics,
  reach: number,
  colors: readonly string[],
  open: number,
  beat: number,
) => {
  for (const side of [-1, 1]) {
    for (let i = WAVE_PANES - 1; i >= 0; i -= 1) {
      const from = i / WAVE_PANES
      const to = (i + 1) / WAVE_PANES
      const at = (part: number, thick: number) => {
        const flutter = Math.sin(beat * 0.9 + part * 5 + side) * 4 * part
        return [
          reach * WAVE.tip - part * (reach - WAVE.back),
          -WAVE.middle +
            side * (6 + part ** 0.75 * WAVE.up * open * thick + flutter * open),
        ]
      }
      const inner = 1 - 0.58 * open
      const pane = [at(from, inner), at(from, 1), at(to, 1), at(to, inner)]
      drawing
        .poly(pane.flat())
        .fill({ color: colors[i % colors.length], alpha: 0.82 })
        .stroke({ color: INK, width: 3, join: "round" })
    }
  }
}

/** Two reins of light over and under the lance close in, and where they meet it gallops. */
const REINS_FROM = 0.3
const drawRunUp = (drawing: Graphics, reach: number, ready: number) => {
  const part = (ready - REINS_FROM) / (1 - REINS_FROM)
  if (part <= 0) return
  const apart = 62 * (1 - part) + 9
  const from = reach * (0.95 - 0.5 * part)
  for (const side of [-1, 1]) {
    const y = -WAVE.middle + side * apart
    drawing
      .poly([from, y - 7, reach * 1.04, y, from, y + 7, from - 22, y])
      .fill({ color: part > 0.75 ? CREAM : PALE, alpha: 0.35 + 0.6 * part })
      .stroke({ color: INK, width: 3, join: "round", alpha: 0.4 + 0.6 * part })
  }
}

export const warhorse: KnackLook = {
  pictures: [SHOE, NO_SHOE, ...tackPictures],
  create(sparks) {
    const trails = TRAILS.map((place) => ({ place, streaks: createStreaks() }))
    const wave = new Graphics()
    const tack = createTack()
    const gauge = new Container()
    const shoes = Array.from({ length: MOST_SHOES }, (_, i) => {
      const worn = createPart(NO_SHOE)
      const shoe = createPart(SHOE)
      const view = new Container({
        children: [worn.view, shoe.view],
        x: (i - (MOST_SHOES - 1) / 2) * SHOE_APART,
        scale: SHOE_SIZE,
      })
      gauge.addChild(view)
      const spring = createSpring(1, { stiffness: 0.3, damping: 0.72 })
      return { view, shoe: shoe.view, spring }
    })
    let left = MOST_SHOES
    /** What a kick leaves in the air where it lands, for a moment. */
    const prints = [-1, 1].map((side) => {
      const one = createPart(SHOE).view
      one.y = side * 25
      return one
    })
    const print = new Container({ children: prints })
    let sinceKick = 100
    let shaking = 0
    let time = 0
    let lastStep = -1
    let isStill = false
    let covered = 0
    /** How far the wave has opened, now and a step ago. */
    let open = 0
    let wasOpen = 0
    let trail: StreakLook | null = null
    let lastX = 0

    const feel = (run: Run) => {
      const { hero } = run
      for (const event of run.events) {
        if (event.type === "room") {
          for (const { streaks } of trails) streaks.clear()
          trail = null
        }
        if (event.type !== "knack") continue
        const feet = { x: hero.x, y: hero.y - 6 }
        const back = -hero.facing
        switch (event.what) {
          case "gallop":
            sparks.burst(feet, {
              count: 14,
              colors: DUST,
              vx: back * 9,
              vy: -6,
              speed: 6,
            })
            sparks.ring({ x: hero.x, y: hero.y - 60 }, 95, [
              CREAM,
              PALE,
              COBALT,
            ])
            break
          case "fullTilt":
            sparks.ring({ x: hero.x, y: hero.y - 60 }, 170, [GOLD, "#ffffff"])
            sparks.glow({ x: hero.x, y: hero.y - 60 }, 190, GOLD)
            break
          case "trample":
            sparks.crack(
              { x: hero.x, y: hero.y + 40 },
              { reach: 120, colors: [CREAM, "#ffffff"] },
            )
            sparks.burst(feet, { count: 10, colors: DUST, vy: 5, speed: 7 })
            break
          case "digIn":
            sparks.burst(feet, {
              count: 10,
              colors: DUST,
              vx: hero.facing * 9,
              vy: -4,
              speed: 5,
            })
            break
          case "stamp":
            for (const side of [-1, 1]) {
              sparks.crack(
                { x: hero.x + side * 30, y: hero.y - 14 },
                {
                  way: side > 0 ? -0.5 : Math.PI + 0.5,
                  reach: STAMP_REACH - 30,
                  colors: [GOLD, CREAM, "#ffffff"],
                  count: 4,
                },
              )
              sparks.dust(
                { x: hero.x + side * 90, y: hero.y - 6 },
                { count: 7, size: 24, speed: 6, vx: side * 5, vy: -3 },
              )
            }
            sparks.glow({ x: hero.x, y: hero.y - 20 }, 210, GOLD)
            break
          // Two heads that meet on the lance: it is seen where.
          case "headsTogether":
            sparks.crack(event, {
              reach: 190,
              colors: [GOLD, CREAM, "#ffffff"],
            })
            sparks.ring(event, 150, [GOLD, "#ffffff", COBALT])
            sparks.glow(event, 230, GOLD)
            sparks.burst(event, {
              count: 20,
              colors: [GOLD, CREAM, PALE],
              vy: -9,
              speed: 11,
            })
            break
          // It was close, and that goes into its iron.
          case "nearMiss":
            sparks.ring({ x: hero.x, y: hero.y - 60 }, 120, [GOLD, CREAM])
            sparks.burst(feet, {
              count: 9,
              colors: [GOLD, "#ffffff"],
              vx: hero.facing * 3,
              vy: -9,
              speed: 5,
            })
            break
          case "off":
            sparks.dust(feet, { count: 10, size: 22, speed: 8 })
            break
          case "turn":
            sparks.dust(feet, { count: 5, size: 14, speed: 4 })
            break
          case "rear":
          case "wheel":
            sparks.burst(feet, {
              count: 12,
              colors: [...DUST, GOLD],
              vx: event.what === "wheel" ? back * -11 : 0,
              vy: -5,
              speed: 7,
            })
            break
          case "skid":
          case "shy":
            sparks.burst(feet, {
              count: event.what === "skid" ? 12 : 7,
              colors: DUST,
              vx: Math.sign(hero.vx) * 7,
              vy: -4,
              speed: 5,
            })
            break
          case "stumble":
            sparks.crack(
              {
                x: hero.x + hero.facing * run.stats.reach * 0.6,
                y: hero.y - 60,
              },
              { reach: 80, colors: [CREAM, "#ffffff"] },
            )
            sparks.burst(feet, { count: 16, colors: DUST, vy: -7, speed: 9 })
            break
          case "noShoe":
            shaking = 12
            break
        }
      }
    }

    const move = (run: Run, state: WarhorseKnack) => {
      const { hero } = run
      time += 1
      shaking = Math.max(0, shaking - 1)
      const isFast = isGalloping(state) && hero.move !== "swing"
      const isTilting = isFast && isAtFullTilt(state)
      // Whoever is on a fork is seen, and is what it pushes ahead.
      const isLaden = state.fork.length > 0
      const aim = isLaden ? 0 : isTilting ? 1 : isFast ? 0.62 : 0
      wasOpen = open
      open += (aim - open) * (aim > open ? 0.3 : 0.5)
      if (open < 0.03) open = 0
      const look = isTilting ? TILTING : isFast ? GALLOPING : null
      for (const [i, { place, streaks }] of trails.entries()) {
        // In dashes: one that goes on and on looks like a rail.
        const isNext = (time + i * DASH_SHIFT) % DASH_STEPS === 0
        if (look && (look !== trail || isNext)) streaks.begin(look)
        if (!look) continue
        streaks.add({
          outer: { x: hero.x, y: hero.y - place.top },
          inner: { x: hero.x, y: hero.y - place.bottom },
        })
      }
      trail = look
      // The run-up is seen by its dust, which is more and more.
      covered += Math.abs(hero.x - lastX)
      lastX = hero.x
      const ready = isFast ? 1 : state.runUp / RUN_UP_STEPS
      if (
        hero.isGrounded &&
        (ready > 0.25 || state.isSliding) &&
        covered > HOOF_EVERY
      ) {
        covered = 0
        sparks.burst(
          { x: hero.x - hero.facing * 20, y: hero.y - 4 },
          {
            count: Math.ceil(ready * 4),
            colors: isTilting ? [...DUST, GOLD] : DUST,
            vx: -hero.facing * 3,
            vy: -4 * ready,
            speed: 3,
            size: 6 + 5 * ready,
          },
        )
      }
      for (const { streaks } of trails) {
        streaks.step()
      }
    }

    return {
      behind: new Container({
        children: [tack.behind, ...trails.map(({ streaks }) => streaks.view)],
      }),
      before: new Container({ children: [wave, tack.before, print] }),
      gauge,
      step(run) {
        const state = run.hero.knack
        if (state?.of !== "warhorse") return
        feel(run)
        tack.hear(run)
        if (run.step !== lastStep) {
          move(run, state)
          tack.move(run, state)
        }
        isStill = run.step === lastStep || run.freeze > 0
        lastStep = run.step
        shoes.forEach(({ spring }, i) => {
          const isNew = i >= left && i < state.shoes
          const isGone = i < left && i >= state.shoes
          if (isNew) spring.kick(0.5)
          if (isGone) spring.kick(-0.4)
          spring.step(1)
        })
        left = state.shoes
        if (!isStill) sinceKick += 1
        if (isKicking(run) && cutOf(run)) sinceKick = 0
        if (sinceKick === 0) {
          const { x, y, facing } = run.hero
          print.position.set(x + facing * (KICK_REACH - 30), y - 62)
          print.rotation = facing * -Math.PI * 0.5
        }
      },
      draw(run, alpha) {
        const { hero, stats } = run
        const { x, y } = placeOf(hero, alpha)
        const state = hero.knack
        if (state?.of === "warhorse") {
          tack.draw(run, state, lanceReach(run), isStill ? 1 : alpha)
        }
        const now = isStill ? open : wasOpen + (open - wasOpen) * alpha
        wave.clear()
        wave.position.set(x, y)
        wave.scale.x = hero.facing
        if (now > 0) {
          const colors =
            trail === TILTING ? [GOLD, "#ffffff", COBALT] : [PALE, CREAM]
          drawWave(wave, stats.reach, colors, now, time)
        }
        if (state?.of === "warhorse" && state.phase === "calm") {
          drawRunUp(wave, lanceReach(run), state.runUp / RUN_UP_STEPS)
        }
        const age = (sinceKick + (isStill ? 0 : alpha)) / PRINT_STEPS
        print.visible = age < 1
        print.scale.set(1.15 + age * 0.5)
        print.alpha = 1 - age ** 2
        for (const { streaks } of trails) streaks.draw(isStill ? 1 : alpha)
        gauge.x = Math.sin(shaking * 1.7) * shaking * 0.4
        shoes.forEach(({ view, shoe, spring }, i) => {
          shoe.visible = i < left
          view.scale.set(SHOE_SIZE * Math.max(0.4, spring.now()))
        })
      },
    }
  },
}
