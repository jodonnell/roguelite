import { Container } from "pixi.js"
import { candleNames } from "@/src/sim/candles"
import type { DeedName } from "@/src/sim/deeds"
import type { FoeName } from "@/src/sim/foes"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { createFoe } from "@/src/sim/stepFoes"
import { flameOf, folk } from "../candles/folk"
import { smallCandles } from "../candles/flame"
import { findLooks } from "../finds/index"
import { createFoeFigure } from "../foes/figure"
import { foeGlasses } from "../foes/index"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ounce } from "../ounces"
import { createPortrait } from "../pages/portrait"
import {
  bowl,
  bundle,
  door,
  letter,
  moon,
  pear,
  rose,
  shield,
  shirt,
  spikes,
  star,
  sun,
  sweep,
  swirl,
  threadHeart,
  wings,
} from "./pieces"

/*
 * The pictures of the chronicle, one for each deed. They are put together from what is
 * in the castle anyway, and lie within 50 of 0, 0 each way.
 */

type Put = Readonly<{
  x?: number
  y?: number
  /** Its longer side. */
  size?: number
  turn?: number
  tint?: string
  alpha?: number
}>

const place = (
  view: Container,
  { x = 0, y = 0, turn = 0, tint, alpha = 1 }: Put,
) => {
  view.position.set(x, y)
  view.rotation = turn
  view.alpha = alpha
  if (tint) view.tint = tint
  return view
}

const boundsOf = (glass: Glass) => {
  const all = glass.flatMap(({ points }) => points)
  const across = all.filter((_, i) => i % 2 === 0)
  const down = all.filter((_, i) => i % 2 === 1)
  const [left, right] = [Math.min(...across), Math.max(...across)]
  const [top, bottom] = [Math.min(...down), Math.max(...down)]
  return {
    x: (left + right) / 2,
    y: (top + bottom) / 2,
    long: Math.max(right - left, bottom - top),
  }
}

/** Glass, with its middle where it is put. */
const piece = (glass: Glass, put: Put = {}) => {
  const { x, y, long } = boundsOf(glass)
  const { view } = createPart(glass)
  view.pivot.set(x, y)
  view.scale.set((put.size ?? 92) / long)
  return place(view, put)
}

const hero = (name: HeroName, { size = 92, y = 46, ...put }: Put = {}) => {
  const portrait = createPortrait(name, {
    width: size * 1.25,
    height: size,
    scale: 2,
  })
  // Its glass may still be on its way.
  portrait.view.onRender = portrait.fit
  return place(portrait.view, { y, ...put })
}

const foe = (kind: FoeName, { size = 84, y = 42, ...put }: Put = {}) => {
  const it = createFoe(kind, 1, 0, 0)
  const figure = createFoeFigure(foeGlasses[kind], 1)
  figure.step(it, false)
  figure.draw(it, 1)
  figure.view.position.set(0, 0)
  const view = new Container({ children: [figure.view] })
  view.scale.set(size / Math.max(it.width, it.height))
  return place(view, { y, ...put })
}

const candle = (i: number, put: Put) => {
  const name = candleNames[i]
  return piece(smallCandles[name], put)
}

/** How many places a candle is from the middle of their row. */
const fromMiddle = (i: number) => i - (candleNames.length - 1) / 2

type Picture = () => Container[]

const won = (name: HeroName): Picture => {
  return () => [hero(name), piece(star, { x: 38, y: -36, size: 30 })]
}

/** One for each hero that there is. */
const wins = Object.fromEntries(
  (Object.keys(heroes) as HeroName[]).map((name) => [`${name}Won`, won(name)]),
) as Readonly<Record<`${HeroName}Won`, Picture>>

const pictures: Readonly<Record<DeedName, Picture>> = {
  ...wins,
  notAScratch: () => [piece(shield)],
  offTheRecord: () => [foe("stenotaph")],
  noInterest: () => [foe("vespergilt", { size: 30, y: 15 })],
  byAThread: () => [piece(threadHeart, { size: 104 })],
  asICame: () => [piece(bundle)],
  everyPane: () => [piece(rose)],
  threeAtOnce: () => [
    ...[-32, 0, 32].map((x, i) => foe("biter", { x, y: 34 - i * 7, size: 38 })),
    piece(sweep, { y: -12, size: 98 }),
  ],
  feetOffFloor: () => [
    foe("biter", { y: 14, size: 52 }),
    piece(bowl, { y: 24, size: 88 }),
  ],
  cleanSleeves: () => [piece(shirt, { size: 98 })],
  returnToSender: () => [
    piece(swirl, { x: -26, size: 56 }),
    piece(letter, { x: 10, size: 76, turn: -0.2 }),
  ],
  firstLight: () => [
    piece([...folk.timidTaper.body, ...folk.timidTaper.awake], {
      y: 18,
      size: 74,
    }),
    piece(flameOf("#ffe08a"), { y: -36, size: 34 }),
  ],
  goodNight: () => [
    piece(moon, { y: -20, size: 54 }),
    ...candleNames.map((_, i) =>
      candle(i, {
        x: fromMiddle(i) * (94 / candleNames.length),
        y: 30 - Math.abs(fromMiddle(i)) * 2.4,
        size: 32,
      }),
    ),
  ],
  offTheMenu: () => [
    piece([...folk.hungryRoom.body, ...folk.hungryRoom.awake], { size: 92 }),
  ],
  todaysCastle: () => [
    piece(sun, { size: 98 }),
    piece(door, { y: 14, size: 52 }),
  ],
  shortReign: () => [
    piece(findLooks.eggshellCrown.emblem, { turn: 0.5, size: 86 }),
  ],
  stillLife: () => [
    piece(pear, { x: 6, y: -14, size: 70 }),
    piece(bowl, { y: 24, size: 82 }),
  ],
  soClose: () => [
    foe("treble", { x: -10, size: 76 }),
    piece(threadHeart, { x: 32, y: -22, size: 58 }),
  ],
  seePoint: () => [piece(spikes, { y: 16, size: 92 })],
  whatWasIt: () => [
    piece(door, { x: -26, size: 74 }),
    piece(door, { x: 26, size: 74 }),
  ],
  nobodyDidIt: () => [foe("nobody")],
  lightLunch: () => [
    piece(wings, { y: -2, size: 104 }),
    piece(ounce("wide"), { y: 4, size: 58 }),
  ],
}

export const pictureOf = (name: DeedName): Container =>
  new Container({ children: pictures[name]() })
