import { Container } from "pixi.js"
import { candleNames } from "@/src/sim/candles"
import type { EndingPart } from "@/src/sim/endings"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { mix } from "@/src/draw/between"
import { createPerson } from "@/src/draw/candles/person"
import { disc, eyes } from "@/src/draw/foes/pieces"
import type { Light } from "@/src/draw/glass/filter"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart, preloadGlass } from "@/src/draw/glass/part"
import { drawHero } from "@/src/draw/hero"
import { STAGE_WIDTH } from "@/src/draw/size"
import { createHints } from "./keys"
import type { Hands, Page } from "./page"
import { ENDING_WORDS, FACE } from "./plates/ending"
import { createSteps } from "./steps"
import { createSurface } from "./surface"
import { createTurner } from "./turner"
import { GOLD, say } from "./text"

type Look = "awake" | "sleepy" | "asleep" | "smiling"

const at = [
  [-84, 0],
  [84, 0],
] as const
const face = { at, size: 46, white: "#ffe9a0", rage: "#1a1030" }
const NIGHT = "#1a1030"
const mouth = (y: number, a: number, b: number) =>
  disc(0, y, a, b, NIGHT, { light: 0.4, outer: 6 })
const cheeks = [-1, 1].map((side) =>
  disc(side * 138, 56, 26, 17, "#ff9ccc", { light: 1.05, outer: 4 }),
)
const smile: Glass[number] = {
  points: [-58, 70, -26, 90, 0, 94, 26, 90, 58, 70, 30, 104, 0, 110, -30, 104],
  colors: [NIGHT],
  light: 0.4,
  outer: 3,
}

/** The windows of the castle are its eyes, and its door is its mouth. */
const looks: Readonly<Record<Look, Glass>> = {
  awake: [...cheeks, ...eyes(face, "wide"), mouth(84, 26, 16)],
  sleepy: [...cheeks, ...eyes(face, "tired"), mouth(88, 40, 30)],
  asleep: [...cheeks, ...eyes(face, "shut"), mouth(86, 15, 10)],
  smiling: [...cheeks, ...eyes(face, "shut"), smile],
}

type Told = Readonly<{
  title: string
  lines: readonly string[]
  /** How it looks as each of the lines is told. */
  looks: readonly Look[]
  candles: number
  isMorning?: boolean
}>

/** The end of the story, in three parts. */
const PARTS: Readonly<Record<EndingPart, Told>> = {
  1: {
    title: "Five more minutes",
    lines: [
      "The bell is quiet. The castle yawns, turns over, and pulls the hills up to its chin.",
      "It has walked about in the night for a hundred years. It cannot sleep, you see.",
      "Somebody ought to leave a candle at the gate.",
    ],
    looks: ["sleepy", "awake", "awake"],
    candles: 1,
  },
  2: {
    title: "What was under the bed",
    lines: [
      "By the light of the candles the family sees its face. It is afraid of the dark.",
      "All that prowls in its halls are its bad dreams. It was never after your gold.",
      "It only wanted somebody to come in and look.",
    ],
    looks: ["awake", "awake", "sleepy"],
    candles: 5,
  },
  3: {
    title: "Good night, castle",
    lines: [
      "Ten candles, and all of the family on the edge of the bed. The castle counts them.",
      "It gets as far as seven.",
      "In the morning it was a house, with a kettle on, and room for everybody.",
    ],
    looks: ["awake", "asleep", "smiling"],
    candles: 10,
    isMorning: true,
  },
}
/** When each line is told, and how long it takes to come. */
const LINE_AT = [1, 4.2, 7.4]
const LINE_SECONDS = 0.9
/** How long the morning takes. */
const DAWN = 3

/** Where the candles stand, on the edge of the bed. */
const candleX = (i: number, count: number) =>
  960 + (i - (count - 1) / 2) * (count > 5 ? 104 : 170)
/** And the family, on the hills on both sides. */
const PLACES = [
  { x: 300, y: 648 },
  { x: 1626, y: 650 },
  { x: 452, y: 664 },
  { x: 1476, y: 666 },
  { x: 578, y: 652 },
]

export const createEndingPage = (hands: Hands): Page => {
  const surface = createSurface("ending")
  const title = say("", STAGE_WIDTH / 2, 54, { size: 60, color: GOLD })
  const parts = Object.entries(looks).map(([name, glass]) => ({
    name: name as Look,
    view: createPart(glass).view,
  }))
  const head = new Container({
    ...FACE,
    children: parts.map(({ view }) => view),
  })
  const family = new Container()
  const candles = new Container()
  const lines = LINE_AT.map((_, i) =>
    say("", ENDING_WORDS.x, ENDING_WORDS.top + 46 + i * 54, {
      size: 33,
      isBare: true,
    }),
  )
  const hints = createHints(ENDING_WORDS.x, 1008, 28)
  const content = new Container({
    children: [title, head, family, candles, ...lines, hints.view],
  })
  const view = new Container({
    children: [surface.view, createTurner(hands), content],
  })
  let told: Told | null = null
  let isLit = false
  let time = 0
  let dawn = 0
  let people: ReturnType<typeof createPerson>[] = []
  const stepsIn = createSteps()

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter({ screen }) {
      if (screen.name !== "ending") return
      preloadGlass(Object.values(looks))
      told = PARTS[screen.part]
      time = 0
      dawn = 0
      isLit = false
      surface.glow()?.darken()
      title.text = told.title
      told.lines.forEach((text, i) => {
        lines[i].text = text
      })
      for (const from of [family, candles]) {
        for (const child of from.removeChildren()) {
          child.destroy({ children: true })
        }
      }
      const names = Object.keys(heroes) as HeroName[]
      const { hero } = screen.run.heir
      // At first there is only the one who won. For the last part all come.
      const here =
        screen.part === 1
          ? [hero]
          : screen.part === 2
            ? [hero, ...names.filter((name) => name !== hero)].slice(0, 3)
            : names.slice(0, PLACES.length)
      here.forEach((name, i) => {
        const { x, y } = PLACES[i]
        const one = drawHero(name)
        one.position.set(x, y)
        one.scale.set(x < 960 ? 1.15 : -1.15, 1.15)
        family.addChild(one)
      })
      const { candles: count } = told
      people = Array.from({ length: count }, (_, i) => {
        const person = createPerson(candleNames[i])
        const stand = new Container({
          x: candleX(i, count),
          y: ENDING_WORDS.top - 8,
          children: [person.view],
        })
        stand.scale.set(count > 5 ? 0.6 : 0.8)
        candles.addChild(stand)
        return person
      })
    },
    draw(_, { seconds, shown }) {
      if (!told) return
      time += seconds
      const glow = surface.glow()
      if (glow && !isLit) {
        isLit = true
        glow.turn("wall", 0.25)
        glow.turn("frame", 0.7)
        glow.turn("panel", 0.8)
        glow.turn("night", 0.8, { from: { x: 1420, y: 250 }, speed: 900 })
        glow.turn("morning", 0.2)
        glow.turn("moon", 1, { from: { x: 1420, y: 250 }, speed: 300 })
        for (const group of ["bed", "castle", "cap", "quilt"]) {
          glow.turn(group, group === "bed" ? 0.95 : 0.75, {
            from: { x: 960, y: 800 },
            speed: 700,
          })
        }
      }
      const line = LINE_AT.findLastIndex((from) => time >= from)
      const look = told.looks[Math.max(0, line)]
      for (const { name, view } of parts) view.visible = name === look
      const isAsleep = look === "asleep" || look === "smiling"
      const breath = Math.sin(time * (isAsleep ? 1.5 : 2.4))
      head.scale.set(
        1 - breath * 0.008,
        1 + breath * (isAsleep ? 0.024 : 0.012),
      )
      head.y = FACE.y + breath * (isAsleep ? 5 : 2)
      lines.forEach((text, i) => {
        text.alpha = Math.max(
          0,
          Math.min(1, (time - LINE_AT[i]) / LINE_SECONDS),
        )
      })
      if (told.isMorning && line === 2) {
        if (dawn === 0 && glow) {
          glow.turn("morning", 1, { from: FACE, speed: 700 / DAWN, flash: 0.4 })
          glow.turn("moon", 0.25)
          for (const group of ["bed", "castle", "cap", "quilt", "frame"]) {
            glow.turn(group, 1, { from: FACE, speed: 1000 / DAWN, flash: 0.3 })
          }
        }
        dawn = Math.min(1, dawn + seconds / DAWN)
      }
      const steps = stepsIn(seconds)
      people.forEach((person, i) => {
        // One after the other is lit.
        const isBurning = time > 0.8 + i * 0.22
        for (let step = 0; step < steps; step += 1) person.step(isBurning)
        person.draw(seconds, false)
      })
      const light = Math.round(mix(176, 255, dawn))
      family.tint = (light << 16) | (light << 8) | 255
      hints.draw(
        time > LINE_AT[1] ? [["confirm", "Go on"]] : [],
        hands.device(),
      )
      content.alpha = shown
      const { candles: count } = told
      const lights: Light[] = people.slice(0, 6).map((_, i) => ({
        x: candleX(
          (i * (count - 1)) / Math.max(1, Math.min(count, 6) - 1),
          count,
        ),
        y: 690,
        reach: 300,
        color: [1, 0.8, 0.5],
        strength: 0.45 * Math.min(1, time / 2),
      }))
      if (dawn > 0) {
        const { x, y } = FACE
        const strength = 0.45 * dawn
        lights.push({ x, y, reach: 900, color: [1, 0.8, 0.5], strength })
      }
      surface.draw(seconds, shown, lights)
    },
  }
}
