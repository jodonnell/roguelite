import { Container, Rectangle } from "pixi.js"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { mix } from "@/src/draw/between"
import { drawHero } from "@/src/draw/hero"
import { STAGE_WIDTH } from "@/src/draw/size"
import { words } from "@/src/draw/words"
import type { TitleChoice } from "@/src/session/menu"
import { createHints } from "./keys"
import type { Hands, Page } from "./page"
import { createSurface } from "./surface"
import { TITLE_SIGN } from "./plates/title"
import { CREAM, GOLD, HOW_TO_CLOSE, say } from "./text"
import { createTurner } from "./turner"

const MIDDLE = STAGE_WIDTH / 2
const SUN = { x: MIDDLE, y: 660 }
/** Where each of the family stands, on both sides of the way up. */
const PLACES = [
  { x: 1236, y: 948 },
  { x: 690, y: 942 },
  { x: 1376, y: 934 },
  { x: 552, y: 930 },
  { x: 1494, y: 922 },
  { x: 424, y: 922 },
  { x: 1632, y: 914 },
  // These stand behind the others, where the meadow is farther away.
  { x: 508, y: 806, size: 0.8 },
  { x: 1426, y: 806, size: 0.8 },
  { x: 340, y: 806, size: 0.8 },
  { x: 1574, y: 806, size: 0.8 },
]

/** How long the sun takes to rise over all of the window, in seconds. */
const DAWN = 5.5

const smooth = (from: number, to: number, value: number) => {
  const part = Math.max(0, Math.min(1, (value - from) / (to - from)))
  return part * part * (3 - 2 * part)
}
/** From the color of the night to its own. */
const tintAt = (light: number) =>
  (Math.round(mix(28, 255, light)) << 16) |
  (Math.round(mix(28, 255, light)) << 8) |
  Math.round(mix(66, 255, light))

/** The ways on, one above the other. A family that has just begun has fewer. */
const CHOICES: Readonly<Record<TitleChoice, string>> = {
  begin: "Begin",
  smallDoor: "The small door",
  daily: "Castle of the day",
  chronicle: "Chronicle",
  options: "Options",
  quit: "Quit",
}
const CHOICE = { middle: TITLE_SIGN.top + 131, height: 60, most: 246 }

/** The first page: a window that comes alight, and a place for a name. */
export const createTitlePage = (hands: Hands): Page => {
  const surface = createSurface("title")
  const family = new Container()
  const names = Object.keys(heroes) as HeroName[]
  names.slice(0, PLACES.length).forEach((name, i) => {
    const hero = drawHero(name)
    const { x, y, size = 1 } = PLACES[i]
    hero.position.set(x, y)
    // All look to the castle.
    hero.scale.set(x < MIDDLE ? size : -size, size)
    if (size < 1) family.addChildAt(hero, 0)
    else family.addChild(hero)
  })
  const name = words("Game Name", MIDDLE, 178, {
    size: 160,
    color: "#ffe9b0",
    hasEdge: true,
  })
  name.style.stroke = { color: "#1b1533", width: 22, join: "round" }
  const hints = createHints(MIDDLE, 0, 38, undefined, GOLD)
  const others = (Object.keys(CHOICES) as TitleChoice[]).map((choice) => {
    const text = CHOICES[choice]
    const label = say(text, MIDDLE, 0, { size: 34, color: CREAM, isBare: true })
    const target = new Container({ eventMode: "static", cursor: "pointer" })
    const half = CHOICE.height / 2
    target.hitArea = new Rectangle(MIDDLE - 170, -half, 340, half * 2)
    target.on("pointerover", () => hands.menu.pointAtTitle(choice))
    target.on("pointertap", () => {
      hands.menu.pointAtTitle(choice)
      hands.press("confirm")
    })
    return { choice, text, label, target }
  })
  const refused = say(HOW_TO_CLOSE, MIDDLE, 268, { size: 30 })
  const text = new Container({
    children: [
      name,
      ...others.flatMap(({ label, target }) => [label, target]),
      hints.view,
      refused,
    ],
  })
  const view = new Container({
    children: [
      surface.view,
      createTurner(hands, () => hands.menu.pointAtTitle("begin")),
      family,
      text,
    ],
  })
  let time = 0
  let isRising = false
  let choices: readonly TitleChoice[] = []

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter() {},
    draw({ screen }, { seconds, shown }) {
      if (screen.name === "title") choices = screen.choices
      const glow = surface.glow()
      if (glow) time += seconds
      if (glow && !isRising) {
        isRising = true
        glow.turn("wall", 0.3)
        glow.turn("sky", 1, { from: SUN, speed: 1000 / DAWN, flash: 0.25 })
        glow.turn("castle", 1, { from: SUN, speed: 700 / DAWN })
        glow.turn("land", 1, {
          from: { x: MIDDLE, y: 780 },
          speed: 760 / DAWN,
        })
      }
      const day = smooth(DAWN * 0.25, DAWN, time)
      family.tint = tintAt(day)
      family.alpha = shown * smooth(0, 0.8, time)
      text.alpha = shown
      refused.visible = hands.menu.quitting === "refused"
      name.alpha = smooth(0.5, 2, time)
      name.y = mix(196, 178, smooth(0.5, 2.4, time))
      const { middle, height, most } = CHOICE
      const apart = Math.min(height, most / choices.length)
      for (const { choice, text: says, label, target } of others) {
        const i = choices.indexOf(choice)
        const y = middle + (i - (choices.length - 1) / 2) * apart
        const isChosen = choice === hands.menu.title
        target.visible = i >= 0
        target.y = label.y = y
        label.visible = i >= 0 && !isChosen
        if (!isChosen) continue
        hints.view.y = y
        hints.draw([["confirm", says]], hands.device())
      }
      surface.draw(seconds, shown, [
        {
          ...SUN,
          reach: 900,
          color: [1, 0.8, 0.45],
          strength: 0.5 * day,
        },
      ])
    },
  }
}
