import { Container, Rectangle } from "pixi.js"
import { plates } from "@/src/draw/pages/plates"
import { emblemCell } from "@/src/draw/pages/plates/emblems"
import { paintAhead } from "@/src/draw/glass/part"
import { createScreens } from "@/src/draw/screens"
import type { Stage } from "@/src/draw/stage"
import type { Screen } from "@/src/session/game"
import type { Menu } from "@/src/session/menu"
import { drawHeirs } from "@/src/sim/heirs"
import { createLegacy } from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { candleNames } from "@/src/sim/candles"
import { deedNames } from "@/src/sim/deeds"
import { findNames } from "@/src/sim/finds"
import { pieceNames } from "@/src/sim/gear"
import { OPENING } from "@/src/session/opening"
import { allGlass, nextFrame, paintAll, type Wanted } from "./glass"
import { createHands, gameWith } from "./hands"
import { cutOut, type Paper, shoot } from "./paper"
import { emptyHall } from "./runs"

const SCALE = 0.6
/** How much room each picture of an upgrade has. */
const EMBLEM = 140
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
    for (const heir of drawHeirs(legacy)) {
      legacy.family.push({
        ...heir,
        gold: 90 * i,
        rooms: 3 + i,
        hasWon: i === 2,
      })
    }
  }
  // Every second piece was found, in all tiers.
  legacy.gear.has = Object.fromEntries(
    pieceNames.filter((_, i) => i % 2).map((name, i) => [name, i % 5]),
  )
  const heirs = drawHeirs(legacy)
  const run = emptyHall(heirs[1].hero)
  Object.assign(run, { heir: heirs[1], gold: 212, ending: null })
  const dealt = emptyHall(heirs[0].hero)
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

  type Shown = Readonly<{ screen: Screen; menu?: Menu["page"] }>
  const title: Screen = {
    name: "title",
    choices: ["begin", "daily", "chronicle", "options", "quit"],
  }
  const shown: Readonly<Record<string, Shown>> = {
    title: { screen: title },
    heirs: { screen: { name: "heirs", heirs, chosen: 1 } },
    upgrades: {
      screen: {
        name: "upgrades",
        heir: heirs[0],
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
        heir: heirs[0],
        chosen: pieceNames[1],
        refusals: 0,
      },
    },
    keep: {
      screen: {
        name: "keep",
        brought: pieceNames.slice(0, 5).map((piece, tier) => ({ piece, tier })),
        picks: 2,
        chosen: 1,
        kept: [3],
        doneSteps: 0,
      },
    },
    summary: { screen: { name: "summary", run, hasLight: true, opened: [] } },
    pause: { screen: { name: "run", run, isPaused: true, bought: [] } },
    cards: { screen: { name: "run", run: dealt, isPaused: false, bought: [] } },
    gate: {
      screen: {
        name: "gate",
        heir: heirs[0],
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
    ending: { screen: { name: "ending", run, part: 1 } },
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
    if (name === "emblems") {
      const all = new Container()
      names.forEach((one, i) => {
        const at = (n: number) => (n + 0.5) * EMBLEM
        screens.atlas
          .put(all, one, at(i % 8), at(Math.floor(i / 8)))
          ?.scale.set(EMBLEM / emblemCell(one).size)
      })
      const rows = Math.ceil(names.length / 8)
      const whole = new Rectangle(0, 0, 8 * EMBLEM, rows * EMBLEM)
      paper.add(order, "the upgrades", shoot(stage, all, whole))
      continue
    }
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
