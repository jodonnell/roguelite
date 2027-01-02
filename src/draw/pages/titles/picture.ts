import { Container, Graphics } from "pixi.js"
import type { Light } from "@/src/draw/glass/filter"
import { smoothFrom } from "@/src/draw/between"
import { firstName } from "@/src/draw/firstName"
import { drawHero } from "@/src/draw/hero"
import { INK } from "@/src/draw/look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import type { TitleChoice } from "@/src/session/menu"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { newsAt } from "@/src/sim/news"
import type { Run } from "@/src/sim/state"
import type { Glow } from "../glow"
import type { Hands, Page } from "../page"
import { createSurface } from "../surface"
import { HOW_TO_CLOSE, say } from "../text"
import { createTurner } from "../turner"
import type { PictureName } from "./asked"
import { createChoices, type Place } from "./choices"

/*
 * What the titles to choose from share: glass, a hero, and the choices. A picture says
 * what there is on it and how its light moves. Who stands on it is who one goes on with.
 */

type Now = Readonly<{
  seconds: number
  /** Since its glass was there, in seconds. */
  time: number
  glow: Pick<Glow, "turn" | "flash">
  /** Where that is which one has chosen. */
  chosen: Readonly<{ x: number; y: number }>
}>

type Picture = Readonly<{
  /** What moves before the glass. */
  view: Container
  /** Moves all of it, and gives the lights: the most important first. */
  draw: (now: Now) => readonly Light[]
}>

export type PictureTitle = Readonly<{
  place: Place
  /**
   * `heroOf` draws the one that goes first, the one after it, and so on. While somebody is
   * still in the castle, it is always that one.
   */
  create: (heroOf: (turn: number) => Container) => Picture
}>

/** The bellguard goes first, as the whole game is about a bell. */
const NAMES: readonly HeroName[] = [
  "bellguard",
  ...(Object.keys(heroes) as HeroName[]).filter((name) => name !== "bellguard"),
]
/** What is asked lies on dark glass of this size. */
const ASKED = { wide: 760, high: 130 }

export const createPictureTitle = (
  hands: Hands,
  plate: PictureName,
  { place, create }: PictureTitle,
): Page => {
  const surface = createSurface(plate)
  const before = new Container()
  let picture: Picture | null = null
  /** Whoever is still in the castle. */
  let waiting: Run | null = null
  const heroOf = (turn: number) =>
    waiting
      ? drawHero(waiting.heir.hero, waiting.gear.worn, waiting.weapon)
      : drawHero(NAMES[turn % NAMES.length])

  const choices = createChoices(hands, place)
  const isMiddle = place.side === "middle"
  const middle = place.x + (isMiddle ? 0 : ASKED.wide / 2)
  const refused = say(HOW_TO_CLOSE, middle, place.y - 92, {
    size: 30,
    wrap: ASKED.wide,
  })
  /** Whoever wants to begin is asked here, right above the two answers. */
  const question = say("", middle, place.y - 122, {
    size: 40,
    wrap: ASKED.wide - 60,
  })
  // All else is in the dark meanwhile.
  const shade = new Graphics()
    .rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT)
    .fill({ color: INK, alpha: 0.6 })
    .roundRect(
      middle - ASKED.wide / 2 - 20,
      question.y - ASKED.high / 2,
      ASKED.wide + 40,
      STAGE_HEIGHT - question.y,
      16,
    )
    .fill({ color: INK, alpha: 0.72 })
  const text = new Container({
    children: [shade, question, choices.view, refused],
  })
  const view = new Container({
    children: [
      surface.view,
      createTurner(hands, () => hands.menu.pointAtTitle(shown[0])),
      before,
      text,
    ],
  })
  /** Flashes no more than the player wants. */
  const calm = (glow: Glow): Pick<Glow, "turn" | "flash"> => {
    const soften = (way: Parameters<Glow["flash"]>[1] = {}) => ({
      ...way,
      flash: (way.flash ?? 0) * hands.comfort.flashes,
    })
    return {
      turn: (group, level, way) => glow.turn(group, level, soften(way)),
      flash: (group, way) => glow.flash(group, soften({ flash: 1, ...way })),
    }
  }
  let time = 0
  let shown: readonly TitleChoice[] = ["begin"]
  let asking = 0

  const renew = (kept: Run | null) => {
    waiting = kept
    if (!picture) return
    picture.view.destroy({ children: true })
    picture = null
  }

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter() {},
    draw({ screen, legacy }, { seconds, shown: part }) {
      if (screen.name === "title") {
        shown = screen.choices
        const { kept, isAsking } = screen
        if (kept !== waiting) renew(kept)
        if (kept) {
          const first = firstName(kept.heir.name)
          choices.nameFirst("goOn", `Go on with ${first}`)
          const rich =
            kept.gold > 0 ? `, with ${kept.gold.toLocaleString("en")} gold` : ""
          question.text = `${first} is still in the castle${rich}. Giving up counts as dying.`
        }
        const way = isAsking ? 1 : -1
        asking = Math.max(0, Math.min(1, asking + way * seconds * 5))
      }
      shade.alpha = question.alpha = asking
      shade.visible = question.visible = asking > 0
      text.alpha = part
      refused.visible = hands.menu.quitting === "refused"
      const isNew =
        shown.includes("chronicle") && newsAt(legacy, "chronicle").length > 0
      choices.draw(shown, isNew, time)
      const glow = surface.glow()
      let lights: readonly Light[] = []
      if (glow) {
        time += seconds
        if (!picture) {
          picture = create(heroOf)
          before.addChild(picture.view)
        }
        lights = picture.draw({
          seconds,
          time,
          glow: calm(glow),
          chosen: choices.chosen,
        })
      }
      before.alpha = part * smoothFrom(0, 0.5, time)
      surface.draw(seconds, part, lights)
    },
  }
}
