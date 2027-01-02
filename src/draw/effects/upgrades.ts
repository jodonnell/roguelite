import { middleOf } from "@/src/sim/body"
import { LUCKY_REACH } from "@/src/sim/hurt"
import { mustBeSeen } from "../sparks/place"
import { AIR, GOLD, PAPER, STONE, bladeLightOf, wayTo } from "./look"
import { SHOT_COLORS } from "./shotColors"
import type { Shows, Tools } from "./show"
import type { GameEvent } from "@/src/sim/events"
import type { UpgradeName } from "@/src/sim/upgrades"
import type { Run } from "@/src/sim/state"

const SHELL = ["#fff6e0", "#ffe9c0", "#c8e0ff"]

const THORNS = ["#6ad86a", "#c8f05a", "#ff9ab0"]
const PALM = ["#f4a6e6", "#ffd45a", "#ffffff"]
const HONEY = ["#ffc23a", "#fff0a0", "#ffe27a"]
const STUFFING = ["#fffaf0", "#ffe9cf", "#f2dcff"]
const IRON = ["#ffffff", "#ffd98a", "#9fb4d8"]
const DOWN = ["#ffe08a", "#fff6d0", "#ffc05e"]
const SEA = ["#5ad8d0", "#c8fff4", "#3a8ac8"]

type Trick = (
  event: GameEvent & { type: "upgrade" },
  tools: Tools,
  run: Run,
) => void

/** How each of their tricks is shown, by the word that the rules have for it. */
const tricks: Partial<Record<UpgradeName, Record<string, Trick>>> = {
  nimbleWrists: {
    round(event, { ring }, run) {
      ring(event, event.reach, bladeLightOf(run), 11)
    },
  },
  honeyThimble: {
    feeds({ x, y, reach }, { burst, glow, numbers }) {
      glow({ x, y }, 120, HONEY[0], 18)
      const drops = { colors: HONEY, gravity: -0.12, life: 38 }
      burst({ x, y }, { count: 9, vy: -4, speed: 4, size: 18, ...drops })
      if (reach >= 1) numbers.heal(reach, { x, y: y - 110 })
    },
  },
  luckyPenny: {
    lucky({ x, y, reach }, { burst, glow, ring, say }, run) {
      ring({ x, y }, reach, GOLD, 13)
      // Many light ones in a row would hide what they hit.
      if (reach < LUCKY_REACH) return
      glow({ x, y }, 150, GOLD[0], 9)
      burst({ x, y }, { count: 7, colors: GOLD, vy: -9, speed: 8, size: 26 })
      say(
        "double!",
        { x, y: y - 96 },
        {
          color: "#ffe08a",
          size: 0.7,
          busy: mustBeSeen(run),
        },
      )
    },
  },
  quiltedVest: {
    /** Down flies out of it, and sinks for a while: the more, the thicker it is. */
    softens({ x, y, reach: level }, { burst, ring }) {
      ring({ x, y }, 70 + 14 * level, STUFFING, 14)
      for (const side of [-1, 1]) {
        burst(
          { x: x + side * 22, y },
          {
            count: 3 + 3 * level,
            colors: STUFFING,
            vx: side * 4,
            vy: -5,
            speed: 6,
            size: 20,
            gravity: 0.07,
            life: 54,
          },
        )
      }
    },
  },
  ironPetticoat: {
    /** Sparks fly off it, low down, where it is. */
    softens({ x, y, reach: level }, { burst, crack, glint }) {
      const at = { x, y: y + 26 }
      const reach = 70 + 22 * level
      crack(at, { way: Math.PI / 2, reach, colors: IRON, count: 4 + level })
      glint(at, 1.2 + 0.4 * level, IRON[0])
      const flies = { vy: -3, speed: 9, size: 13, gravity: 0.5 }
      burst(at, { count: 4 + 4 * level, colors: IRON, ...flies })
    },
  },
  cloudBoots: {
    kick({ x, y, reach }, { crack, dust, ring }) {
      const colors = [...AIR, "#d8f0ff"]
      crack({ x, y }, { way: Math.PI / 2, reach, colors, count: 7 })
      ring({ x, y: y + reach / 2 }, 60, colors, 14)
      dust({ x, y }, { count: 5, speed: 5, vy: 6 })
    },
  },
  heavyHeels: {
    heave({ x, y, reach }, { burst, ring, shakeBy }) {
      ring({ x, y }, reach, STONE, 20)
      for (const side of [-0.6, 0, 0.6]) {
        const at = { x: x + side * reach, y: y - 8 }
        burst(at, { count: 6, colors: STONE, vy: -15, speed: 4, size: 28 })
      }
      shakeBy(16)
    },
  },
  brambleGarters: {
    thorns(event, { burst, crack }) {
      crack(event, { reach: event.reach, colors: THORNS, count: 9, life: 30 })
      burst(event, { count: 6, colors: THORNS, speed: 4, size: 18 })
    },
  },
  spareEgg: {
    shell(event, { burst, ring, shakeBy }) {
      ring(event, event.reach, SHELL, 22)
      burst(event, {
        count: 24,
        colors: SHELL,
        speed: 20,
        size: 38,
        gravity: 0.2,
        headStart: 2,
        inFront: 6,
      })
      shakeBy(14)
    },
  },
  fallingPiano: {
    lands({ x, y, reach }, { burst, ring, glow, dust, say, shakeBy }, run) {
      ring({ x, y: y - 30 }, reach * 1.4, GOLD, 24)
      glow({ x, y: y - 70 }, reach * 1.5, GOLD[1], 12)
      const colors = ["#6c4ec6", "#4c3498", "#fffbe8", GOLD[0]]
      for (const side of [-1, 1]) {
        const at = { x: x + side * reach * 0.8, y: y - 50 }
        const flies = { vx: side * 8, vy: -12, speed: 8, size: 38 }
        burst(at, { count: 12, colors, inFront: 3, ...flies })
      }
      dust({ x, y }, { count: 18, speed: 15 })
      const at = { x, y: y - 220 }
      say("plonk!", at, { color: GOLD[0], busy: mustBeSeen(run) })
      shakeBy(26)
    },
  },
  helpingHand: {
    comes({ x, y }, { glow, say }, run) {
      glow({ x, y: y - 90 }, 260, PALM[0], 18)
      const at = { x, y: y - 170 }
      say("allow me!", at, {
        color: PALM[0],
        size: 0.8,
        busy: mustBeSeen(run),
      })
    },
    sweeps(event, { burst, crack, dust, shakeBy }, run) {
      const way = event.x < run.hero.x ? -1 : 1
      const at = { x: event.x, y: event.y - 60 }
      crack(at, { way: wayTo(way), reach: 170, colors: PALM, count: 9 })
      burst(at, { count: 8, colors: PALM, vx: way * 12, speed: 6, size: 26 })
      dust(event, { count: 8, speed: 10 })
      shakeBy(13)
    },
  },
  doorKnocker: {
    knocks({ x, y, reach }, { ring, crack, glow, shakeBy }) {
      const at = { x, y: y - 60 }
      ring(at, reach, GOLD, 20)
      glow(at, reach, GOLD[1], 9)
      crack(at, { reach: reach * 0.7, colors: [...GOLD, "#8a5a34"], count: 9 })
      shakeBy(14)
    },
  },
  thunderHooves: {
    strikes(event, { crack, glint }) {
      crack(event, { reach: 90, colors: [...GOLD, "#d8b0ff"], count: 6 })
      glint(event, 1, GOLD[1])
    },
  },
  youngest: {
    crouches({ x, y, reach }, { glow }) {
      glow({ x, y: y - 24 * reach }, 60 * reach, DOWN[0], 18)
    },
    pecks(event, { burst, crack, shakeBy }) {
      const large = event.reach
      crack(event, { reach: 60 + 34 * large, colors: DOWN, count: 6 })
      const flies = { vy: -5, speed: 5 + large * 2, size: 14 + large * 5 }
      burst(event, { count: 5 + large * 3, colors: DOWN, ...flies })
      if (large > 2) shakeBy(large * 4)
    },
    grows({ x, y, reach }, { beams, burst, glow, ring, say }, run) {
      ring({ x, y }, 90 * reach, GOLD, 22)
      glow({ x, y }, 150 * reach, GOLD[0], 20)
      beams({ x, y }, 120 * reach, PAPER, 30)
      burst({ x, y }, { count: 18, colors: DOWN, vy: -7, speed: 9, size: 24 })
      const at = { x, y: y - 40 - 50 * reach }
      say("bigger!", at, { color: "#ffe08a", busy: mustBeSeen(run) })
    },
  },
  henWings: {
    opens({ x, y }, { burst, ring }) {
      ring({ x, y }, 90, AIR, 14)
      burst({ x, y }, { count: 8, colors: AIR, vy: 5, speed: 6, size: 20 })
    },
    beats({ x, y }, { burst, dust }) {
      dust({ x, y: y + 60 }, { count: 4, speed: 5, vy: 7 })
      burst({ x, y }, { count: 3, colors: AIR, vy: 3, speed: 4, size: 15 })
    },
    tires({ x, y }, { burst }) {
      const falls = { gravity: 0.08, life: 60, speed: 4, size: 22 }
      burst({ x, y }, { count: 9, colors: AIR, ...falls })
    },
  },
  longSecond: {
    begins(event, { glow, ring }) {
      for (const [i, reach] of [170, 420, 900].entries()) {
        ring(event, reach, SEA, 20 + i * 9)
      }
      glow(event, 260, "#bff4ff", 14)
    },
    ends(event, { ring }) {
      ring(event, 150, AIR, 14)
    },
  },
  longGoodbye: {
    leaves(event, { ring }) {
      ring(event, 80, GOLD, 12)
    },
    knocks(event, { burst, crack, shakeBy }) {
      crack(event, { reach: event.reach * 2, colors: GOLD, count: 8 })
      burst(event, { count: 8, colors: GOLD, vy: -6, speed: 9, size: 24 })
      shakeBy(9)
    },
    bursts(event, { burst, dust }) {
      const flies = { vy: -6, speed: 8, size: 26 }
      burst(event, { count: 12, colors: [...GOLD, ...PALM], ...flies })
      dust(event, { count: 6, speed: 6 })
    },
  },
  firmHandshake: {
    shakes(event, { crack, glow, ring, say, shakeBy }, run) {
      ring(event, 130, GOLD, 16)
      glow(event, 190, GOLD[1], 10)
      const way = wayTo(run.hero.facing)
      crack(event, { way, reach: 190, colors: GOLD, count: 9 })
      const at = { x: event.x, y: event.y - 130 }
      say("charmed!", at, { color: "#ffe08a", busy: mustBeSeen(run) })
      shakeBy(11)
    },
  },
  secondWave: {
    rolls(event, { burst, ring }) {
      ring(event, 120, SEA, 18)
      burst(event, { count: 14, colors: SEA, vy: -9, speed: 7, size: 26 })
    },
  },
}

/** What upgrades do. */
export const upgrades = {
  upgrade(event, tools, run) {
    tricks[event.upgrade]?.[event.what]?.(event, tools, run)
  },
  stray(event, { ring, glint }) {
    // The lid jumps.
    ring(event, 44, SHOT_COLORS.firefly, 11)
    glint(event, 0.8, "#f4ffd0")
  },
  hatch(event, { burst, ring, glow, beams, say, numbers }, run) {
    const { x, y } = event
    const { hero } = run
    const from = middleOf(hero)
    for (const reach of [130, 260, 420]) ring(from, reach, SHELL, 26)
    glow(from, 460, "#ffe2a0", 30)
    beams(from, 380, PAPER, 34)
    burst(from, {
      count: 26,
      inFront: 6,
      colors: SHELL,
      vy: -6,
      speed: 15,
      size: 40,
      life: 50,
      headStart: 2,
    })
    numbers.heal(event.value, { x, y: y - 170 })
    say("crack!", { x, y: y - 230 }, { color: "#fff0c4", size: 0.8 })
  },
  helm(event, { ring, glow, say, shakeBy }, run) {
    const { x, y } = event
    shakeBy(10)
    // His own bell shows it itself.
    if (run.hero.knack?.of === "bellguard") return
    for (const [i, part] of [0.46, 0.73, 1].entries()) {
      ring(event, event.reach * part, GOLD, 16 + i * 5)
    }
    glow(event, event.reach * 1.25, "#ffd45a")
    say("dong!", { x, y: y - 120 }, { color: "#ffe08a", busy: mustBeSeen(run) })
  },
  calm(event, { ring, glow, glint }, run) {
    const { x, y } = event
    const { hero } = run
    // A glint, at the height of her eyes
    const from = { x: x + hero.facing * 20, y: y - 96 }
    ring(from, 70, AIR)
    glow(from, 150, "#a9d8ff")
    glint(from, 1.6, AIR[1])
  },
} satisfies Partial<Shows>
