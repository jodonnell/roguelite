import { Rectangle } from "pixi.js"
import { plates } from "@/src/draw/pages/plates"
import { paintAhead } from "@/src/draw/glass/part"
import { createScreens } from "@/src/draw/screens"
import type { Stage } from "@/src/draw/stage"
import { type Beat, taleOf } from "@/src/session/belfry"
import type { Screen } from "@/src/session/game"
import type { Menu } from "@/src/session/menu"
import { drawRingers } from "@/src/sim/ringers"
import { createLegacy } from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { candleNames } from "@/src/sim/candles"
import { deedNames } from "@/src/sim/deeds"
import { findNames } from "@/src/sim/finds"
import { type PieceName, pieceNames } from "@/src/sim/gear"
import { weaponsOf } from "@/src/sim/weapons/rack"
import { wearOwn } from "@/src/sim/gear/wardrobe"
import { OPENING } from "@/src/session/opening"
import { allGlass, nextFrame, paintAll, type Wanted } from "./glass"
import { createHands, gameWith } from "./hands"
import { cutOut, type Paper } from "./paper"
import { emptyHall } from "./runs"

const SCALE = 0.6
/** Any day will do. */
const DAY = "2031-04-09"
const FRAME = 1 / 30
const PAINT_MS = 25_000
const SHOWN_FRAMES = 300
const RENDER_EVERY = 40

export const layPages = async (
  stage: Stage,
  paper: Paper,
  { isWanted, isMine }: Wanted,
) => {
  const { app, root } = stage
  let menuPage: Menu["page"] = null
  const screens = createScreens(
    createHands(() => menuPage),
    false,
  )
  root.addChild(screens.view)

  const legacy = createLegacy(7)
  const names = Object.keys(upgrades) as UpgradeName[]
  Object.assign(legacy, { gold: 640, bosses: 1 })
  // Half of the deeds are done, and one candle burns.
  legacy.deeds = deedNames.filter((_, i) => i % 2 === 0)
  legacy.lit = candleNames.slice(0, 1)
  legacy.levels = Object.fromEntries(names.map((name, i) => [name, i % 3]))
  for (let i = 0; i < 4; i += 1) {
    for (const ringer of drawRingers(legacy)) {
      legacy.family.push({
        ...ringer,
        gold: 90 * i,
        rooms: 3 + i,
        hasWon: i === 2,
      })
    }
  }
  // Some pieces were made, of some there is a blueprint, and of some there is neither.
  const printed = pieceNames.filter((_, i) => i % 5 < 3)
  legacy.gear.prints = Object.fromEntries(
    printed.map((name, i) => [name, i % 3 ? [i % 2] : [0, 1]]),
  )
  legacy.gear.has = Object.fromEntries(
    printed.filter((_, i) => i % 3 === 0).map((name) => [name, 0]),
  )
  for (const name of Object.keys(legacy.gear.has).slice(0, 3)) {
    wearOwn(legacy.gear, name as PieceName)
  }
  const ringers = drawRingers(legacy)
  legacy.arms.prints = ringers.flatMap(({ hero }) =>
    weaponsOf(hero).slice(0, 1),
  )
  const run = emptyHall(ringers[1].hero)
  Object.assign(run, { ringer: ringers[1], gold: 212, ending: null })
  // The hunter has the gold of the last one, and had that of others before.
  const kept = [...legacy.family.slice(-2), ringers[1]].map(
    ({ hero, name }) => ({
      hero,
      name,
      gold: 412,
    }),
  )
  legacy.hoard = {
    ...legacy.hoard,
    gold: 1340,
    kept,
    felled: 5,
    taken: 2240,
    returned: [{ name: legacy.family[0].name, gold: 900 }],
  }
  legacy.family.push({
    ...ringers[1],
    gold: 0,
    rooms: 7,
    hasWon: false,
    lost: 412,
    heaps: { home: 0, lucky: 0, hunter: 412 },
  })
  const fallen: typeof run = {
    ...run,
    ending: "fallen",
    felledBy: { type: "foe", kind: "vespergilt", isChampion: false },
    felledWith: "florin",
  }
  run.gear.prints = [
    { piece: "knockerCap", tier: 0 },
    { piece: "quoitCuff", tier: 1 },
  ]
  const dealt = emptyHall(ringers[0].hero)
  dealt.finds.offer = {
    picks: 1,
    bundle: null,
    isShop: false,
    health: 40,
    refusals: 0,
    steps: 200,
    cards: findNames.slice(0, 3),
    chosen: 1,
  }

  // The last of them has won, and all but those who did before are lost.
  const winner = { ...ringers[2], gold: 300, rooms: 30, hasWon: true }
  const tale = taleOf([...legacy.family, winner])
  const inBelfry = (what: Beat["what"]): Screen => {
    const beat = tale.beats.find((one) => one.what === what)
    const steps = (beat?.to ?? 1) - 20
    return { name: "belfry", run, tale, steps, since: 0, part: null }
  }

  type Shown = Readonly<{ screen: Screen; menu?: Menu["page"] }>
  const title: Screen = {
    name: "title",
    choices: ["begin", "daily", "chronicle", "options", "quit"],
    kept: null,
    isAsking: false,
  }
  const shown: Readonly<Record<string, Shown>> = {
    title: { screen: title },
    ringers: { screen: { name: "ringers", ringers, chosen: 1 } },
    upgrades: {
      screen: {
        name: "upgrades",
        ringer: ringers[0],
        chosen: names[3],
        refusals: 0,
      },
    },
    opening: {
      screen: { name: "opening", steps: OPENING.pushes, next: run },
    },
    wardrobe: {
      screen: {
        name: "wardrobe",
        ringer: ringers[0],
        chosen: pieceNames[1],
        refusals: 0,
      },
    },
    summary: {
      screen: { name: "summary", run: fallen, hasLight: true, opened: [] },
    },
    pause: { screen: { name: "run", run, isPaused: true, bought: [] } },
    cards: { screen: { name: "run", run: dealt, isPaused: false, bought: [] } },
    gate: {
      screen: {
        name: "gate",
        ringer: ringers[0],
        chosen: candleNames[0],
        refusals: 0,
      },
    },
    chronicle: {
      screen: {
        name: "chronicle",
        chosen: deedNames[2],
        fresh: [deedNames[4]],
      },
    },
    daily: { screen: { name: "daily", day: DAY, run: null } },
    ending: { screen: { name: "ending", run, part: 3 } },
    belfry: { screen: inBelfry("last") },
    homecoming: { screen: inBelfry("awake") },
    options: { screen: title, menu: "options" },
    bindings: { screen: title, menu: "bindings" },
  }
  /** A page turns and lights up by the seconds that go by in each frame. */
  const showFor = async ({ screen, menu = null }: Shown, frames: number) => {
    menuPage = menu
    for (let i = 0; i < frames; i += 1) {
      screens.draw(gameWith(screen, legacy), FRAME, false)
      paintAhead(app.renderer, "page")
      if (i % RENDER_EVERY === 0) app.render()
      await nextFrame()
    }
  }
  // Workers paint all of the pages first.
  const until = performance.now() + PAINT_MS
  while (performance.now() < until) await showFor(shown.title, 1)
  await paintAll(
    stage,
    allGlass()
      .filter(({ name }) => /^(pages|opening)\//.test(name))
      .map(({ glass }) => glass),
  )
  for (const [order, name] of Object.keys(plates).entries()) {
    if (!isMine(order)) continue
    if (!isWanted(name)) continue
    if (!shown[name]) {
      console.warn(`Say in scripts/sheets/pages.ts how one gets to "${name}"`)
      continue
    }
    await showFor(shown[name], SHOWN_FRAMES)
    // A picture is only there until the browser gets its turn.
    app.render()
    const whole = new Rectangle(0, 0, 1920, 1080)
    paper.add(order, name, cutOut(app.canvas, whole, SCALE))
  }
}
