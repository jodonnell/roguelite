import { Container, Graphics, Rectangle, type Text } from "pixi.js"
import { mix } from "@/src/draw/between"
import { findLooks } from "@/src/draw/finds/index"
import { createFindStage } from "@/src/draw/finds/stage"
import { createPart } from "@/src/draw/glass/part"
import { lancet } from "@/src/draw/glass/shapes"
import { INK } from "@/src/draw/look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { createSpring } from "@/src/draw/spring"
import { type FindName, findOf } from "@/src/sim/finds"
import type { Offer } from "@/src/sim/finds/find"
import { priceOf } from "@/src/sim/finds/offers"
import { pairOf } from "@/src/sim/finds/pairs"
import { countOfTheme, type Theme, themes } from "@/src/sim/finds/themes"
import type { Run } from "@/src/sim/state"
import { lootGlass } from "../things/loot"
import { createHints } from "./keys"
import type { Hands, Page } from "./page"
import {
  CARD_OUTLINES,
  CARD_HIGH,
  CARD_PANEL,
  CARD_PICTURE,
  CARD_WIDTH,
  CARD_WINDOWS,
  INSTEAD,
} from "./plates/cards"
import { createSteps } from "./steps"
import { createSurface } from "./surface"
import {
  createPurse,
  CREAM,
  drawCoin,
  fitTo,
  GOLD,
  PALE,
  ROSE,
  say,
  SEA,
} from "./text"

const MIDDLE = STAGE_WIDTH / 2
const WIDTH = CARD_WIDTH - 60
/** Small and over all, as it is among those that the hero has. */
const EMBLEM = { y: -160, size: 0.8 }
/** How large the stage is on which the hero shows what a find does. */
const STAGE_SCALE = 0.63
const THEME_COLORS: Readonly<Record<Theme, string>> = {
  fire: "#b4f05e",
  crits: "#ffd45e",
  thorns: "#ff9ad0",
  spells: "#c8a4ff",
  helpers: "#8ff0d8",
}

/** First, second and so on, as far as anybody gets. */
const NTH = ["1st", "2nd", "3rd", "4th", "5th"]

/** What comes of this one together with those that the hero has. */
const goesWith = (name: FindName, has: readonly FindName[]): string[] => {
  const pair = pairOf(name, has)
  const other = pair?.both.find((one) => one !== name)
  const { theme } = findOf(name)
  const { name: called, more } = themes[theme]
  const before = countOfTheme(has, theme)
  return [
    ...(pair && other ? [`With ${findOf(other).name}: ${pair.line}`] : []),
    ...(before > 0
      ? [`${NTH[before] ?? "Another"} of ${called}: ${more}`]
      : []),
  ]
}

/** What a find does comes first. What it is called and says of itself is below. */
const createWords = (name: FindName, has: readonly FindName[]) => {
  const { name: title, line, does, more } = findOf(name)
  const small = { isBare: true, wrap: WIDTH }
  const parts = [
    { text: say(does, 0, 0, { ...small, size: 38, color: CREAM }), after: 8 },
  ]
  if (more) {
    parts.push({
      text: say(more, 0, 0, { ...small, size: 25, color: CREAM }),
      after: 8,
    })
  }
  parts[parts.length - 1].after = 14
  for (const together of goesWith(name, has)) {
    parts.push({
      text: say(together, 0, 0, { ...small, size: 25, color: SEA }),
      after: 14,
    })
  }
  parts.push(
    {
      text: fitTo(
        say(title, 0, 0, { size: 26, color: GOLD, isBare: true }),
        WIDTH,
      ),
      after: 3,
    },
    { text: say(line, 0, 0, { ...small, size: 21, color: PALE }), after: 0 },
  )
  const high = parts.reduce(
    (sum, { text, after }) => sum + text.height + after,
    0,
  )
  // It is as much in the middle of its pane as it can be.
  const scale = Math.min(1, (CARD_PANEL - 84) / high)
  const view = new Container({ scale })
  let y = Math.max(68, (CARD_PANEL - high * scale) / 2 + 22)
  view.y = y
  y = 0
  for (const { text, after } of parts) {
    text.anchor.set(0.5, 0)
    text.y = y
    y += text.height + after
    view.addChild(text)
  }
  return view
}

/** Something short on a plate of its own, as wide as it has to be. */
const createTag = (words: Text, color: string, coin?: Container) => {
  const room = coin ? 46 : 0
  const wide = words.width + room + 40
  const back = new Graphics().roundRect(-wide / 2, -25, wide, 50, 25)
  back.fill("#1b1533").stroke({ color, width: 4 })
  words.x = room / 2
  if (coin) coin.x = -wide / 2 + 32
  return new Container({ children: [back, ...(coin ? [coin] : []), words] })
}

/** One card, from where the middle of its sky is. */
const createCard = (
  name: FindName,
  slot: number,
  { run, stage }: { run: Run; stage: ReturnType<typeof createFindStage> },
  price: number | null,
  isNew: boolean,
) => {
  const { x, y } = CARD_WINDOWS[slot]
  const picture = new Container({
    y: EMBLEM.y,
    children: [createPart(findLooks[name].emblem).view],
  })
  const words = createWords(name, run.finds.has)
  words.y += CARD_PICTURE - CARD_PANEL
  const middle = new Container({ x, y: y - CARD_PICTURE })
  const foot = CARD_PICTURE - CARD_PANEL
  const shape = new Graphics()
    .poly([...lancet(0, CARD_PICTURE, CARD_WIDTH, CARD_HIGH)])
    .fill("#ffffff")
  const show = new Container({
    children: [stage.view],
    scale: STAGE_SCALE,
    x: -stage.middle.x * STAGE_SCALE,
    y: foot - 8 - stage.middle.y * STAGE_SCALE,
  })
  const seen = new Container({ children: [shape, show], mask: shape })
  stage.show(name, run)
  const { theme } = findOf(name)
  const called = say(themes[theme].name, 0, -1, {
    size: 27,
    color: THEME_COLORS[theme],
    isBare: true,
  })
  const kind = createTag(called, THEME_COLORS[theme])
  kind.y = foot + 34
  middle.addChild(seen, picture, words, kind)
  const tag = price === null ? null : say(String(price), 0, 0, { size: 34 })
  if (tag) {
    const coin = new Graphics()
    drawCoin(coin, 0, 0, 19)
    const plate = createTag(tag, "#ffc23e", coin)
    plate.position.set(96, foot + 34)
    kind.x = -84
    middle.addChild(plate)
  }
  const hop = createSpring(0, { stiffness: 0.16, damping: 0.76 })
  let near = 0
  // They come one after the other, but for those that were there before.
  let age = isNew ? -slot * 0.09 : 1
  return {
    name,
    slot,
    view: middle,
    hop: () => hop.kick(7),
    /** Only on the one that is looked at does anything happen. */
    step(isChosen: boolean) {
      hop.step(0)
      if (isChosen && age > 0.3) stage.step()
    },
    /** The stage is there for the next card as well. */
    leave: () => show.removeChildren(),
    draw(isChosen: boolean, time: number, seconds: number, gold: number) {
      near += ((isChosen ? 1 : 0) - near) * (1 - Math.exp(-seconds * 12))
      const up = hop.now()
      age += seconds
      const grown = Math.max(0, Math.min(1, age / 0.26))
      const over = grown * (1 + 0.28 * Math.sin(grown * Math.PI))
      const size = EMBLEM.size * mix(0.88, 1, near) * over
      picture.y = EMBLEM.y - up - near * 4 * Math.sin(time * 2.2)
      picture.scale.set(size * (1 - up * 0.003), size * (1 + up * 0.004))
      picture.rotation = near * 0.035 * Math.sin(time * 1.4)
      const light = Math.round(mix(150, 255, near))
      const blue = Math.round(mix(186, 255, near))
      picture.tint = (light << 16) | (light << 8) | blue
      show.tint = picture.tint
      words.alpha = mix(0.66, 1, near)
      stage.draw(1)
      if (tag && price !== null)
        tag.style.fill = gold < price ? ROSE : "#ffe9a8"
    },
  }
}

/** Whether they come from a box that trusts people: it keeps the oldest find for this. */
const isFromBox = ({ isShop, bundle }: Offer) => !isShop && !bundle

const titleOf = (
  offer: Offer,
  taken: number,
  has: readonly FindName[],
): string => {
  if (isFromBox(offer)) {
    const [oldest] = has
    return oldest
      ? `Take one, and leave ${findOf(oldest).name}`
      : "Take one. You have none to leave, so think kindly of the box"
  }
  if (offer.isShop) {
    if (offer.refusals > 0) return "“That one is dear, dear.”"
    return taken > 0
      ? "“One more, dear? They get lonely.”"
      : "“It's all a little damp, dear.”"
  }
  return "One of these is yours"
}

/** Three cards of glass over the run, and one to be chosen. */
export const createCardsPage = (hands: Hands): Page => {
  const surface = createSurface("cards")
  const shape = new Graphics()
  const edge = new Graphics()
  for (const outline of CARD_OUTLINES) {
    shape.poly([...outline]).fill("#ffffff")
    edge.poly([...outline])
    edge.stroke({ color: "#120e24", width: 9, join: "round" })
  }
  surface.view.mask = shape
  const shade = new Graphics()
    .rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT)
    .fill({ color: INK, alpha: 0.72 })
  const stand = new Container()
  const title = say("", MIDDLE, 46, { size: 52 })
  const instead = say("", INSTEAD.x, INSTEAD.y - 1, { size: 31, isBare: true })
  const cake = createPart(lootGlass.cake).view
  cake.scale.set(0.9)
  cake.y = INSTEAD.y + 16
  const purse = createPurse(1764, 52, 46)
  const hints = createHints(MIDDLE, 1046)
  const content = new Container({
    children: [title, stand, instead, cake, purse.view, hints.view],
  })
  const glass = new Container({
    children: [surface.view, shape, edge, content],
  })
  const view = new Container({ children: [shade, glass] })

  let cards: ReturnType<typeof createCard>[] = []
  let offer: Offer | null = null
  let run: Run | null = null
  let chosen = ""
  /** How often something was too dear before this card, and in all. */
  let refusals = 0
  let heard = 0
  let taken = 0
  let time = 0
  const stepsIn = createSteps()
  /** One for each window, made when there are cards for the first time. */
  const stages: ReturnType<typeof createFindStage>[] = []
  const stageOf = (slot: number) =>
    (stages[slot] ??= createFindStage(hands.comfort))

  /** A window whose card is gone can't be pointed at. */
  const pointAt = (slot: number) => {
    if (!offer) return false
    const name = cards.find((card) => card.slot === slot)?.name
    const place =
      slot < 0 ? offer.cards.length : name ? offer.cards.indexOf(name) : -1
    if (place < 0) return false
    hands.choose(place)
    return true
  }
  const listen = (area: Rectangle, slot: number) => {
    const target = new Container({ eventMode: "static", cursor: "pointer" })
    target.hitArea = area
    target.on("pointerover", () => pointAt(slot))
    target.on("pointertap", () => {
      if (pointAt(slot)) hands.press("confirm")
    })
    content.addChildAt(target, 0)
  }
  CARD_WINDOWS.forEach(({ x, y }, slot) =>
    listen(new Rectangle(x - 240, y - 830, 480, 850), slot),
  )
  const { x, y, width, height } = INSTEAD
  listen(new Rectangle(x - width / 2, y - height / 2, width, height), -1)

  const lay = (now: Offer, of: Run) => {
    offer = now
    run = of
    chosen = ""
    refusals = now.refusals
    heard = now.refusals
    taken = 0
    for (const card of cards) card.leave()
    for (const child of stand.removeChildren()) {
      child.destroy({ children: true })
    }
    // Two of them stand on both sides of a window that is empty.
    const slots = now.cards.length === 2 ? [0, 2] : [0, 1, 2]
    const one = now.cards.length === 1
    const price = now.isShop ? priceOf(of) : null
    cards = now.cards.map((name, i) => {
      const slot = one ? 1 : slots[i]
      return createCard(
        name,
        slot,
        { run: of, stage: stageOf(slot) },
        price,
        true,
      )
    })
    stand.addChild(...cards.map((card) => card.view))
  }

  /** Lays them anew once one is taken, as prices and pairs are others then. */
  const takeAway = (now: Offer, of: Run) => {
    const left = cards.filter(({ name }) => now.cards.includes(name))
    if (left.length === cards.length) return
    taken += 1
    const price = now.isShop ? priceOf(of) : null
    for (const card of cards) {
      card.leave()
      card.view.destroy({ children: true })
    }
    cards = left.map(({ name, slot }) =>
      createCard(name, slot, { run: of, stage: stageOf(slot) }, price, false),
    )
    if (cards.length > 0) stand.addChild(...cards.map((card) => card.view))
  }

  const light = (now: string) => {
    const glow = surface.glow()
    if (!glow) return
    CARD_WINDOWS.forEach(({ x: at, y: sill }, slot) => {
      const card = cards.find((other) => other.slot === slot)
      const isChosen = card?.name === now
      const from = { x: at, y: sill - CARD_PICTURE }
      const way = { from, speed: 1700, flash: isChosen ? 0.4 : 0 }
      const dim = card ? 0.16 : 0
      glow.turn(`sky ${slot}`, isChosen ? 1 : dim, way)
      glow.turn(`frame ${slot}`, isChosen ? 1 : dim, way)
      glow.turn(`panel ${slot}`, isChosen ? 1 : card ? 0.35 : 0)
    })
    glow.turn("instead", now === "instead" ? 1 : 0.2)
  }

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter({ screen }) {
      surface.glow()?.darken()
      if (screen.name !== "run" || !screen.run.finds.offer) return
      lay(screen.run.finds.offer, screen.run)
    },
    draw({ screen }, { seconds, shown }) {
      time += seconds
      const now = screen.name === "run" ? screen.run.finds.offer : null
      if (now && screen.name === "run") {
        if (now !== offer) lay(now, screen.run)
        else takeAway(now, screen.run)
      }
      if (!offer || !run) return
      // As the page goes, it stays as it was.
      const isGone = now === null
      const next = isGone ? chosen : (offer.cards[offer.chosen] ?? "instead")
      if (next !== chosen) {
        cards.find(({ name }) => name === next)?.hop()
        refusals = offer.refusals
      }
      chosen = next
      light(chosen)
      if (offer.refusals > heard) purse.shake()
      heard = offer.refusals
      const said = titleOf(
        { ...offer, refusals: offer.refusals - refusals },
        taken,
        run.finds.has,
      )
      if (!isGone && title.text !== said) title.text = said
      const isBelow = chosen === "instead"
      const words = offer.isShop
        ? "Nothing today, thank you"
        : isFromBox(offer)
          ? "Leave the box alone"
          : `${Math.round(offer.health)} health instead`
      if (instead.text !== words) instead.text = words
      instead.style.fill = isBelow ? GOLD : PALE
      cake.visible = offer.bundle !== null
      instead.x = INSTEAD.x + (cake.visible ? 20 : 0)
      cake.x = instead.x - instead.width / 2 - 28
      for (let steps = stepsIn(seconds); steps > 0; steps -= 1) {
        for (const card of cards) card.step(card.name === chosen)
      }
      for (const card of cards) {
        card.draw(card.name === chosen, time, seconds, run.gold)
      }
      purse.view.visible = offer.isShop
      purse.draw(run.gold, seconds)
      hints.draw(
        [
          ["look", "Look at another"],
          ["confirm", offer.isShop && !isBelow ? "Buy it" : "Take it"],
        ],
        hands.device(),
      )
      view.alpha = shown
      glass.y = 40 * (1 - shown) ** 2
      surface.draw(seconds, 1, [])
    },
  }
}
