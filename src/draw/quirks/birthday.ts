import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { BANG_REACH, type Present, TICKS_FOR } from "@/src/sim/quirks/birthday"
import { isDart } from "@/src/sim/spells/paperDart"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../between"
import { disc } from "../foes/pieces"
import { line } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import { createSquash } from "../squash"
import { box } from "../things/shapes"
import type { QuirkLook } from "./look"

const DANGER = "#ff4a2e"
type Wrap = Readonly<{ paper: string; deep: string; high: string; bow: string }>
/** Nothing red, and nothing that looks like gold to be picked up. */
const WRAPS: readonly Wrap[] = [
  { paper: "#22aaa2", deep: "#1c4a80", high: "#d0fff0", bow: "#ffd98a" },
  { paper: "#9a55dc", deep: "#4a2a8c", high: "#ffe0ff", bow: "#a8f4e0" },
  { paper: "#ee74a8", deep: "#7a3078", high: "#ffe8dc", bow: "#fff2c8" },
]

/** A box with its feet at 0, 0, and a lid that sits a little askew. */
const packetOf = ({ paper, deep, high, bow }: Wrap): Glass => [
  {
    points: box(-21, -32, 42, 32),
    colors: [paper],
    isSharp: true,
    outer: 5,
    light: 1.1,
    painted: {
      deep,
      high,
      round: 12,
      strokes: [
        line([-14, -22, -14, -20], 5, { paint: "light" }),
        line([13, -12, 13, -10], 5, { paint: "light" }),
      ],
    },
  },
  {
    points: box(-5, -32, 10, 32),
    colors: [bow],
    isSharp: true,
    outer: 2.5,
    light: 1.2,
  },
]
const lidOf = ({ paper, deep, high, bow }: Wrap): Glass => [
  {
    points: [-3, -10, -10, -27, -24, -24, -22, -12],
    colors: [bow],
    outer: 4,
    light: 1.2,
    painted: { deep, high: "#ffffff", round: 6 },
  },
  {
    points: [3, -10, 9, -28, 24, -26, 22, -12],
    colors: [bow],
    outer: 4,
    light: 1.2,
    painted: { deep, high: "#ffffff", round: 6 },
  },
  {
    points: [-26, -12, 26, -13, 25, 1, -25, 2],
    colors: [paper],
    isSharp: true,
    outer: 4.5,
    light: 1.2,
    painted: { deep, high, round: 7 },
  },
  disc(0, -13, 7, 6, bow, { outer: 3.5, light: 1.3 }),
]

/** Its brim is at 0, 0, and it is held on by a string that nobody sees. */
const hatOf = (paper: string, stripe: `#${string}`, deep: string): Glass => [
  {
    points: [-17, 2, 0, -45, 17, 2, 0, 6],
    colors: [paper],
    isSharp: true,
    outer: 4.5,
    light: 1.15,
    painted: {
      deep,
      high: "#ffe8c0",
      round: 6,
      strokes: [
        line([-13, -8, 15, -2], 7, {
          paint: stripe,
          strength: 1,
        }),
        line([-8, -23, 9, -18], 6, {
          paint: stripe,
          strength: 1,
        }),
      ],
    },
  },
  disc(0, -45, 8, 8, "#fff2c8", { outer: 3.5, light: 1.3 }),
]
const HATS = [
  hatOf("#1fa8a0", "#ffe28a", "#1c4a80"),
  hatOf("#9a4ae0", "#8ff0d8", "#4a2a8c"),
  hatOf("#f06aa8", "#fff2c8", "#7a3078"),
]
const packets = WRAPS.map(packetOf)
const lids = WRAPS.map(lidOf)
/** One of them: its box, and the lid that lies over that. */
export const present: readonly Glass[] = [packets[1], lids[1]]
const PAPER = WRAPS.flatMap(({ paper, bow }) => [paper, bow])

/** A hat sits a little into whoever wears it, and not straight. */
const SITS = 9
const HAT_ASKEW = 0.2
/** In a wind-up it slips to the side, so that the sign over the foe is seen. */
const SLIPS = 1.15
const SLIPS_BY = 0.2

const createPacket = (id: number) => {
  const kind = id % WRAPS.length
  const halo = createHalo(packets[kind])
  halo.tint = DANGER
  halo.alpha = 0
  const lid = createPart(lids[kind]).view
  const view = new Container({
    children: [halo, createPart(packets[kind]).view, lid],
  })
  const squash = createSquash()
  return { view, halo, lid, squash, wasGrounded: false }
}

export const birthday: QuirkLook = ({ burst, shout, glow, ring }) => {
  preloadGlass([...packets, ...lids, ...HATS])
  const reach = new Graphics()
  const boxes = new Container()
  const hats = new Container()
  const own = createPart(HATS[1]).view
  const behind = new Container<Container>({ children: [reach] })
  const before = new Container<Container>({ children: [hats, boxes, own] })
  const shown = new Map<number, ReturnType<typeof createPacket>>()
  const worn = new Map<Foe, { hat: Container; slipped: number }>()

  const wrap = ({ odd, freeze }: Run) => {
    const presents = odd.presents ?? []
    const ids = new Set(presents.map(({ id }) => id))
    for (const [id, { view }] of shown) {
      if (ids.has(id)) continue
      view.destroy({ children: true })
      shown.delete(id)
    }
    for (const { id, isGrounded } of presents) {
      let one = shown.get(id)
      if (!one) {
        one = createPacket(id)
        boxes.addChild(one.view)
        shown.set(id, one)
      }
      if (isGrounded && !one.wasGrounded) one.squash.hit(-0.25)
      one.wasGrounded = isGrounded
      if (freeze === 0) one.squash.step()
    }
  }
  /** All are invited, also those who come later. A crown is hat enough. */
  const invite = ({ rooms, at }: Run) => {
    const guests = rooms[at].foes.filter(({ reign }) => !reign)
    for (const [foe, { hat }] of worn) {
      if (guests.includes(foe)) continue
      if (foe.health <= 0) {
        burst(hat, { count: 5, colors: PAPER, speed: 5, vy: -5, size: 18 })
      }
      hat.destroy({ children: true })
      worn.delete(foe)
    }
    for (const foe of guests) {
      if (worn.has(foe)) continue
      const hat = createPart(HATS[foe.id % HATS.length]).view
      hats.addChild(hat)
      worn.set(foe, { hat, slipped: 0 })
    }
  }

  /** How soon it goes bang: 1 is now. It is 0 for all that is kind. */
  const dangerOf = ({ holds, ticks }: Present) =>
    holds === "bang" && ticks > 0 ? 1 - ticks / TICKS_FOR.bang : 0

  return {
    behind,
    before,
    step(run, time) {
      for (const event of run.events) {
        if (event.type === "unwraps") {
          burst(event, { count: 4, colors: PAPER, speed: 4, vy: -4, size: 14 })
          if (event.holds === "bang")
            shout(
              "tick tick",
              { x: event.x, y: event.y - 74 },
              { size: 30, color: "#ffb0a0" },
            )
        }
        if (event.type !== "opened") continue
        const isBang = event.holds === "bang"
        const how = { count: isBang ? 34 : 18, colors: PAPER, vy: -7 }
        burst(event, { ...how, speed: isBang ? 15 : 8, size: 21, life: 55 })
        glow(
          event,
          isBang ? BANG_REACH * 1.4 : 110,
          isBang ? "#ff9a4a" : "#ffe9a8",
        )
        if (!isBang) continue
        ring(event, BANG_REACH, ["#ff6a3a", "#ffe28a"])
        shout("SURPRISE!", { x: event.x, y: event.y - 60 }, { size: 54 })
      }
      wrap(run)
      invite(run)
      for (const [{ mood }, one] of worn)
        one.slipped += (Number(mood === "windup") - one.slipped) * SLIPS_BY
      if (run.freeze > 0) return
      for (const one of run.odd.presents ?? []) {
        if (dangerOf(one) === 0 || Math.floor(time) % 3) continue
        burst(
          { x: one.x + 4, y: one.y - 62 },
          {
            count: 2,
            colors: ["#ff6a3a", "#ffe28a"],
            vy: -3,
            speed: 3,
            size: 12,
            life: 16,
          },
        )
      }
    },
    draw(run, alpha, { crown }, time) {
      const { odd, hero } = run
      own.visible = !isDart(run)
      own.position.set(crown.x, crown.y + SITS)
      own.rotation = crown.turn - hero.facing * HAT_ASKEW
      for (const [foe, { hat, slipped }] of worn) {
        const { x, y } = placeOf(foe, alpha)
        const side = foe.id % 2 ? 1 : -1
        // They all look forward to the cake.
        const nods = Math.sin(time * 0.09 + foe.id * 2) * 0.07
        hat.position.set(
          x + side * slipped * foe.width * 0.4,
          y - foe.height + SITS + slipped * 6,
        )
        hat.rotation =
          side * (HAT_ASKEW * 0.7 + slipped * SLIPS) + nods + foe.vx * 0.015
        hat.visible = !foe.rises
      }
      reach.clear()
      for (const one of odd.presents ?? []) {
        const part = shown.get(one.id)
        if (!part) continue
        const { x, y } = placeOf(one, alpha)
        const { ticks, isGrounded, vx } = one
        const danger = dangerOf(one)
        const isOpening = ticks > 0
        const shakes = isOpening ? 2 + danger * 4 : 0
        const swells = 1 + danger * 0.28
        const tall = part.squash.scale()
        part.view.position.set(x + Math.sin(time * 1.9) * shakes, y)
        part.view.scale.set(swells / tall, swells * tall)
        part.view.rotation = isGrounded ? 0 : vx * 0.012
        // What is in it wants to get out.
        const lifts = isOpening ? Math.abs(Math.sin(time * 0.7)) : 0
        part.lid.y = -31 - lifts * (6 + danger * 5)
        part.lid.rotation =
          -0.05 + (isOpening ? Math.sin(time * 0.9) * 0.16 : 0)
        part.halo.alpha = danger > 0 ? 0.55 + danger * 0.45 : 0
        if (danger === 0) continue
        reach
          .circle(x, y - 23, BANG_REACH)
          .fill({ color: DANGER, alpha: 0.04 + danger * 0.1 })
          .stroke({ color: DANGER, width: 4, alpha: 0.35 + danger * 0.6 })
      }
    },
  }
}
