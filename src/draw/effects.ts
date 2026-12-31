import { BitmapText, Container, type PointData, TextStyle } from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import type { FindName } from "@/src/sim/finds"
import { foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { findLooks } from "./finds/index"
import { foeGlasses } from "./foes/index"
import { createPart } from "./glass/part"
import { createRings } from "./glass/rings"
import { createShards } from "./glass/shards"
import { FONT } from "./stage"

/*
 * What is only there to be felt: splinters, rings of glass, light, numbers and the
 * shaking of the screen. It goes by the game's steps, but nothing in the game depends on it.
 */

type Effects = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: (alpha: number) => void
  /** How far the picture is shaken now. */
  shake: () => { x: number; y: number }
}>

/** A small picture of the find that did something. */
type Pop = { picture: Container; age: number; steps: number }
const POP_SIZE = 0.42
const POP_OVER = 78
const POP_RISES = 34

/** Rings wider than this are followed by others. */
const WIDE_RING = 500

type Finale = Readonly<{
  at: PointData
  colors: readonly string[]
  steps: number
}>

type Tag = { text: BitmapText; vy: number; age: number; isPeck?: boolean }

const TAG_LIFE = 42
const FAR_OUTSIDE = -4000
const SHAKE_FADE = 0.86
const MOST_SHAKE = 34

/** The finale goes on bursting for so long after the last blow. */
const FINALE_STEPS = 54

const WHITE = "#ffffff"
const GOLD = ["#ffd45a", "#fff2b8", "#ffb93a"]
const PAPER = ["#fff8e4", "#ffe2a0", WHITE]
const DUST = ["#cfd6ff", "#9aa6e0"]
const AIR = [WHITE, "#a9d8ff"]
const MINT = ["#aef8ea", "#5ad8d0", "#ffe08a"]
const CREAM = "#fff2c4"
const PRESENT = ["#c89aff", "#ffd95e", "#fff0b0"]
const RAIN = ["#8ad8ff", "#d8f4ff", "#5ab8f0"]
const HURT = ["#ff5a3c", "#ff9a7a", "#c8344a"]
const SOUP = ["#ff8a2a", "#ffc27a", "#9be04a"]

const PECK_SIZE = 48

const SHOT_COLORS = {
  bell: GOLD,
  blot: ["#7a3ff0", "#9a6aff", "#5a2ac8"],
  chip: ["#ffcf4a", "#e39a35"],
  firefly: ["#d9ff7a", "#f4ffd0"],
  groan: ["#5ad8d0", "#2fa8a8", "#aef8ea"],
  knell: GOLD,
  puddle: ["#ff9ab0", "#ff7a2e", "#ffd45a"],
  puff: ["#d8b8e0", "#a88ab8", "#f0dcf4"],
  quaver: ["#d8ecf6", "#7a9cf0", "#ffe08a"],
  squeal: ["#f4c8ff", "#c88af0", "#ffffff"],
  soup: SOUP,
  wave: GOLD,
}

const QUARREL = ["#ffcf4a", "#b45cc0", "#b9d8ec"]

const chance = (from: number, to: number) => from + Math.random() * (to - from)

export const createEffects = (): Effects => {
  const shards = createShards()
  const rings = createRings()
  const popping = new Container()
  const tags = new Container()
  const view = new Container({
    children: [rings.view, shards.view, popping, tags],
  })
  let shown: Tag[] = []
  let pops: Pop[] = []
  let shaking = 0
  let isStill = false
  /** Where the boss fell, and for how many steps it goes on. */
  let finale: Finale | null = null

  const shakeBy = (much: number) => {
    shaking = Math.min(MOST_SHAKE, Math.max(shaking, much))
  }
  /**
   * One for each color and size. Pixi makes a font, and a picture of all its
   * letters, for every new one, and never throws them away.
   */
  const styles = new Map<string, TextStyle>()
  const styleOf = (color: string, size: number) => {
    const key = `${color} ${size}`
    const known = styles.get(key)
    if (known) return known
    const style = new TextStyle({
      fontFamily: FONT,
      fontSize: size,
      fill: color,
      stroke: { color: "#2b2433", width: 7 },
    })
    styles.set(key, style)
    return style
  }
  const { burst } = shards
  const { ring, glow } = rings
  const dust = (at: PointData, count: number, speed: number) =>
    burst(at, { count, colors: DUST, speed, size: 6, gravity: -0.03, life: 22 })
  const tag = (
    x: number,
    y: number,
    words: string,
    color: string,
    size = 38,
  ) => {
    const text = new BitmapText({ text: words, style: styleOf(color, size) })
    text.anchor.set(0.5)
    text.position.set(x + chance(-16, 16), y)
    tags.addChild(text)
    shown.push({ text, vy: -5, age: 0 })
  }

  // Letters are drawn when they are first seen, which takes long: do it far outside.
  tag(FAR_OUTSIDE, 0, "0123456789", WHITE)
  tag(FAR_OUTSIDE, 0, "-0123456789", "#ff8a70")

  /** Many small hits, one after the other, that must not hide what is hit. */
  const showPeck = ({
    x,
    y,
    damage,
  }: Extract<GameEvent, { type: "foeHit" }>) => {
    // One number stands for all of them, and grows.
    for (const one of shown) {
      if (one.isPeck) one.age = Math.max(one.age, TAG_LIFE - 3)
    }
    tag(x, y - 60, String(Math.round(damage)), GOLD[0], PECK_SIZE)
    const peck = shown[shown.length - 1]
    // Each size of its own would need a font of its own.
    peck.text.scale.set((24 + damage * 2.5) / PECK_SIZE)
    peck.isPeck = true
    shakeBy(2)
  }

  const pop = ({ x, y }: PointData, name: FindName) => {
    const { emblem, pops: steps } = findLooks[name]
    if (!steps) return
    const picture = createPart(emblem).view
    // Over whoever it happens to, so that nobody is hidden by it.
    picture.position.set(x, y - POP_OVER)
    picture.scale.set(0)
    popping.addChild(picture)
    pops.push({ picture, age: 0, steps })
  }

  const show = (event: GameEvent, run: Run) => {
    const { x, y } = event
    switch (event.type) {
      case "jump":
      case "land":
        dust(event, 6, 4)
        break
      case "airJump":
        ring(event, 46, AIR)
        burst(event, { count: 6, colors: AIR, vy: 4, speed: 4, size: 8 })
        break
      case "dash":
        burst(
          { x, y: y - 60 },
          {
            count: 7,
            colors: AIR,
            vx: -event.direction * 8,
            speed: 4,
            size: 8,
            gravity: 0,
            life: 20,
          },
        )
        break
      case "bounce":
        ring(event, 90, PAPER)
        glow(event, 130, "#ffe2a0")
        shakeBy(7)
        break
      case "slam":
        ring(event, 130, GOLD)
        dust(event, 12, 10)
        shakeBy(11)
        break
      case "clang":
        ring(event, 60, GOLD)
        glow(event, 110, "#ffd45a")
        burst(event, {
          count: 9,
          colors: GOLD,
          vx: -event.direction * 12,
          vy: -3,
          speed: 6,
          size: 9,
          headStart: 2,
        })
        tag(x, y - 70, "clang!", "#ffe08a", 30)
        shakeBy(5)
        break
      case "ring":
        for (const reach of [120, 260, 420]) ring(event, reach, GOLD)
        glow(event, 240, "#ffd45a")
        tag(x, y - 80, "ding!", "#ffe08a", 34)
        shakeBy(4)
        break
      case "wardBroke":
        ring(event, 110, MINT)
        glow(event, 170, "#5ad8d0")
        burst(event, { count: 18, colors: MINT, speed: 11, headStart: 2 })
        shakeBy(7)
        break
      case "foeHit": {
        if (run.stats.repeats) {
          showPeck(event)
          break
        }
        const foe = run.rooms[run.at].foes.find(({ id }) => id === event.foe)
        ring(event, 74, PAPER)
        glow(event, 120, "#fff0c4")
        if (foe) {
          burst(event, {
            count: 7,
            colors: foeGlasses[foe.kind].splinters,
            vx: event.direction * 11,
            vy: -4,
            speed: 8,
            size: 11,
            headStart: 2,
          })
        }
        tag(x, y - 60, String(Math.round(event.damage)), WHITE)
        shakeBy(8)
        break
      }
      case "foeFell": {
        const colors = foeGlasses[event.kind].splinters
        const { isBoss }: FoeKind = foes[event.kind]
        ring(event, isBoss ? 420 : 170, [...colors, WHITE])
        glow(event, isBoss ? 620 : 230, colors[0])
        burst(event, {
          count: isBoss ? 60 : 26,
          colors,
          vx: event.direction * 7,
          vy: -7,
          speed: isBoss ? 22 : 13,
          size: isBoss ? 24 : 17,
          life: isBoss ? 60 : 36,
          headStart: 2,
        })
        if (isBoss) finale = { at: { x, y }, colors, steps: FINALE_STEPS }
        shakeBy(isBoss ? MOST_SHAKE : 15)
        break
      }
      case "heroHurt":
        ring({ x, y: y - 60 }, 150, HURT)
        glow({ x, y: y - 60 }, 210, "#ff3a1e")
        burst(
          { x, y: y - 60 },
          { count: 9, colors: HURT, speed: 12, headStart: 2 },
        )
        tag(x, y - 160, `-${event.damage}`, "#ff8a70")
        shakeBy(20)
        break
      case "propHit":
        burst(event, {
          count: event.isBroken ? 13 : 5,
          colors: ["#ff9a2e", "#c9743a", "#fff0c4"],
          vy: -5,
          speed: 9,
          size: 12,
        })
        shakeBy(event.isBroken ? 7 : 4)
        break
      case "coin":
        glow(event, 46, "#ffd45a")
        burst(event, { count: 3, colors: GOLD, speed: 4, size: 6, life: 18 })
        break
      case "fine":
        glow(event, 120, "#ffd45a")
        burst(event, { count: 14, colors: GOLD, vy: -4, speed: 8, size: 10 })
        tag(x, y - 74, `-${event.value} gold`, "#ffd24d", 34)
        break
      case "cake":
        glow(event, 130, "#ff9ab0")
        burst(event, {
          count: 12,
          colors: ["#ff9ab0", "#fff0c4", "#a5f08a"],
          speed: 7,
          size: 9,
          gravity: -0.08,
        })
        tag(x, y - 60, `+${event.value}`, "#a5f08a")
        break
      case "burst": {
        const colors = SHOT_COLORS[event.shot]
        glow(event, 90, colors[0])
        burst(event, { count: 10, colors, speed: 7, size: 11 })
        if (event.shot === "soup") {
          ring(event, 130, SOUP)
          burst(event, { count: 14, colors, vy: -5, speed: 12 })
        }
        break
      }
      case "found":
        ring({ x, y: y - 70 }, 170, GOLD)
        glow({ x, y: y - 70 }, 230, GOLD[0])
        burst(
          { x, y: y - 40 },
          { count: 14, colors: [...GOLD, ...AIR], vy: -5, speed: 9 },
        )
        break
      case "take":
        ring({ x, y: y - 70 }, 110, GOLD)
        burst(
          { x, y: y - 20 },
          { count: 10, colors: GOLD, vy: -8, speed: 6, size: 9 },
        )
        shakeBy(5)
        break
      case "charged":
        ring({ x, y: y - 70 }, 120, GOLD)
        glow({ x, y: y - 70 }, 200, GOLD[0])
        shakeBy(5)
        break
      case "toll":
        ring({ x, y: y - 30 }, 270, GOLD)
        glow({ x, y: y - 30 }, 170, GOLD[2])
        dust(event, 14, 13)
        shakeBy(18)
        break
      case "catch":
        burst(event, { count: 4, colors: GOLD, speed: 5, size: 7 })
        break
      case "scoop":
        ring(event, 70, SOUP)
        tag(x, y - 110, "soup!", SOUP[1], 30)
        break
      case "serve":
        burst(event, {
          count: 7,
          colors: SOUP,
          vx: event.direction * 10,
          vy: -2,
          speed: 5,
        })
        shakeBy(5)
        break
      case "rustle":
        burst(event, {
          count: 3 * event.length,
          colors: PAPER,
          speed: 4,
          size: 7,
        })
        break
      case "tear":
        for (let cell = 0.5; cell < event.length; cell += 1) {
          const from = { x: x + (cell - event.length / 2) * CELL, y }
          burst(from, {
            count: 6,
            colors: PAPER,
            vy: 3,
            speed: 6,
            size: 14,
            gravity: 0.25,
          })
        }
        shakeBy(4)
        break
      case "cast":
        ring(event, 60, SHOT_COLORS.firefly)
        glow(event, 120, "#d9ff7a")
        break
      case "moth":
        burst(event, {
          count: 16,
          colors: ["#f5ecd2", "#c9b98d"],
          speed: 6,
          size: 8,
          gravity: -0.03,
        })
        tag(x, y - 100, "flutter!", "#f5ecd2", 30)
        shakeBy(6)
        break
      case "quarrel":
        ring(event, 210, ["#ffe08a", "#e0a0ff", WHITE])
        burst(event, { count: 14, colors: QUARREL, vy: -5, speed: 9, size: 10 })
        shakeBy(9)
        break
      case "pump":
        ring(event, 150, SHOT_COLORS.groan)
        glow(event, 200, "#5ad8d0")
        shakeBy(6)
        break
      case "hiccup":
        tag(x, y - 160, "hic!", WHITE, 34)
        break
      case "thud":
        ring(event, 190, GOLD)
        dust(event, 12, 12)
        burst(event, {
          count: 14,
          colors: GOLD,
          vy: -8,
          speed: 13,
          size: 12,
        })
        shakeBy(26)
        break
      case "crack":
        // A piece of its house comes off.
        glow(event, 300, "#ffd45a")
        ring(event, 330, GOLD)
        burst(event, {
          count: 34,
          colors: ["#d9923a", "#ffcf4a", "#e8a848", "#2fb0a0"],
          vy: -5,
          speed: 17,
          size: 22,
        })
        shakeBy(MOST_SHAKE)
        break
      case "find": {
        const { colors } = findLooks[event.find]
        const { reach } = event
        ring(event, reach, colors)
        if (reach > WIDE_RING) {
          for (const part of [0.35, 0.68]) ring(event, reach * part, colors)
        }
        glow(event, reach * 1.2, colors[0])
        burst(event, {
          count: Math.min(16, 4 + Math.round(reach / 30)),
          colors,
          speed: 4 + reach / 50,
          size: 9,
        })
        pop(event, event.find)
        break
      }
      case "nip":
        burst(event, { count: 3, colors: PAPER, speed: 5, size: 7, life: 16 })
        // To one side, as it often comes along with a blow.
        tag(
          x + (event.foe % 2 ? 44 : -44) + chance(-14, 14),
          y - 30,
          String(Math.max(1, Math.round(event.damage))),
          CREAM,
          27,
        )
        break
      case "bundle":
        glow(event, 150, "#c89aff")
        burst(event, { count: 16, colors: PRESENT, vy: -7, speed: 8, size: 9 })
        break
      case "umbrella":
        ring({ x, y: y - 130 }, 130, RAIN)
        burst(
          { x, y: y - 140 },
          { count: 18, colors: RAIN, vy: -3, speed: 9, size: 8 },
        )
        break
      case "gained": {
        const { colors } = findLooks[event.find]
        const over = { x, y: y - 150 }
        for (const reach of [90, 170]) ring(over, reach, colors)
        glow(over, 240, colors[0])
        burst(over, { count: 20, colors, speed: 9, size: 10, gravity: 0.1 })
        break
      }
      case "room":
        shards.clear()
        rings.clear()
        for (const { picture } of pops) picture.destroy()
        pops = []
        finale = null
        break
      case "swing":
      case "cards":
      case "browse":
      case "tooDear":
        break
    }
  }

  /** What is left of the boss bursts again and again, here and there. */
  const goOn = ({ at, colors, steps }: Finale) => {
    if (steps % 9 !== 0) return
    const from = { x: at.x + chance(-150, 150), y: at.y + chance(-110, 60) }
    ring(from, chance(90, 210), GOLD)
    glow(from, 260, GOLD[(steps / 9) % GOLD.length])
    burst(from, { count: 14, colors, vy: -6, speed: 15, size: 19 })
    shakeBy(16)
  }

  return {
    view,
    step(run) {
      for (const event of run.events) show(event, run)
      shaking *= SHAKE_FADE
      // While all stands still, the splinters hang in the air as well.
      isStill = run.freeze > 0
      if (isStill) return
      shards.step(run.rooms[run.at].grid)
      rings.step()
      if (finale) {
        goOn(finale)
        finale =
          finale.steps > 0 ? { ...finale, steps: finale.steps - 1 } : null
      }
      for (const one of pops) {
        one.age += 1
        const part = one.age / one.steps
        // It springs up, hangs there, and shrinks away.
        const grown = Math.min(1, one.age / 7)
        const over = 1 + 0.5 * Math.sin(grown * Math.PI)
        const left = Math.min(1, (one.steps - one.age) / 8)
        one.picture.scale.set(POP_SIZE * grown * over * left)
        one.picture.y -= (POP_RISES / one.steps) * 2 * (1 - part)
        one.picture.rotation = Math.sin(one.age * 0.5) * 0.14 * (1 - part)
        if (one.age >= one.steps) one.picture.destroy()
      }
      pops = pops.filter(({ age, steps }) => age < steps)
      for (const one of shown) {
        one.age += 1
        one.vy *= 0.88
        one.text.y += one.vy
        one.text.alpha = Math.min(1, (TAG_LIFE - one.age) / 12)
        if (one.age >= TAG_LIFE) one.text.destroy()
      }
      shown = shown.filter(({ age }) => age < TAG_LIFE)
    },
    draw(alpha) {
      rings.draw(isStill ? 0 : alpha)
      shards.draw(isStill ? 0 : alpha)
    },
    shake: () => ({
      x: chance(-shaking, shaking) * 0.7,
      y: chance(-shaking, shaking) * 0.7,
    }),
  }
}
