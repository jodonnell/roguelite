import { BitmapText, Container, Graphics } from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { FONT } from "./stage"

/*
 * What is only there to be felt: bits, rings, numbers and the shaking of the
 * screen. It goes by the game's steps, but nothing in the game depends on it.
 */

type Effects = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: (alpha: number) => void
  /** How far the picture is shaken now. */
  shake: () => { x: number; y: number }
}>

type Bit = {
  x: number
  y: number
  vx: number
  vy: number
  gravity: number
  size: number
  color: string
  age: number
  life: number
}
type Ring = { x: number; y: number; reach: number; color: string; age: number }
type Tag = { text: BitmapText; vy: number; age: number; isPeck?: boolean }

const RING_LIFE = 14
const TAG_LIFE = 42
const SHAKE_FADE = 0.86
const MOST_SHAKE = 34

const chance = (from: number, to: number) => from + Math.random() * (to - from)

export const createEffects = (): Effects => {
  const view = new Container()
  const drawing = new Graphics()
  const tags = new Container()
  view.addChild(drawing, tags)
  let bits: Bit[] = []
  let rings: Ring[] = []
  let shown: Tag[] = []
  let shaking = 0

  const shakeBy = (much: number) => {
    shaking = Math.min(MOST_SHAKE, Math.max(shaking, much))
  }
  const ring = (x: number, y: number, reach: number, color: string) =>
    rings.push({ x, y, reach, color, age: 0 })
  /** Throws bits about, most of them the way that `vx` and `vy` go. */
  const burst = (
    { x, y }: { x: number; y: number },
    count: number,
    colors: readonly string[],
    { vx = 0, vy = 0, speed = 9, size = 9, gravity = 0.55 } = {},
  ) => {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2
      const fast = chance(0.25, 1) * speed
      bits.push({
        x,
        y,
        vx: vx * chance(0.4, 1.2) + Math.cos(angle) * fast,
        vy: vy * chance(0.4, 1.2) + Math.sin(angle) * fast,
        gravity,
        size: chance(0.5, 1.2) * size,
        color: colors[i % colors.length],
        age: 0,
        life: chance(16, 36),
      })
    }
  }
  const tag = (
    x: number,
    y: number,
    words: string,
    color: string,
    size = 38,
  ) => {
    const text = new BitmapText({
      text: words,
      style: {
        fontFamily: FONT,
        fontSize: size,
        fill: color,
        stroke: { color: "#2b2433", width: 7 },
      },
    })
    text.anchor.set(0.5)
    text.position.set(x + chance(-16, 16), y)
    tags.addChild(text)
    shown.push({ text, vy: -5, age: 0 })
  }

  const PAPER = ["#fff8e4", "#f0dfb4", "#ffffff"]
  const DUST = ["#d8cdb8", "#bfb39c"]

  /** Many small hits, one after the other, that must not hide what is hit. */
  const showPeck = (event: Extract<GameEvent, { type: "foeHit" }>) => {
    const { x, y, damage, direction } = event
    ring(x, y, 34, "#ffffff")
    burst(event, 4, [...PAPER, "#ffb84d"], {
      vx: direction * 9,
      vy: -5,
      speed: 5,
      size: 7,
    })
    // Its number stands for all of them, and grows.
    for (const one of shown) {
      if (one.isPeck) one.age = Math.max(one.age, TAG_LIFE - 3)
    }
    tag(x, y - 60, String(Math.round(damage)), "#ffd45a", 24 + damage * 2.5)
    shown[shown.length - 1].isPeck = true
    shakeBy(2)
  }

  const show = (event: GameEvent, { stats }: Run) => {
    const { x, y } = event
    switch (event.type) {
      case "jump":
      case "land":
        burst(event, 6, DUST, { speed: 4, size: 8, gravity: -0.05 })
        break
      case "airJump":
        burst(event, 10, ["#ffffff", "#cfe6ff"], {
          vy: 5,
          speed: 5,
          gravity: 0,
        })
        break
      case "dash":
        burst({ x, y: y - 60 }, 12, ["#ffffff", "#a9d8ff"], {
          vx: -event.direction * 9,
          speed: 4,
          gravity: 0,
        })
        break
      case "bounce":
        ring(x, y, 90, "#ffffff")
        burst(event, 10, ["#ffffff", "#ffe2a0"], { vy: 4, speed: 7 })
        shakeBy(7)
        break
      case "slam":
        ring(x, y, 130, "#fff3cf")
        burst(event, 16, DUST, { speed: 9, vy: -4 })
        shakeBy(11)
        break
      case "clang":
        ring(x, y, 60, "#ffe08a")
        burst(event, 12, ["#ffe08a", "#ffffff"], {
          vx: -event.direction * 12,
          vy: -3,
          speed: 6,
          size: 7,
        })
        tag(x, y - 70, "clang!", "#ffe08a", 30)
        shakeBy(5)
        break
      case "ring":
        for (const reach of [120, 260, 420]) ring(x, y, reach, "#ffe08a")
        tag(x, y - 80, "ding!", "#ffe08a", 34)
        shakeBy(4)
        break
      case "wardBroke":
        ring(x, y, 110, "#aef0e4")
        burst(event, 18, ["#aef0e4", "#ffe08a", "#ffffff"], { speed: 11 })
        shakeBy(7)
        break
      case "foeHit":
        if (stats.repeats) {
          showPeck(event)
          break
        }
        ring(x, y, 80, "#ffffff")
        burst(event, 14, [...PAPER, "#ffb84d"], {
          vx: event.direction * 11,
          vy: -4,
          speed: 8,
        })
        tag(x, y - 60, String(Math.round(event.damage)), "#ffffff")
        shakeBy(8)
        break
      case "foeFell":
        ring(x, y, 170, "#fff3cf")
        burst(
          event,
          34,
          ["#7d9aa8", "#c98f5e", "#8fa577", "#c667a8", "#ffd24d"],
          {
            vx: event.direction * 7,
            vy: -6,
            speed: 13,
            size: 13,
          },
        )
        shakeBy(event.kind === "tollcrab" ? MOST_SHAKE : 15)
        break
      case "heroHurt":
        ring(x, y - 60, 150, "#ff5a3c")
        burst({ x, y: y - 60 }, 18, ["#ff5a3c", "#ffb3a0"], { speed: 12 })
        tag(x, y - 160, `-${event.damage}`, "#ff8a70")
        shakeBy(20)
        break
      case "propHit":
        burst(
          event,
          event.isBroken ? 18 : 7,
          ["#c98f5e", "#8a5f3a", "#f1e2c2"],
          {
            vy: -5,
            speed: 9,
            size: 12,
          },
        )
        shakeBy(event.isBroken ? 7 : 4)
        break
      case "coin":
        burst(event, 4, ["#ffd24d", "#fff3b0"], {
          speed: 4,
          size: 6,
          gravity: 0,
        })
        break
      case "fine":
        burst(event, 14, ["#ffd24d", "#fff3b0"], { vy: -4, speed: 8 })
        tag(x, y - 74, `-${event.value} gold`, "#ffd24d", 34)
        break
      case "cake":
        burst(event, 14, ["#ff9ab0", "#fff0c4"], { speed: 7, gravity: -0.1 })
        tag(x, y - 60, `+${event.value}`, "#a5f08a")
        break
      case "burst": {
        const color = {
          blot: "#5a3fc0",
          chip: "#e0ad4c",
          firefly: "#d9ff7a",
          puddle: "#ffb03c",
          soup: "#ff8a2a",
          wave: "#ffcf6b",
        }[event.shot]
        const isSoup = event.shot === "soup"
        if (isSoup) ring(x, y, 130, color)
        burst(event, isSoup ? 24 : 12, [color, "#ffffff"], {
          speed: isSoup ? 12 : 7,
        })
        break
      }
      case "found":
        ring(x, y - 70, 170, "#fff3cf")
        burst({ x, y: y - 40 }, 26, ["#ffe08a", "#ffffff", "#a9d8ff"], {
          vy: -5,
          speed: 9,
        })
        break
      case "take":
        ring(x, y - 70, 120, "#ffe08a")
        burst({ x, y: y - 20 }, 16, ["#ffe08a", "#ffffff"], {
          vy: -8,
          speed: 6,
        })
        shakeBy(5)
        break
      case "charged":
        ring(x, y - 70, 150, "#ffe08a")
        burst({ x, y: y - 70 }, 14, ["#ffe08a", "#ffffff"], {
          speed: 9,
          gravity: 0,
        })
        shakeBy(5)
        break
      case "toll":
        ring(x, y - 50, 240, "#ffe08a")
        ring(x, y - 50, 160, "#ffffff")
        burst(event, 20, DUST, { speed: 14, vy: -3 })
        shakeBy(18)
        break
      case "catch":
        burst(event, 6, ["#ffffff", "#e8b06a"], { speed: 5, size: 6 })
        break
      case "scoop":
        ring(x, y, 80, "#ff9a3a")
        tag(x, y - 110, "soup!", "#ffb45e", 30)
        break
      case "serve":
        burst(event, 12, ["#ff8a2a", "#ffc27a"], {
          vx: event.direction * 10,
          vy: -2,
          speed: 5,
        })
        shakeBy(5)
        break
      case "rustle":
        burst(event, 3 * event.length, PAPER, { speed: 4, size: 7 })
        break
      case "tear":
        for (let cell = 0.5; cell < event.length; cell += 1) {
          const from = { x: x + (cell - event.length / 2) * CELL, y }
          burst(from, 7, PAPER, { vy: 3, speed: 6, size: 14, gravity: 0.2 })
        }
        shakeBy(4)
        break
      case "cast":
        ring(x, y, 60, "#d9ff7a")
        break
      case "moth":
        burst(event, 20, ["#f5ecd2", "#c9b98d"], { speed: 6, gravity: -0.03 })
        tag(x, y - 100, "flutter!", "#f5ecd2", 30)
        shakeBy(6)
        break
      case "hiccup":
        tag(x, y - 160, "hic!", "#ffffff", 34)
        break
      case "thud":
        burst(event, 26, DUST, { vy: -6, speed: 14, size: 13 })
        shakeBy(26)
        break
      case "room":
        bits = []
        rings = []
        break
      case "swing":
        break
    }
  }

  return {
    view,
    step(run) {
      for (const event of run.events) show(event, run)
      shaking *= SHAKE_FADE
      // While all stands still, the bits hang in the air as well.
      if (run.freeze > 0) return
      for (const bit of bits) {
        bit.age += 1
        bit.vx *= 0.94
        bit.vy = bit.vy * 0.96 + bit.gravity
        bit.x += bit.vx
        bit.y += bit.vy
      }
      bits = bits.filter(({ age, life }) => age < life)
      for (const one of rings) one.age += 1
      rings = rings.filter(({ age }) => age < RING_LIFE)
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
      drawing.clear()
      for (const { x, y, reach, color, age } of rings) {
        const part = (age + alpha) / RING_LIFE
        const width = 14 * (1 - part) + 1
        drawing
          .circle(x, y, reach * (1 - (1 - part) ** 3))
          .stroke({ color, width, alpha: 1 - part })
      }
      for (const { x, y, vx, vy, size, color, age, life } of bits) {
        const left = size * (1 - age / life) + 1
        drawing
          .rect(
            x + vx * alpha - left / 2,
            y + vy * alpha - left / 2,
            left,
            left,
          )
          .fill(color)
      }
    },
    shake: () => ({
      x: chance(-shaking, shaking) * 0.7,
      y: chance(-shaking, shaking) * 0.7,
    }),
  }
}
