import { Container } from "pixi.js"
import { CELL, cellAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { mix } from "../between"
import { disc, NIGHT } from "../foes/pieces"
import { along, line, ring, wash } from "../glass/brush"
import { EYE_LIGHT, lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import { createSquash } from "../squash"
import type { QuirkLook } from "./look"

/*
 * Three mice who march behind their ringer, on the very way that it went: where it
 * jumped, they jump. Each looks to the right, with its feet at 0, 0.
 */

const FUR = { deep: "#8a5a6a", high: "#ffe8c0", depth: 0.45 }
const BRASS = "#e2a83c"
const GILT = { deep: "#7a3a48", high: "#fff0a8" }
const COAT = "#2f8f94"
const CLOTH = { deep: "#1c4a7a", high: "#a8f0dc", depth: 0.6 }

const ear = (x: number, y: number, r: number, fur: string): Shape =>
  disc(x, y, r, r, fur, {
    outer: 4,
    painted: {
      ...FUR,
      round: 8,
      strokes: [wash([x, y - 2, x + 1, y + 3], r * 0.9, 0.7, "#e59a8c")],
    },
  })

/** A nose ahead of all else, and a hat with a plume that is too large. */
const headOf = (fur: string, plume: string): Glass => [
  ear(-17, -10, 16, fur),
  {
    points: [-19, 2, -15, -13, -1, -18, 13, -11, 28, 1, 26, 7, 8, 13, -11, 13],
    colors: [fur],
    outer: 4.5,
    painted: {
      ...FUR,
      round: 15,
      strokes: [
        line([13, 4, 24, 3], 1.6, { strength: 0.5 }),
        line([12, 7, 22, 10], 1.6, { strength: 0.5 }),
      ],
    },
  },
  ear(-9, -4, 14, fur),
  disc(28, 2, 4.4, 4, "#e59a8c", { outer: 2.5, light: 1.2 }),
  ...lampEye(
    {
      x: 10,
      y: -4,
      size: 5,
      inward: 1,
      color: EYE_LIGHT,
      high: "#fff8c0",
      dark: NIGHT,
      pupil: NIGHT,
    },
    "calm",
  ),
  {
    points: [-3, -36, -15, -48, -9, -60, 3, -56, 6, -46, 3, -36],
    colors: [plume],
    outer: 3.5,
    light: 1.15,
    painted: { deep: "#8a6ab0", high: "#fffbe0", round: 7 },
  },
  {
    points: [-11, -19, -13, -38, 11, -38, 11, -17, 18, -13, 6, -14],
    colors: [COAT],
    isSharp: true,
    outer: 4,
    painted: {
      ...CLOTH,
      round: 8,
      strokes: [line([-12, -24, 11, -22], 4, { paint: "#ffd768" })],
    },
  },
]

const bodyOf = (coat: string): Glass => [
  {
    points: [-15, -9, -17, -24, -9, -38, 6, -39, 15, -27, 15, -11, 0, -5],
    colors: [coat],
    outer: 4.5,
    painted: {
      ...CLOTH,
      round: 14,
      strokes: along([5, -35, 9, -22, 7, -10], 3, (x, y) =>
        line(ring(x, y, 1.6), 2.4, { paint: "#ffe28a", strength: 1 }),
      ),
    },
  },
]
const foot: Glass = [
  {
    points: [-6, -9, 4, -10, 13, -3, 12, 1, -6, 1],
    colors: ["#d99a80"],
    outer: 3.5,
    painted: { ...FUR, round: 6 },
  },
]
/** It is hung up at its left end, and curls. */
const tail: Glass = [
  {
    points: [
      2, -3, -14, 3, -27, -4, -30, -17, -24, -20, -23, -8, -13, -3, 2, -9,
    ],
    colors: ["#d99a80"],
    outer: 3,
    painted: { ...FUR, round: 4 },
  },
]

/** The mouth of a horn: a plate that is seen a little from the side. */
const mouth = (x: number, y: number, a: number, b: number): Glass => [
  disc(x, y, a, b, BRASS, {
    outer: 4.5,
    light: 1.15,
    painted: { ...GILT, round: 6 },
  }),
  disc(x + 1, y, a * 0.6, b * 0.62, "#7a4638", {
    outer: 2,
    light: 0.75,
    painted: { deep: "#3a1a4a", high: "#e2a83c", round: 8 },
  }),
]
/** It goes once around the mouse, and has its mouth high over the hat. */
const tuba: Glass = [
  {
    points: [
      18, 8, 4, 20, -15, 14, -23, -5, -22, -40, -32, -58, -4, -66, -9, -44, -10,
      -8, -4, 4, 4, 4, 12, -3, 16, -16, 24, -14,
    ],
    colors: [BRASS],
    outer: 4.5,
    light: 1.05,
    cut: (_, y) => (y < -34 ? 0 : y < 2 ? 1 : 2),
    painted: {
      ...GILT,
      round: 8,
      strokes: [line([-17, -38, -17, -4, -8, 11], 3, { paint: "light" })],
    },
  },
  ...mouth(-19, -64, 27, 13),
]
const cornet: Glass = [
  {
    points: [-6, -4, 22, -5, 38, -17, 42, 15, 22, 4, -6, 3],
    colors: [BRASS],
    outer: 4,
    light: 1.1,
    painted: { ...GILT, round: 7 },
  },
  disc(11, 5, 9, 7, BRASS, {
    outer: 3.5,
    painted: { ...GILT, round: 5 },
  }),
  ...mouth(41, -1, 8, 18),
]
/** Larger than whoever has to carry it. */
const drum: Glass = [
  disc(0, 0, 27, 29, BRASS, { outer: 5, painted: { ...GILT, round: 8 } }),
  disc(2, 0, 20, 22, "#f2e6c8", {
    outer: 3,
    light: 1.1,
    painted: {
      deep: "#8a78b0",
      high: "#fffbe8",
      round: 16,
      strokes: [line(ring(2, 0, 9, 10), 2.6, { paint: "#2f8f94" })],
    },
  }),
]
/** It is held at 0, 0, and points up. */
const stick: Glass = [
  {
    points: [-3, 4, -2, -26, 3, -26, 3, 4],
    colors: ["#a8683f"],
    isSharp: true,
    outer: 3,
  },
  disc(0, -30, 8, 8, "#f2e6c8", { outer: 3.5, light: 1.15 }),
]

type Kind = Readonly<{
  fur: string
  plume: string
  size: number
  horn: Glass
  at: readonly [number, number]
  /** Whether it is hit, and not blown. */
  isHit?: true
}>
const MICE: readonly Kind[] = [
  { fur: "#e0ae70", plume: "#fff2c8", size: 1.1, horn: cornet, at: [27, -40] },
  { fur: "#d8c4c8", plume: "#ffd98a", size: 1.26, horn: tuba, at: [2, -24] },
  {
    fur: "#f4dcae",
    plume: "#cfe0ff",
    size: 0.94,
    horn: drum,
    at: [21, -25],
    isHit: true,
  },
]

const SPACING = [98, 176, 250]
/** They keep up, and run if they have to. */
const WALKS = 13
const CATCHES_UP = 0.12
/** So much of the way they know by heart. */
const KEPT = 700

type Place = { x: number; y: number; far: number; isGround: boolean }

/** The way that a ringer would have come, along the floor behind it. */
const wayBehind = ({ hero, rooms, at }: Run): Place[] => {
  const { grid } = rooms[at]
  const row = Math.floor((hero.y - 1) / CELL)
  const isFree = (x: number) => {
    const column = Math.floor(x / CELL)
    const isInside = column >= 0 && column < grid[0].length
    const under = cellAt(grid, column, row + 1)
    return (
      isInside && cellAt(grid, column, row) === "empty" && under === "solid"
    )
  }
  const here = { x: hero.x, y: hero.y, far: 0, isGround: true }
  const way = [here]
  if (!hero.isGrounded) return way
  for (let gone = 10; gone <= SPACING[2]; gone += 10) {
    const x = hero.x - hero.facing * gone
    if (!isFree(x - hero.facing * 24)) break
    way.unshift({ ...here, x, far: -gone })
  }
  return way
}

/** Where one is that has come so far. */
const placeAt = (way: readonly Place[], far: number): Place => {
  const next = way.findIndex((one) => one.far >= far)
  if (next <= 0) return next === 0 ? way[0] : way[way.length - 1]
  const [a, b] = [way[next - 1], way[next]]
  const part = (far - a.far) / Math.max(0.001, b.far - a.far)
  return { ...b, x: mix(a.x, b.x, part), y: mix(a.y, b.y, part), far }
}

const createMouse = ({ fur, plume, size, horn, at, isHit }: Kind) => {
  const feet = [createPart(foot).view, createPart(foot).view]
  const head = createPart(headOf(fur, plume)).view
  const brass = createPart(horn).view
  const back = createPart(tail).view
  const mallet = createPart(stick).view
  mallet.visible = !!isHit
  const upper = new Container({
    children: [back, createPart(bodyOf(COAT)).view, head, brass, mallet],
  })
  const view = new Container({ children: [feet[0], upper, feet[1]] })
  back.position.set(-13, -14)
  head.position.set(3, -46)
  brass.position.set(...at)
  mallet.position.set(14, -36)
  const puff = createSquash()
  let was = { x: 0, y: 0 }
  let now = was
  let facing = 1
  let stride = 0
  let sadness = 0
  let sinceNote = 100

  return {
    view,
    isHit,
    now: () => now,
    play(force: number) {
      puff.hit(force)
      sinceNote = 0
    },
    sadden() {
      sadness = 1
    },
    step({ x, y }: Place, isNew: boolean, lookTo: number) {
      was = isNew ? { x, y } : now
      now = { x, y }
      const by = x - was.x
      if (Math.abs(by) > 0.5) facing = by < 0 ? -1 : 1
      else if (isNew) facing = lookTo
      stride += Math.hypot(by, y - was.y) * 0.085
      sadness = Math.max(0, sadness - 0.009)
      sinceNote += 1
      puff.step()
    },
    draw(alpha: number, time: number) {
      const x = mix(was.x, now.x, alpha)
      const y = mix(was.y, now.y, alpha)
      const rises = now.y - was.y
      const isWalking = Math.abs(now.x - was.x) > 0.5
      const swing = isWalking ? Math.sin(stride) : 0
      const blown = puff.scale()
      view.position.set(x, y)
      view.scale.set(size * facing, size)
      upper.y = isWalking ? -Math.abs(Math.cos(stride)) * 5 : 0
      upper.rotation =
        Math.max(-0.3, Math.min(0.3, rises * 0.025)) + swing * 0.04
      upper.scale.y = 1 + Math.sin(time * 0.05 + size * 9) * 0.015
      head.rotation = sadness * 0.4 + (blown - 1) * 0.5
      brass.scale.set(2 - blown, isHit ? 2 - blown : blown)
      brass.rotation = isHit
        ? 0
        : sadness * 0.5 - (sinceNote < 14 ? 0.16 * (1 - sinceNote / 14) : 0)
      mallet.rotation =
        sinceNote < 12 ? 1.25 * (1 - sinceNote / 12) : -0.35 + swing * 0.12
      back.rotation = Math.sin(time * 0.06 + size * 5) * 0.16 + swing * 0.2
      feet.forEach((one, i) => {
        const turn = stride + i * Math.PI
        one.position.set(
          -5 + i * 9 + (isWalking ? Math.sin(turn) * 9 : 0),
          isWalking ? -Math.max(0, Math.cos(turn)) * 8 : 0,
        )
      })
    },
  }
}

const NOTES = ["#ffe28a", "#8fe8d8", "#fff6d8"]

export const brassBand: QuirkLook = ({ burst, shout }) => {
  preloadGlass([foot, tail, stick, tuba, cornet, drum])
  const mice = MICE.map(createMouse)
  const [small, large, last] = mice
  const behind = new Container({
    // The first of them walks before the others.
    children: mice.map(({ view }) => view).reverse(),
  })
  let way: Place[] = []
  let far = SPACING.map((one) => -one)
  let at = -1

  /** Splinters of sound fly out of a horn, and the more the prouder it is. */
  const blow = (mouse: (typeof mice)[number], count: number, high = 70) => {
    const { x, y } = mouse.now()
    burst(
      { x, y: y - high },
      {
        count,
        colors: NOTES,
        vy: -3,
        speed: 2.6,
        size: 13,
        gravity: -0.02,
        life: 30,
      },
    )
  }
  const listen = ({ events }: Run) => {
    for (const event of events) {
      if (event.type !== "band") continue
      const { plays } = event
      if (plays === "oom") {
        large.play(0.16)
        last.play(0.1)
      }
      if (plays === "pah") small.play(0.12)
      if (plays === "tune") {
        small.play(0.24)
        last.play(0.14)
        blow(small, 3, 52)
      }
      if (plays === "proud") {
        for (const one of mice) one.play(0.32)
        blow(small, 6, 52)
        blow(large, 8, 100)
      }
      if (plays === "sorry") {
        for (const one of mice) one.sadden()
        large.play(-0.25)
      }
      if (plays === "bored") {
        large.play(0.3)
        const { x, y } = large.now()
        shout("…pfft.", { x, y: y - 110 }, { size: 28 })
      }
    }
  }

  return {
    behind,
    step(run) {
      const { hero, freeze } = run
      const isNew =
        at !== run.at || run.events.some(({ type }) => type === "room")
      at = run.at
      if (isNew) {
        way = wayBehind(run)
        far = SPACING.map((one) => Math.max(-one, way[0].far))
      }
      listen(run)
      if (freeze > 0 && !isNew) return
      const end = way[way.length - 1]
      const by = Math.hypot(hero.x - end.x, hero.y - end.y)
      if (by > 0.5) {
        way.push({
          x: hero.x,
          y: hero.y,
          far: end.far + by,
          isGround: hero.isGrounded,
        })
      } else end.isGround ||= hero.isGrounded
      const whole = way[way.length - 1].far
      way = way.filter((one) => one.far > whole - KEPT)
      mice.forEach((mouse, i) => {
        // Nobody stops in the air: it waits before a jump until that has an end.
        const wanted = way.findLast(
          (one) => one.isGround && one.far <= whole - SPACING[i],
        )
        const gap = (wanted?.far ?? far[i]) - far[i]
        const speed = Math.max(WALKS, gap * CATCHES_UP)
        far[i] = Math.max(
          way[0].far,
          far[i] + Math.min(speed, Math.max(0, gap)),
        )
        mouse.step(placeAt(way, far[i]), isNew, hero.facing)
      })
    },
    draw(_, alpha, __, time) {
      for (const mouse of mice) mouse.draw(alpha, time)
    },
  }
}
