import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { createPart, preloadGlass } from "./glass/part"
import type { Glass } from "./glass/paintPart"
import { createFoeFigure } from "./foes/figure"
import { foeGlasses } from "./foes/index"
import { disc } from "./foes/pieces"
import { limb } from "./glass/shapes"
import { easeOut } from "./pose"
import { FLOP_AIMS, huffkin } from "@/src/sim/foes/huffkin"
import { treble } from "@/src/sim/foes/treble"
import { createFoe } from "@/src/sim/stepFoes"
import { INK } from "./look"

/*
 * What is seen around Huffkin and Dame Treble, and isn't one of them: what they
 * throw at each other's heads in a quarrel, that one is out of breath, where she will come down, and what
 * is heard of them when all is over.
 */

type DuetView = Readonly<{
  view: Container
  draw: (run: Run, alpha: number) => void
}>

const DANGER = "#ff3a1e"
const FLOOR = 16 * CELL
const COMING_STEPS = 14

/** What each of them says to the other, over and over: a gust, and a note. */
const bubble = (colors: readonly string[], way: 1 | -1): Glass => [
  {
    points: [
      -44, -26, -26, -46, 10, -50, 42, -34, 48, -4, 30, 20, 4, 25, -14, 48, -16,
      23, -40, 8,
    ].map((value, i) => (i % 2 ? value : value * way)),
    colors,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < -12 ? 0 : 2),
    light: 1.15,
    outer: 6,
  },
]
const PAPER = ["#fff8e4", "#ffeec0"]
const dark = { light: 0.4, outer: 0 }
/** Points along a gust of wind that curls up at its end. */
const gust = Array.from({ length: 16 }, (_, i) => {
  const turn = i * 0.55 - 1.2
  const reach = 23 - i * 1.4
  return [4 + Math.cos(turn) * reach, -12 + Math.sin(turn) * reach]
}).flat()
const puffing: Glass = [
  ...bubble(["#e8b0f0", "#d898e8"], 1),
  {
    points: limb([-34, -30, -14, -36, ...gust], [3, 4.5, 5, 5, 5, 4.5, 4]),
    isSharp: true,
    colors: ["#4a1a60"],
    ...dark,
  },
]
const singing: Glass = [
  ...bubble([...PAPER, "#d8ecf6"], -1),
  disc(-9, 4, 11, 8, "#2a3a80", dark),
  {
    points: [-2, 4, -2, -36, 20, -28, 22, -14, 4, -23, 4, 4],
    isSharp: true,
    colors: ["#2a3a80"],
    ...dark,
  },
]

/** Her own shadow on the floor, as wide as she is, with the gold of her rings at its edge. */
const SHADE = { color: "#1a0a3c", rim: "#ffc640", high: 17 }
const drawShade = (width: number, from = -width / 2) => {
  const { color, rim, high } = SHADE
  const middle = from + width / 2
  return new Graphics()
    .ellipse(middle, 2, width / 2, high)
    .fill({ color, alpha: 0.78 })
    .stroke({ color: rim, width: 3, alpha: 0.75 })
}

/** A note of light, that is in tune. */
const tuned: Glass = [
  disc(-7, 12, 13, 10, "#fff2b8", { light: 1.7, outer: 4 }),
  {
    points: [1, 12, 1, -34, 9, -34, 24, -18, 21, -8, 9, -19, 9, 12],
    isSharp: true,
    colors: ["#ffd45a"],
    light: 1.6,
    outer: 4,
  },
]

/** They come back this long after the last blow, and are there after so long. */
const ENCORE_AFTER = 26
const ENCORE_RISES = 34
const ENCORE_AT = { x: 960, y: 700, apart: 76 }
/** The light around them, from the outside in: how wide, and how strong. */
const GLOWS = [
  [250, 0.08],
  [200, 0.1],
  [150, 0.13],
  [105, 0.16],
] as const
const NOTE_COUNT = 9
const NOTE_EVERY = 11
const NOTE_LIFE = 96

/** Both of them as nothing but light, and for once they play the same tune. */
const createEncore = () => {
  const { x, y, apart } = ENCORE_AT
  const ghosts = (["huffkin", "treble"] as const).map((kind, i) => {
    const way = i ? 1 : -1
    const foe = createFoe(kind, i, x + way * apart, y)
    foe.facing = i ? -1 : 1
    foe.attack = "encore"
    return { foe, figure: createFoeFigure(foeGlasses[kind], i) }
  })
  const notes = Array.from({ length: NOTE_COUNT }, () => createPart(tuned).view)
  const both = new Container({
    children: ghosts.map(({ figure }) => figure.view),
  })
  const light = new Graphics()
  for (const [reach, alpha] of GLOWS) {
    light
      .ellipse(x, y - 95, reach, reach * 0.8)
      .fill({ color: "#ffe9a8", alpha })
  }
  const view = new Container({ children: [light, both, ...notes] })
  return {
    view,
    draw(steps: number) {
      const since = steps - ENCORE_AFTER
      view.visible = since > 0
      if (!view.visible) return
      const part = easeOut(Math.min(1, since / ENCORE_RISES))
      both.alpha = part
      light.alpha = part * (0.85 + 0.15 * Math.sin(since * 0.1))
      for (const { foe, figure } of ghosts) {
        const sway = Math.sin(since * 0.05) * 9
        foe.y = y + (1 - part) * 220 + sway
        foe.wasY = foe.y
        // It is drawn more often than it does a step, or less.
        while (foe.moodSteps < since) {
          foe.moodSteps += 1
          figure.step(foe, false)
        }
        figure.draw(foe, 1)
      }
      notes.forEach((note, i) => {
        const age = since - ENCORE_RISES * 0.6 - i * NOTE_EVERY
        note.visible = age > 0 && age < NOTE_LIFE
        if (!note.visible) return
        const gone = age / NOTE_LIFE
        const way = i % 2 ? 1 : -1
        note.position.set(
          x + apart + way * (40 + easeOut(gone) * (90 + i * 26)),
          y - 190 - gone * 260 + Math.sin(age * 0.12 + i) * 14,
        )
        note.rotation = Math.sin(age * 0.09 + i) * 0.25
        note.scale.set(Math.min(1, age / 9) * 1.05)
        note.alpha = Math.min(1, (1 - gone) * 3)
      })
    },
  }
}

/** From this step of her swoon on, it lies where she will lie. */
const TOPPLES = { height: 14, from: 16, grows: 44 }

/** And where he is about to come down, as wide as he is. */
const drawFlop = () => {
  const { height } = TOPPLES
  const { width } = huffkin
  const g = new Graphics()
  for (let i = 0; i < 3; i += 1) {
    g.rect(-width / 2 + (i * width) / 3, -height, width / 3, height)
      .fill({ color: DANGER, alpha: i % 2 ? 0.55 : 0.75 })
      .stroke({ color: INK, width: 4, alpha: 0.8 })
  }
  return g
}

/** A cloud of breath. Whoever gasps is open, and can be hit. */
const cloud: Glass = [
  disc(-17, 5, 17, 14, "#dff2ff", { light: 1.4, outer: 4.5 }),
  disc(18, 6, 15, 12, "#dff2ff", { light: 1.4, outer: 4.5 }),
  disc(1, -4, 21, 19, "#ffffff", { light: 1.6, outer: 4.5 }),
]
const GASPS = { count: 3, every: 16, rises: 104, aside: 34 }

const createGasps = () => {
  const { count, every, rises, aside } = GASPS
  const clouds = Array.from({ length: count }, () => createPart(cloud).view)
  return {
    view: new Container({ children: clouds }),
    draw(foe: Foe | undefined, alpha: number) {
      clouds.forEach((one, i) => {
        const since = foe ? foe.moodSteps + alpha - 3 - i * every : -1
        one.visible = !!foe && foe.mood === "rest" && since > 0
        if (!foe || !one.visible) return
        const { x, y } = placeOf(foe, alpha)
        const life = count * every
        const part = (since % life) / life
        const way = (i + Math.floor(since / life)) % 2 ? 1 : -1
        one.position.set(
          x + foe.facing * 24 + way * aside * easeOut(part),
          y - foe.height - 6 - rises * easeOut(part),
        )
        one.rotation = way * part * 0.5
        one.scale.set(Math.min(1, part * 6) * (0.75 + part * 0.4))
        one.alpha = Math.min(1, (1 - part) * 2.5)
      })
    },
  }
}

/** Each has the word for so long, and then the other. */
const WORD_STEPS = 22

export const createDuetView = (): DuetView => {
  preloadGlass([puffing, singing, tuned, cloud])
  const his = createPart(puffing).view
  const hers = createPart(singing).view
  const bubbles = new Container({ children: [his, hers] })
  let way: Graphics | null = null
  let encore: ReturnType<typeof createEncore> | null = null
  const landing = drawShade(treble.height, 0)
  const flop = drawFlop()
  const [hisBreath, herBreath] = [createGasps(), createGasps()]
  const view = new Container({
    children: [landing, flop, hisBreath.view, herBreath.view, bubbles],
  })

  const say = (words: Container, foe: Foe, alpha: number, at: number) => {
    const { x, y } = placeOf(foe, alpha)
    const since = foe.moodSteps + alpha
    const turn = Math.floor(since / WORD_STEPS)
    const part = (since % WORD_STEPS) / WORD_STEPS
    words.visible = turn % 2 === at && part < 0.95
    const big = Math.min(1, part * 5) * (1 + 0.25 * Math.exp(-part * 9))
    words.scale.set(big * 0.95)
    // They grow louder, and so larger.
    words.rotation = Math.sin(since * 0.9) * 0.06
    words.position.set(
      x - foe.facing * (at ? 46 : 34),
      y - foe.height - 74 - part * 14,
    )
  }

  return {
    view,
    draw(run, alpha) {
      const { foes } = run.rooms[run.at]
      const him = foes.find(({ kind }) => kind === "huffkin")
      const her = foes.find(({ kind }) => kind === "treble")
      bubbles.visible =
        him?.attack === "quarrel" && him.mood === "rest" && !!her
      if (him && her && bubbles.visible) {
        say(his, him, alpha, 0)
        say(hers, her, alpha, 1)
      }
      // In a quarrel they need theirs for shouting.
      hisBreath.draw(bubbles.visible ? undefined : him, alpha)
      herBreath.draw(bubbles.visible ? undefined : her, alpha)
      landing.visible =
        her?.attack === "timber" &&
        (her.mood === "windup"
          ? her.moodSteps >= TOPPLES.from
          : her.mood === "strike")
      if (her && landing.visible) {
        const { x, y } = placeOf(her, alpha)
        const isFalling = her.mood === "strike"
        // As she topples, her middle moves along with her, and her foot stays.
        const foot = x - (isFalling ? her.aimX : 0)
        landing.position.set(foot + (her.facing * treble.width) / 2, y)
        const since = her.moodSteps + alpha - TOPPLES.from
        const grown = isFalling
          ? 1
          : easeOut(Math.min(1, since / TOPPLES.grows))
        landing.scale.x = her.facing * grown
        landing.alpha = isFalling ? 1 - Math.min(1, her.moodSteps / 10) : 1
      }
      flop.visible =
        him?.attack === "flop" &&
        him.mood === "strike" &&
        !him.isGrounded &&
        him.moodSteps >= FLOP_AIMS
      if (him && flop.visible) {
        flop.position.set(him.aimY, FLOOR)
        flop.scale.x = Math.min(1, (him.moodSteps + alpha - FLOP_AIMS) / 6)
      }
      const { template } = run.castle.rooms[run.at]
      const isOver = run.ending === "won" && template === "organLoft"
      if (isOver) {
        if (!encore) {
          encore = createEncore()
          view.addChild(encore.view)
        }
        encore.draw(run.endingSteps + alpha)
      } else if (encore) {
        encore.view.destroy({ children: true })
        encore = null
      }
      // Once she has come down, that is over, though she still bears its name.
      const isComing =
        her?.attack === "dive" &&
        (her.mood === "windup" || her.mood === "strike")
      if (her && isComing && !way) {
        way = drawShade(her.width * 1.15)
        view.addChildAt(way, 0)
      }
      if (!way) return
      way.visible = !!isComing
      if (!her || !isComing) return
      const { x, y } = placeOf(her, alpha)
      way.position.set(x, FLOOR)
      // It gets larger the nearer she is.
      const near = Math.min(1, Math.max(0, y / FLOOR - 0.3) / 0.6)
      way.scale.set(0.8 + near * 0.35)
      way.alpha =
        her.mood === "windup" ? Math.min(1, her.moodSteps / COMING_STEPS) : 1
    },
  }
}
