import { Container, Rectangle } from "pixi.js"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { newsAt } from "@/src/sim/news"
import { mix } from "@/src/draw/between"
import { drawHero } from "@/src/draw/hero"
import { STAGE_WIDTH } from "@/src/draw/size"
import { words } from "@/src/draw/words"
import type { TitleChoice } from "@/src/session/menu"
import type { Device } from "@/src/session/buttons"
import { keysOf } from "./keys"
import type { Hands, Page } from "./page"
import { createNewsStar } from "./newsStar"
import { createSurface } from "./surface"
import { TITLE_SILL } from "./plates/title"
import { CREAM, GOLD, HOW_TO_CLOSE, say } from "./text"
import { createTurner } from "./turner"

const MIDDLE = STAGE_WIDTH / 2
const SUN = { x: MIDDLE, y: 660 }
/** Where each of the family stands, on both sides of the way up. */
const PLACES = [
  { x: 1190, y: 944 },
  { x: 736, y: 940 },
  { x: 1346, y: 934 },
  { x: 580, y: 930 },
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

/** The ways on, side by side. A family that has just begun has fewer. */
const CHOICES: Readonly<Record<TitleChoice, string>> = {
  begin: "Begin",
  smallDoor: "The small door",
  daily: "Castle of the day",
  chronicle: "Chronicle",
  options: "Options",
  quit: "Quit",
}
const CHOICE = {
  size: 36,
  /** Between two of them is room for the key of the one that is chosen. */
  between: 118,
  most: TITLE_SILL.width - 30,
}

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
  const name = words("The Glass Belfry", MIDDLE, 178, {
    size: 160,
    color: "#ffe9b0",
    hasEdge: true,
  })
  name.style.stroke = { color: "#1b1533", width: 22, join: "round" }
  /** The key that takes the chosen one, before its words. */
  const cap = new Container()
  let capFor: Device | null = null
  const others = (Object.keys(CHOICES) as TitleChoice[]).map((choice) => {
    const text = CHOICES[choice]
    const label = say(text, 0, 0, { size: CHOICE.size, isBare: true })
    const target = new Container({ eventMode: "static", cursor: "pointer" })
    target.on("pointerover", () => hands.menu.pointAtTitle(choice))
    target.on("pointertap", () => {
      hands.menu.pointAtTitle(choice)
      hands.press("confirm")
    })
    return { choice, label, target }
  })
  const row = new Container({ x: TITLE_SILL.x, y: TITLE_SILL.y - 1 })
  /** At the upper right of the chronicle, while there is something new in it. */
  const star = createNewsStar()
  row.addChild(
    ...others.flatMap(({ label, target }) => [label, target]),
    cap,
    star.view,
  )
  const refused = say(HOW_TO_CLOSE, MIDDLE, 268, { size: 30 })
  const text = new Container({
    children: [name, row, refused],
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

  /** They stay where they are, whichever is chosen. */
  const layChoices = () => {
    const { between, most } = CHOICE
    const here = others.filter(({ choice }) => choices.includes(choice))
    const wide = here.reduce((sum, { label }) => sum + label.width + between, 0)
    // The first has a key before it too.
    let x = -(wide - between) / 2 + between / 3
    row.scale.set(Math.min(1, most / wide))
    for (const { choice, label, target } of others) {
      const isHere = here.some((other) => other.choice === choice)
      const isChosen = choice === hands.menu.title
      label.visible = target.visible = isHere
      if (!isHere) continue
      label.x = x + label.width / 2
      label.style.fill = isChosen ? GOLD : CREAM
      target.hitArea = new Rectangle(
        x - between / 2,
        -46,
        label.width + between,
        92,
      )
      if (choice === "chronicle") {
        star.view.position.set(x + label.width + 18, -20)
      }
      if (isChosen) cap.x = x - cap.width - 12
      x += label.width + between
    }
  }

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter() {},
    draw({ screen, legacy }, { seconds, shown }) {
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
      layChoices()
      const isNew =
        choices.includes("chronicle") && newsAt(legacy, "chronicle").length > 0
      star.draw(isNew, time)
      const device = hands.device()
      if (capFor !== device) {
        capFor = device
        for (const child of cap.removeChildren()) {
          child.destroy({ children: true })
        }
        cap.addChild(keysOf("confirm", device))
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
