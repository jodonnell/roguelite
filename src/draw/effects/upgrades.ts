import { mustBeSeen } from "../sparks/place"
import {
  AIR,
  GOLD,
  INK_COLORS,
  PAPER,
  SHOT_COLORS,
  STONE,
  WHITE,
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
const STEEL = ["#f6fbff", "#bcd6ee", "#ffe48c"]
const STILL = ["#a8f0ee", "#e8fffc", "#7ac8d0"]
const RIPE = ["#c054c8", "#ffc8f6", "#7ad86a"]
const PALM = ["#f4a6e6", "#ffd45a", "#ffffff"]
const MILK = ["#fffaf0", "#e4f0ff", WHITE]
const STEAM = ["#fff8ec", "#ffd9a0", WHITE]
const FLOUR = ["#fff6e0", "#e8c890", WHITE]
const SEA = ["#5ad8d0", "#c8fff4", "#3a8ac8"]
const THREAD = ["#c8d4ff", "#8a9af0", WHITE]
const BUBBLE = ["#d8ecff", "#7aa8f0"]

/** Bits of light along the way from one place to another. */
const link = (
  { streak, glint }: Tools,
  from: Readonly<{ x: number; y: number }>,
  to: Readonly<{ x: number; y: number }> | undefined,
  color: string,
) => {
  if (!to) return
  const [dx, dy] = [to.x - from.x, to.y - from.y]
  const way = Math.atan2(dy, dx)
  const far = Math.hypot(dx, dy)
  const count = Math.max(2, Math.ceil(far / 90))
  for (let i = 0; i < count; i += 1) {
    const part = (i + 0.5) / count
    // It sags a little, as a thread does.
    const y = from.y + dy * part + Math.sin(part * Math.PI) * 18
    streak({ x: from.x + dx * part, y }, way, (far / count) * 0.8, color)
  }
  glint(to, 1, color)
}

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
      const colors = SHOT_COLORS.china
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
  gossip: {
    tells(event, tools) {
      link(tools, event, event.to, BUBBLE[1])
      const { x, y } = event.to ?? event
      tools.burst({ x, y }, { count: 5, colors: BUBBLE, speed: 6, size: 18 })
    },
  },
  butterKnife: {
    falls({ x, y, reach }, { burst, ring, glow, dust, shakeBy }) {
      ring({ x, y: y - 20 }, reach * 1.5, STEEL, 20)
      glow({ x, y: y - 80 }, reach * 2, STEEL[0], 10)
      for (const side of [-1, 1]) {
        const at = { x: x + side * reach * 0.8, y: y - 8 }
        const flies = { vx: side * 9, vy: -13, speed: 5, size: 34 }
        burst(at, { count: 8, colors: STONE, ...flies })
      }
      dust({ x, y }, { count: 14, speed: 13 })
      shakeBy(22)
    },
    scrapes({ x, y }, { burst, shakeBy }, run) {
      const flies = { vx: run.hero.facing * 14, vy: -6, speed: 5, size: 26 }
      burst({ x, y }, { count: 12, colors: [...STEEL, ...GOLD], ...flies })
      shakeBy(9)
    },
  },
  butterflyNet: {
    caught(event, { ring, glint, burst }) {
      ring(event, 58, SEA, 14)
      glint(event, 1.2, SEA[1])
      burst(event, { count: 5, colors: SEA, speed: 7, size: 20 })
    },
  },
  slipstream: {
    sweeps(event, { streak, burst }, run) {
      const way = wayTo(run.hero.facing)
      for (const down of [-40, 0, 40]) {
        const at = { x: event.x - run.hero.facing * 40, y: event.y + down }
        streak(at, way, 130, AIR[1])
      }
      burst(event, { count: 4, colors: AIR, speed: 5, size: 18 })
    },
    bump(event, { crack, ring, shakeBy }) {
      crack(event, { reach: 130, colors: [...AIR, GOLD[0]], count: 9 })
      ring(event, 90, AIR, 13)
      shakeBy(8)
    },
    gust({ x, y }, { ring, dust }) {
      ring({ x, y: y - 50 }, 110, AIR, 16)
      dust({ x, y }, { count: 8, speed: 9 })
    },
  },
  heldBreath: {
    held(event, { ring, glow, say, shakeBy }, run) {
      for (const [i, reach] of [220, 480, event.reach].entries()) {
        ring(event, reach, STILL, 18 + i * 7)
      }
      glow(event, 300, STILL[0], 16)
      const at = { x: event.x, y: event.y - 130 }
      say("hush", at, { color: STILL[1], size: 0.8, busy: mustBeSeen(run) })
      shakeBy(5)
    },
    breathes(event, { ring, burst }, run) {
      ring(event, 130, STILL, 14)
      const flies = { vx: run.hero.facing * 12, speed: 8, size: 28 }
      burst(event, { count: 12, colors: STILL, ...flies })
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
  interruption: {
    stops(event, { ring, crack }) {
      ring(event, Math.max(80, event.reach * 0.8), RIPE, 16)
      crack(event, { reach: 100, colors: PALM, count: 7 })
    },
  },
  overripe: {
    ripens(event, { burst }) {
      burst(event, { count: 6, colors: RIPE, vy: -4, speed: 4, size: 18 })
    },
    bursts(event, { burst, ring, glow, shakeBy }) {
      ring(event, event.reach, RIPE, 20)
      glow(event, event.reach, RIPE[1], 12)
      burst(event, {
        count: 22,
        colors: RIPE,
        vy: -4,
        speed: 15,
        size: 30,
        inFront: 5,
      })
      shakeBy(9)
    },
  },
  juggler: {
    up({ x, y }, { glint }) {
      glint({ x, y: y - 130 }, 0.9, "#ffffff")
    },
    all({ x, y }, { ring, burst }) {
      const colors = ["#ffd45a", "#7ac0ff", "#f48ae0", "#8ce89a"]
      const at = { x, y: y - 150 }
      ring(at, 120, colors, 20)
      burst(at, { count: 14, colors, speed: 10, size: 24 })
    },
    drops({ x, y }, { burst }) {
      const colors = ["#ffd45a", "#7ac0ff", "#f48ae0", "#8ce89a"]
      const at = { x, y: y - 130 }
      burst(at, { count: 6, colors, vy: 3, speed: 4, size: 14 })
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
  inkFingers: {
    flicks(event, { burst }, run) {
      const flies = { vx: run.hero.facing * 11, speed: 4, size: 18 }
      burst(event, { count: 7, colors: INK_COLORS, ...flies })
    },
  },
  readAloud: {
    turns(event, { burst, ring }) {
      ring(event, 90, PAPER, 18)
      const flies = { vy: -5, speed: 7, size: 32, gravity: 0.08 }
      burst(event, { count: 10, colors: PAPER, ...flies })
    },
    answers(event, { ring, glow, beams }) {
      glow(event, 220, INK_COLORS[1], 16)
      ring(event, 170, [...INK_COLORS, PAPER[0]], 20)
      beams(event, 180, PAPER, 16)
    },
  },
  spiltMilk: {
    spills(event, { burst }) {
      burst(event, { count: 9, colors: MILK, vy: -7, speed: 6, size: 20 })
    },
    drunk({ x, y, reach }, { burst, ring, numbers }) {
      ring({ x, y: y - 30 }, 90, MILK, 18)
      burst({ x, y }, { count: 10, colors: MILK, vy: -8, speed: 5, size: 20 })
      numbers.heal(reach, { x, y: y - 150 })
    },
    slips({ x, y }, { burst }) {
      burst({ x, y }, { count: 8, colors: MILK, vy: -6, speed: 7, size: 20 })
    },
  },
  boilingOver: {
    boils(event, { ring, glow, burst, say, shakeBy }, run) {
      for (const reach of [110, 190]) ring(event, reach, STEAM, 22)
      if (event.reach > 0) ring(event, event.reach, STEAM, 28)
      glow(event, 260, "#ffb84a", 22)
      const flies = { vy: -11, speed: 8, size: 30, inFront: 5 }
      burst(event, { count: 20, colors: STEAM, ...flies })
      const at = { x: event.x, y: event.y - 140 }
      say("tweeet!", at, { color: "#ffb84a", busy: mustBeSeen(run) })
      shakeBy(12)
    },
    steams(event, { ring, burst }) {
      ring(event, event.reach, STEAM, 16)
      burst(event, { count: 8, colors: STEAM, speed: 12, size: 24 })
    },
  },
  oldGrudges: {
    settled(event, { burst, ring, say }, run) {
      ring(event, 110, GOLD, 18)
      burst(event, { count: 12, colors: PAPER, vy: -7, speed: 8, size: 30 })
      const at = { x: event.x, y: event.y - 90 }
      say("settled!", at, {
        color: PAPER[1],
        size: 0.75,
        busy: mustBeSeen(run),
      })
    },
  },
  wholeFamily: {
    comes(event, { ring, glow }) {
      ring(event, 260, GOLD, 24)
      glow(event, 260, GOLD[1], 16)
    },
    strikes(event, { crack, burst, shakeBy }) {
      crack(event, { reach: 130, colors: PAPER, count: 8 })
      burst(event, { count: 6, colors: GOLD, speed: 10, size: 22 })
      shakeBy(8)
    },
  },
  evensong: {
    begins(event, { ring, glint }) {
      for (const reach of [80, 140]) ring(event, reach, GOLD, 22)
      glint(event, 1.4, GOLD[1])
    },
    rings(event, { ring, glow }) {
      ring(event, event.reach, GOLD, 18)
      ring(event, event.reach * 0.6, PAPER, 14)
      glow(event, event.reach * 0.6, GOLD[1], 9)
    },
  },
  rudeFlowers: {
    spits(event, { burst }) {
      const colors = ["#f48ae0", "#7ad86a", "#ffe08a"]
      burst(event, { count: 6, colors, vy: -3, speed: 6, size: 18 })
    },
  },
  bakersDozen: {
    bang(event, { burst, ring, glow, shakeBy }) {
      ring(event, event.reach, FLOUR, 20)
      glow(event, event.reach, "#ffd9a0", 11)
      burst(event, {
        count: 20,
        colors: FLOUR,
        speed: 15,
        size: 32,
        inFront: 4,
      })
      shakeBy(11)
    },
  },
  nestEgg: {
    "falls out"(event, { burst, glint }) {
      burst(event, { count: 8, colors: SHELL, vy: -6, speed: 6, size: 20 })
      glint(event, 1.3, GOLD[1])
    },
  },
  looseStitch: {
    pulls(event, { ring }) {
      ring(event, event.reach, THREAD, 20)
    },
    trips(event, tools) {
      link(tools, event, event.to, THREAD[0])
    },
  },
  dripDrip: {
    splashes(event, { burst, ring }) {
      ring(event, Math.max(70, event.reach), HONEY, 16)
      burst(event, { count: 9, colors: HONEY, vy: -4, speed: 8, size: 22 })
    },
    sticks(event, { burst }) {
      burst(event, { count: 6, colors: HONEY, speed: 4, size: 18 })
    },
  },
  welcomeMat: {
    trips(event, { burst, dust, say }, run) {
      const colors = ["#3aa890", "#ffd45a", "#58c4a8"]
      burst(event, { count: 9, colors, vy: -7, speed: 6, size: 24 })
      dust(event, { count: 6, speed: 8 })
      const at = { x: event.x, y: event.y - 100 }
      say("mind the mat!", at, {
        color: "#a8f0d8",
        size: 0.7,
        busy: mustBeSeen(run),
      })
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
  looseShoe: {
    flies(event, { burst, ring }) {
      ring(event, 60, GOLD, 13)
      burst(event, { count: 6, colors: GOLD, vy: -5, speed: 6, size: 18 })
    },
  },
  secondWave: {
    rolls(event, { burst, ring }) {
      ring(event, 120, SEA, 18)
      burst(event, { count: 14, colors: SEA, vy: -9, speed: 7, size: 26 })
    },
  },
  barnacles: {
    snap(event, { burst, crack }) {
      crack(event, { reach: 80, colors: SEA, count: 6 })
      burst(event, {
        count: 5,
        colors: ["#e8e0f4", ...SEA],
        speed: 7,
        size: 18,
      })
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
