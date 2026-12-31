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
import { cakeFace, cakeLeg, lootGlass } from "../things/loot"
import { propGlass } from "../things/props"
import {
  bowl,
  bubbles,
  bundle,
  crown,
  door,
  feather,
  letter,
  lookers,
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
  shellfish: () => [foe("tollcrab")],
  featherbed: () => [foe("eiderdowager")],
  finalChord: () => [
    foe("treble", { x: -14 }),
    foe("huffkin", { x: 30, size: 48 }),
  ],
  weightOff: () => [foe("hundredwight")],
  offTheRecord: () => [foe("stenotaph")],
  byAThread: () => [piece(threadHeart, { size: 104 })],
  shortAudience: () => [
    piece(findLooks.lateClock.emblem, { y: 10, size: 74 }),
    piece(crown, { y: -34, size: 44 }),
  ],
  inAndOut: () => [
    piece(door, { x: -16, size: 90 }),
    piece(findLooks.lateClock.emblem, { x: 26, y: 20, size: 50 }),
  ],
  asICame: () => [piece(bundle)],
  everyPane: () => [piece(rose)],
  heavyPockets: () => [
    piece(propGlass.hoard[0]),
    piece(lootGlass.coin, { x: 26, y: -34, size: 26 }),
  ],
  oddsAndEnds: () => [
    piece(findLooks.quarrelsomeKettle.emblem, { x: -24, y: -20, size: 48 }),
    piece(findLooks.sockThunder.emblem, { x: 24, y: -22, size: 48 }),
    piece(findLooks.threeLeggedMetronome.emblem, { x: -22, y: 26, size: 48 }),
    piece(findLooks.jamJarEcho.emblem, { x: 24, y: 24, size: 48 }),
  ],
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
  crownsOff: () => [
    foe("biter", { x: -8, y: 46, size: 58 }),
    piece(crown, { x: 20, y: -28, size: 48, turn: 0.5 }),
  ],
  firstLight: () => [
    piece([...folk.timidTaper.body, ...folk.timidTaper.awake], {
      y: 18,
      size: 74,
    }),
    piece(flameOf("#ffe08a"), { y: -36, size: 34 }),
  ],
  halfAChandelier: () =>
    [0, 1, 2, 3, 4].map((i) =>
      candle(i, { x: (i - 2) * 21, y: Math.abs(i - 2) * -8 + 14, size: 54 }),
    ),
  goodNight: () => [
    piece(moon, { y: -20, size: 54 }),
    ...candleNames.map((_, i) =>
      candle(i, {
        x: (i - 4.5) * 10.5,
        y: 30 - Math.abs(i - 4.5) * 3.4,
        size: 32,
      }),
    ),
  ],
  twiceTold: () => [
    foe("biter", { x: 16, y: 10, size: 56, alpha: 0.45, tint: "#a0e8f8" }),
    foe("biter", { x: -10, y: 42, size: 56 }),
  ],
  familyMatters: () => [foe("cousin")],
  offTheMenu: () => [
    piece([...folk.hungryRoom.body, ...folk.hungryRoom.awake], { size: 92 }),
  ],
  fullTable: () => [
    hero("foxglove", { x: -26, y: 14, size: 48 }),
    hero("miller", { x: 26, y: 14, size: 48 }),
    piece(findLooks.tableForOne.emblem, { y: 20, size: 60 }),
  ],
  oneWholeFeather: () => [piece(feather, { size: 100, turn: 0.35 })],
  todaysCastle: () => [
    piece(sun, { size: 98 }),
    piece(door, { y: 14, size: 52 }),
  ],
  aWeekAway: () =>
    Array.from({ length: 7 }, (_, i) => {
      const turn = (i / 6) * Math.PI * 2
      const far = i === 6 ? 0 : 34
      const at = { x: Math.sin(turn) * far, y: -Math.cos(turn) * far }
      return piece(sun, { ...at, size: 34 })
    }),
  shortReign: () => [
    piece(findLooks.eggshellCrown.emblem, { turn: 0.5, size: 86 }),
  ],
  cantTakeIt: () => [
    piece(wings, { y: -4, size: 104 }),
    piece(lootGlass.coin, { size: 46 }),
  ],
  justANibble: () => [piece(lootGlass.cake, { size: 86 })],
  springCleaning: () => [
    piece(propGlass.jar[0], { x: -20, y: 6, size: 64, turn: -0.5 }),
    piece(propGlass.jar[0], { x: 26, y: 20, size: 48, turn: 1.6 }),
    piece(star, { x: 20, y: -28, size: 36 }),
  ],
  stillLife: () => [
    piece(pear, { x: 6, y: -14, size: 70 }),
    piece(bowl, { y: 24, size: 82 }),
  ],
  freshAir: () => [piece(swirl)],
  soClose: () => [
    foe("treble", { x: -10, size: 76 }),
    piece(threadHeart, { x: 32, y: -22, size: 58 }),
  ],
  seePoint: () => [piece(spikes, { y: 16, size: 92 })],
  whatWasIt: () => [
    piece(door, { x: -26, size: 74 }),
    piece(door, { x: 26, size: 74 }),
  ],
  justLooking: () => [
    piece(lootGlass.coin, { y: 14, size: 62 }),
    piece(lookers, { y: -26, size: 66 }),
  ],
  pardonMe: () => [piece(bubbles)],
  fastFood: () => [
    piece(cakeLeg, { x: -16, y: 34, size: 28 }),
    piece(cakeLeg, { x: 14, y: 34, size: 28 }),
    piece([...lootGlass.cake, ...cakeFace], { y: -6, size: 78 }),
  ],
  longOverdue: () => [foe("overdue")],
  knockKnock: () => [foe("buttress")],
  lightLunch: () => [
    piece(wings, { y: -2, size: 104 }),
    piece(ounce("wide"), { y: 4, size: 58 }),
  ],
  yourWords: () => [
    foe("stenotaph", { x: -26, y: 8, size: 58 }),
    foe("stenotaph", { x: 28, y: 8, size: 58 }),
    piece(swirl, { y: -30, size: 46 }),
  ],
}

export const pictureOf = (name: DeedName): Container =>
  new Container({ children: pictures[name]() })
