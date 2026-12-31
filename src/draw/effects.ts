import { Container, type PointData } from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import { CELL } from "@/src/sim/grid"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { foeGlasses } from "./foes/index"
import { createRings } from "./glass/rings"
import { createShards } from "./glass/shards"
import { createNumbers } from "./sparks/numbers"
import { mustBeSeen } from "./sparks/place"
import { LETTERS } from "./stage"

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
const HURT = ["#ff5a3c", "#ff9a7a", "#c8344a"]

const SHOT_COLORS = {
  blot: ["#7a3ff0", "#9a6aff", "#5a2ac8"],
  chip: ["#ffcf4a", "#e39a35"],
  firefly: ["#d9ff7a", "#f4ffd0"],
  puddle: ["#ff9ab0", "#ff7a2e", "#ffd45a"],
  wave: GOLD,
}

const chance = (from: number, to: number) => from + Math.random() * (to - from)

export const createEffects = (): Effects => {
  const shards = createShards()
  const rings = createRings()
  const numbers = createNumbers(LETTERS)
  const view = new Container({
    children: [rings.view, shards.view, numbers.view],
  })
  let shaking = 0
  let isStill = false
  /** Where the boss fell, and for how many steps it goes on. */
  let finale: { at: PointData; steps: number } | null = null

  const shakeBy = (much: number) => {
    shaking = Math.min(MOST_SHAKE, Math.max(shaking, much))
  }
  const { burst } = shards
  const { ring, glow } = rings
  const dust = (at: PointData, count: number, speed: number) =>
    burst(at, { count, colors: DUST, speed, size: 6, gravity: -0.03, life: 22 })
  const { say } = numbers
  /** The foes of the last step: whoever fell is missing in this one. */
  let foesBefore: readonly Foe[] = []

  const showDamage = (
    {
      x,
      y,
      foe: id,
      damage,
      direction,
    }: Extract<GameEvent, { type: "foeHit" }>,
    run: Run,
  ) => {
    const { foes } = run.rooms[run.at]
    const left = foes.find((foe) => foe.id === id)
    const foe = left ?? foesBefore.find((other) => other.id === id)
    if (!foe) return
    const { width, height, health } = kindOf(foe.kind)
    numbers.hit({
      key: `foe ${id}`,
      damage,
      health,
      hasFelled: !left,
      from: { x: x - (direction * width) / 4, y },
      direction,
      to: { x: x + direction * (width / 2 + 14), y: y - height / 2 - 30 },
      colors: foeGlasses[foe.kind].splinters,
      busy: mustBeSeen(run),
    })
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
        say(
          "clang!",
          { x, y: y - 70 },
          { color: "#ffe08a", busy: mustBeSeen(run) },
        )
        shakeBy(5)
        break
      case "ring":
        for (const reach of [120, 260, 420]) ring(event, reach, GOLD)
        glow(event, 240, "#ffd45a")
        say("ding!", { x, y: y - 80 }, { color: "#ffe08a" })
        shakeBy(4)
        break
      case "wardBroke":
        ring(event, 110, MINT)
        glow(event, 170, "#5ad8d0")
        burst(event, { count: 18, colors: MINT, speed: 11, headStart: 2 })
        shakeBy(7)
        break
      case "foeHit": {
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
        showDamage(event, run)
        shakeBy(8)
        break
      }
      case "foeFell": {
        const colors = foeGlasses[event.kind].splinters
        const isBoss = event.kind === "tollcrab"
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
        if (isBoss) finale = { at: { x, y }, steps: FINALE_STEPS }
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
        numbers.lose(
          event.damage,
          // It flies the way that the hero does, and off the foe.
          { x: x + Math.sign(run.hero.vx) * 90, y: y - 190 },
          mustBeSeen(run),
        )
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
        numbers.gold(event.value, { x, y: y - 74 })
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
        numbers.heal(event.value, { x, y: y - 100 })
        break
      case "burst": {
        const colors = SHOT_COLORS[event.shot]
        glow(event, 90, colors[0])
        burst(event, { count: 10, colors, speed: 7, size: 11 })
        break
      }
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
        say("flutter!", { x, y: y - 100 }, { color: "#f5ecd2" })
        shakeBy(6)
        break
      case "hiccup":
        say("hic!", { x, y: y - 160 }, { color: WHITE })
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
      case "room":
        shards.clear()
        rings.clear()
        numbers.clear()
        finale = null
        break
      case "swing":
        break
    }
  }

  /** The great bell bursts again and again, here and there. */
  const goOn = ({ at, steps }: { at: PointData; steps: number }) => {
    if (steps % 9 !== 0) return
    const { splinters } = foeGlasses.tollcrab
    const from = { x: at.x + chance(-150, 150), y: at.y + chance(-110, 60) }
    ring(from, chance(90, 210), GOLD)
    glow(from, 260, GOLD[(steps / 9) % GOLD.length])
    burst(from, { count: 14, colors: splinters, vy: -6, speed: 15, size: 19 })
    shakeBy(16)
  }

  return {
    view,
    step(run) {
      for (const event of run.events) show(event, run)
      foesBefore = run.rooms[run.at].foes
      // They are read while all else stands still.
      numbers.step()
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
    },
    draw(alpha) {
      rings.draw(isStill ? 0 : alpha)
      shards.draw(isStill ? 0 : alpha)
      numbers.draw(alpha)
    },
    shake: () => ({
      x: chance(-shaking, shaking) * 0.7,
      y: chance(-shaking, shaking) * 0.7,
    }),
  }
}
