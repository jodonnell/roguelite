import { Container, Graphics, Rectangle } from "pixi.js"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { newsAt } from "@/src/sim/news"
import { mix, smoothFrom } from "@/src/draw/between"
import { drawHero } from "@/src/draw/hero"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { words } from "@/src/draw/words"
import type { TitleChoice } from "@/src/session/menu"
import type { Device } from "@/src/session/buttons"
import { keysOf } from "./keys"
import type { Hands, Page } from "./page"
import { firstName } from "@/src/draw/firstName"
import { INK } from "@/src/draw/look"
import { createNewsStar } from "./newsStar"
import { createSurface } from "./surface"
import { TITLE_SILL } from "./plates/title"
import { CREAM, GOLD, HOW_TO_CLOSE, say } from "./text"
import { createTurner } from "./turner"
import { createWaiting } from "./waiting"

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

/** If its glass never comes, the name is there without it after so many seconds. */
const LONGEST_WAIT = 6

/** From the color of the night to its own. */
const tintAt = (light: number) =>
  (Math.round(mix(28, 255, light)) << 16) |
  (Math.round(mix(28, 255, light)) << 8) |
  Math.round(mix(66, 255, light))

/** The ways on, side by side. A family that has just begun has fewer. */
export const CHOICES: Readonly<Record<TitleChoice, string>> = {
  goOn: "Go on",
  giveUp: "Give up this run",
  begin: "Begin",
  smallDoor: "The small door",
  daily: "Castle of the day",
  chronicle: "Chronicle",
  options: "Settings",
  quit: "Quit",
}
/** So wide is the frame around it. */
const SILL_FRAME = 21
const CHOICE = {
  size: 36,
  /** Between two of them is room for the key of the one that is chosen. */
  between: 118,
  /** If they wouldn't fit otherwise, they move together before they get smaller. */
  least: 84,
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
  const goOn = others.filter(({ choice }) => choice === "goOn")[0]
  const row = new Container({ x: TITLE_SILL.x, y: TITLE_SILL.y - 1 })
  /** At the upper right of the chronicle, while there is something new in it. */
  const star = createNewsStar()
  row.addChild(
    ...others.flatMap(({ label, target }) => [label, target]),
    cap,
    star.view,
  )
  const refused = say(HOW_TO_CLOSE, MIDDLE, 268, { size: 30 })
  /** Whoever wants to begin is asked here, right above the two answers. */
  const question = say("", MIDDLE, 888, { size: 40, wrap: 1300 })
  const sill = {
    left: MIDDLE - TITLE_SILL.width / 2 - SILL_FRAME,
    right: MIDDLE + TITLE_SILL.width / 2 + SILL_FRAME,
    top: TITLE_SILL.y - TITLE_SILL.height / 2 - SILL_FRAME,
  }
  // All but the sill is in the dark meanwhile.
  const shade = new Graphics()
    .rect(0, 0, STAGE_WIDTH, sill.top)
    .rect(0, sill.top, sill.left, STAGE_HEIGHT - sill.top)
    .rect(sill.right, sill.top, sill.left, STAGE_HEIGHT - sill.top)
    .fill({ color: INK, alpha: 0.6 })
    .roundRect(MIDDLE - 640, 842, 1280, 90, 12)
    .fill({ color: INK, alpha: 0.72 })
  /** Whoever is still in the castle, in a small window of its own. */
  const waiting = createWaiting(() => {
    hands.menu.pointAtTitle("goOn")
    hands.press("confirm")
  })
  const text = new Container({
    children: [name, shade, question, waiting.view, row, refused],
  })
  const view = new Container({
    children: [
      surface.view,
      createTurner(hands, () => hands.menu.pointAtTitle(choices[0])),
      family,
      text,
    ],
  })
  let time = 0
  /** For how long the glass has been waited for, in seconds. */
  let waited = 0
  let isRising = false
  let choices: readonly TitleChoice[] = ["begin"]
  let asking = 0

  /** They stay where they are, whichever is chosen. */
  const layChoices = () => {
    const { least, most } = CHOICE
    const here = others.filter(({ choice }) => choices.includes(choice))
    const bare = here.reduce((sum, { label }) => sum + label.width, 0)
    const fitting = (most - bare) / here.length
    const between = Math.max(least, Math.min(CHOICE.between, fitting))
    const wide = bare + between * here.length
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
      if (screen.name === "title") {
        choices = screen.choices
        const { kept, isAsking } = screen
        waiting.show(kept)
        if (kept) {
          const { heir, gold } = kept
          const first = firstName(heir.name)
          goOn.label.text = `Go on with ${first}`
          const rich =
            gold > 0 ? `, with ${gold.toLocaleString("en")} gold` : ""
          question.text = `${first} is still in the castle${rich}. Giving up counts as dying.`
        }
        const way = isAsking ? 1 : -1
        asking = Math.max(0, Math.min(1, asking + way * seconds * 5))
      }
      shade.alpha = question.alpha = asking
      const glow = surface.glow()
      waited += seconds
      if (glow || waited > LONGEST_WAIT) time += seconds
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
      const day = smoothFrom(DAWN * 0.25, DAWN, time)
      family.tint = tintAt(day)
      family.alpha = shown * smoothFrom(0, 0.8, time)
      text.alpha = shown
      refused.visible = hands.menu.quitting === "refused"
      name.alpha = smoothFrom(0.5, 2, time)
      name.y = mix(196, 178, smoothFrom(0.5, 2.4, time))
      waiting.draw(smoothFrom(1.2, 2.4, time))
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
