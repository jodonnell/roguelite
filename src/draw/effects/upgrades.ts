import { mustBeSeen } from "../sparks/place"
import {
  AIR,
  GOLD,
  PAPER,
  SHOT_COLORS,
  STONE,
  bladeLightOf,
  middleOf,
  wayTo,
} from "./look"
import type { Shows, Tools } from "./show"
import type { GameEvent } from "@/src/sim/events"
import type { UpgradeName } from "@/src/sim/upgrades"
import type { Run } from "@/src/sim/state"

const SHELL = ["#fff6e0", "#ffe9c0", "#c8e0ff"]

const HONEY = ["#ffb01e", "#ffe08a", "#f59a16"]
const PORRIDGE = ["#fff0d0", "#ffd9a0", "#ffffff"]
const THORNS = ["#6ad86a", "#c8f05a", "#ff9ab0"]
const DOUGH = ["#ffe2b0", "#e8b46a", "#fff6e0"]
const CHALK = ["#ffffff", "#ffc8dc", "#bfe8ff"]

type Trick = (
  event: GameEvent & { type: "upgrade" },
  tools: Tools,
  run: Run,
) => void

/** How each of their tricks is shown, by the word that the rules have for it. */
const tricks: Partial<Record<UpgradeName, Record<string, Trick>>> = {
  porridge: {
    skin(event, { burst, crack, say }, run) {
      // The skin on it breaks, and what is under it isn't hurt as much.
      crack(event, { reach: 90, colors: PORRIDGE, count: 8 })
      burst(event, { count: 8, colors: PORRIDGE, speed: 7, size: 24 })
      const busy = mustBeSeen(run)
      const at = { x: event.x, y: event.y - 110 }
      say("plop!", at, { color: PORRIDGE[1], busy })
    },
    scald(event, { burst, ring, glow }) {
      ring(event, event.reach, PORRIDGE, 20)
      glow(event, event.reach, PORRIDGE[1], 14)
      burst(event, {
        count: 20,
        colors: PORRIDGE,
        vy: -6,
        speed: 13,
        size: 28,
        inFront: 5,
      })
    },
    stand(event, { ring, glow, beams, say, shakeBy }, run) {
      for (const reach of [110, 190]) ring(event, reach, PAPER, 26)
      glow(event, 300, PORRIDGE[1], 26)
      beams(event, 260, PAPER, 28)
      const busy = mustBeSeen(run)
      const at = { x: event.x, y: event.y - 130 }
      say("not yet!", at, { color: PAPER[0], size: 0.8, busy })
      shakeBy(12)
    },
  },
  whetstone: {
    keen(event, { crack, glint, glow }, run) {
      const way = wayTo(run.hero.facing)
      crack(event, { way, reach: 120, colors: PAPER, count: 6 })
      glow(event, 120, GOLD[1], 9)
      glint(event, 1.7, "#ffffff")
    },
  },
  deepPurse: {
    pays(event, { burst, ring, say }, run) {
      ring(event, 130, GOLD, 22)
      burst(event, { count: 12, colors: GOLD, vy: -9, speed: 8, size: 20 })
      const busy = mustBeSeen(run)
      const at = { x: event.x, y: event.y - 100 }
      say("paid!", at, { color: GOLD[0], busy })
    },
  },
  nimbleWrists: {
    dashCut({ x, y }, { burst, glint }, run) {
      const { facing, height } = run.hero
      const at = { x: x + facing * 40, y: y - height * 0.6 }
      glint(at, 1.3, "#ffb0cc")
      const colors = ["#ff6a9a", "#ffd45a", "#8ff0d0"]
      burst(at, { count: 6, colors, vx: facing * 9, speed: 4, size: 26 })
    },
    round(event, { ring }, run) {
      ring(event, event.reach, bladeLightOf(run), 11)
    },
  },
  honeyThimble: {
    stick(event, { burst }) {
      burst(event, { count: 6, colors: HONEY, speed: 4, size: 18 })
    },
    pot(event, { burst, ring, glow, say, shakeBy }, run) {
      ring(event, event.reach, HONEY, 26)
      glow(event, event.reach * 0.7, HONEY[0], 18)
      burst(event, {
        count: 26,
        colors: HONEY,
        vy: -5,
        speed: 15,
        size: 28,
        inFront: 6,
      })
      const busy = mustBeSeen(run)
      const at = { x: event.x, y: event.y - 110 }
      say("splat!", at, { color: HONEY[1], busy })
      shakeBy(8)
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
  sourdoughSpine: {
    rises(event, { burst, ring }) {
      // It rises: rings that go up, one over the other.
      for (const [i, reach] of [90, 66, 44].entries()) {
        ring({ x: event.x, y: event.y - i * 26 }, reach, DOUGH, 18 + i * 5)
      }
      burst(event, { count: 8, colors: DOUGH, vy: -8, speed: 5, size: 22 })
    },
  },
  duet: {
    answer(event, { ring, glint, glow }) {
      // Two rings, one for each hand, and a wide one if others hear it.
      ring(event, 60, GOLD, 14)
      ring({ x: event.x + 24, y: event.y }, 60, AIR, 18)
      glint(event, 1.2, GOLD[1])
      if (event.reach === 0) return
      ring(event, event.reach, [...GOLD, ...AIR], 22)
      glow(event, 150, GOLD[0], 12)
    },
  },
  dogEar: {
    pages(event, { burst, ring }) {
      ring(event, event.reach, PAPER, 20)
      burst(event, {
        count: 18,
        colors: PAPER,
        speed: 17,
        size: 40,
        gravity: 0.08,
        life: 48,
        inFront: 5,
      })
    },
  },
  goodChina: {
    smash(event, { burst, glint }) {
      const colors = SHOT_COLORS.shard
      burst(event, { count: 8, colors, vy: -4, speed: 9, size: 18 })
      glint(event, 1, colors[0])
    },
  },
  hopscotch: {
    hop(event, { burst, say }, run) {
      burst(event, { count: 5, colors: CHALK, vy: 4, speed: 4, size: 16 })
      // Here, the reach is how often it has hopped.
      const size = 0.6 + Math.min(5, event.reach) * 0.08
      const busy = mustBeSeen(run)
      const at = { x: event.x, y: event.y - 100 }
      say(`${event.reach}`, at, { color: CHALK[event.reach % 3], size, busy })
    },
    home(event, { dust, ring, say, shakeBy }, run) {
      ring(event, 170, CHALK, 20)
      dust(event, { count: 12, speed: 12 })
      const busy = mustBeSeen(run)
      const at = { x: event.x, y: event.y - 170 }
      say("home!", at, { color: CHALK[0], size: 0.8, busy })
      shakeBy(12)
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
    for (const [i, reach] of [120, 190, 260].entries()) {
      ring(event, reach, GOLD, 16 + i * 5)
    }
    glow(event, 320, "#ffd45a")
    say("dong!", { x, y: y - 120 }, { color: "#ffe08a", busy: mustBeSeen(run) })
    shakeBy(10)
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
  pocket(event, { burst, glow, say }, run) {
    const { x, y } = event
    glow(event, 120, "#ffd45a")
    burst(event, { count: 8, colors: GOLD, vy: -7, speed: 7, size: 22 })
    say(
      "yoink!",
      { x, y: y - 110 },
      { color: "#ffe08a", busy: mustBeSeen(run) },
    )
  },
} satisfies Partial<Shows>
