import { Container, Graphics } from "pixi.js"
import { RELATIVES, strikesAt } from "@/src/sim/secrets/family"
import type { GameEvent } from "@/src/sim/events"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { isOddment } from "@/src/sim/secrets/secret"
import { wayOfKey } from "@/src/sim/secrets/key"
import {
  ALL_PANES,
  CHAPTERS,
  countPanes,
  isWhole,
  type Panes,
} from "@/src/sim/secrets/window"
import { SECRET_NAMES } from "@/src/sim/secrets/names"
import type { Run } from "@/src/sim/state"
import { mix, placeOf } from "./between"
import { createHalo } from "./glass/halo"
import { createPart, preloadGlass } from "./glass/part"
import { MIDDLE } from "./furniture/greatWindow"
import { drawHero } from "./hero"
import { easeOut } from "./pose"
import { pictures } from "./secrets/chapters"
import { keyGlasses } from "./secrets/keys"
import { OPAL, opalTint } from "./secrets/opal"
import { createRecipePage, recipeGlasses } from "./secrets/recipePage"
import { createRose, placeInRose, ROSE, roseGlasses } from "./secrets/rose"
import type { Corner } from "./hud/clear"
import { STAGE_WIDTH } from "./stage"
import { turns } from "./turns"
import { words } from "./words"

/** The key that comes along: behind the hero, and drawn to where its door is. */
const createKey = () => {
  const view = new Container({ visible: false })
  let shown: number | null = null
  let turn = 0
  const at = { x: 0, y: 0, wasX: 0, wasY: 0 }

  const show = (run: Run, key: number) => {
    shown = key
    for (const old of view.removeChildren()) old.destroy({ children: true })
    const { answer } = run.secrets.laid[key]
    const glass = keyGlasses[answer % keyGlasses.length]
    const halo = createHalo(glass, 40)
    halo.blendMode = "add"
    halo.alpha = 0.3
    view.addChild(halo, createPart(glass).view)
    at.x = at.wasX = run.hero.x
    at.y = at.wasY = run.hero.y - run.hero.height
  }

  return {
    view,
    step(run: Run) {
      const { key } = run.secrets
      if (key === null) {
        shown = null
        return
      }
      if (shown !== key) show(run, key)
      const { hero, step, events } = run
      const way = wayOfKey(run) ?? { x: 0, y: 0 }
      at.wasX = at.x
      at.wasY = at.y
      const goalX = hero.x - hero.facing * 62 + way.x * 46
      const goalY =
        hero.y - hero.height - 74 + way.y * 40 + Math.sin(step / 21) * 7
      const isElsewhere = events.some(({ type }) => type === "room")
      const by = isElsewhere ? 1 : 0.11
      at.x += (goalX - at.x) * by
      at.y += (goalY - at.y) * by
      if (isElsewhere) Object.assign(at, { wasX: at.x, wasY: at.y })
      // Its bit points to where it wants to go, by the shorter way round.
      const wanted = Math.atan2(way.y, way.x) - Math.PI / 2
      const off = Math.atan2(Math.sin(wanted - turn), Math.cos(wanted - turn))
      turn += off * 0.09
    },
    draw(run: Run, alpha: number) {
      view.visible = shown !== null
      if (!view.visible) return
      const { x, y } = placeOf(at, alpha)
      const time = run.step + alpha
      // Every now and then it tugs.
      const tug = Math.max(0, Math.sin(time / 19)) ** 6 * 12
      view.position.set(x - Math.sin(turn) * tug, y + Math.cos(turn) * tug)
      view.rotation = turn + Math.sin(time / 27) * 0.05
      view.scale.set(0.82)
      view.children[0].tint = opalTint(time)
    },
  }
}

/** They come out of the window so many steps before they strike, and then run on. */
const LEAPS = 26
const RUNS = 46
const RUN_SPEED = 25
const WINDOW_HIGH = 330
const WINDOW_SIZE = 0.72

/** All who went before, on their way through the room. */
const createFamily = () => {
  const view = new Container({ visible: false })
  /** The window, which is behind all that fights. */
  const back = new Container({ visible: false })
  let from: Readonly<{ x: number; y: number }> | null = null
  let relatives: Container[] = []
  let rose: ReturnType<typeof createRose> | null = null

  const come = ({ hero, ringer }: Run) => {
    from = { x: hero.x, y: hero.y }
    for (const old of [...view.removeChildren(), ...back.removeChildren()]) {
      old.destroy({ children: true })
    }
    // None of them looks like the ringer, or one would take it for oneself.
    const names = (Object.keys(heroes) as HeroName[]).filter(
      (name) => name !== ringer.hero,
    )
    rose = createRose()
    rose.view.position.set(hero.x, hero.y - WINDOW_HIGH)
    relatives = Array.from({ length: RELATIVES }, (_, i) =>
      drawHero(names[i % names.length]),
    )
    back.addChild(rose.view)
    view.addChild(...relatives)
  }

  return {
    view,
    back,
    step(run: Run) {
      const { family } = run.secrets
      if (family === null) from = null
      else if (!from && family <= 1) come(run)
      if (run.events.some(({ type }) => type === "room")) from = null
    },
    draw(run: Run, alpha: number) {
      const { family } = run.secrets
      const last = strikesAt(RELATIVES - 1) + RUNS
      view.visible = !!from && family !== null && family < last
      back.visible = view.visible
      if (!view.visible || !from || family === null || !rose) return
      const time = family + (run.freeze > 0 ? 0 : alpha)
      const rises = easeOut(Math.min(1, time / 24))
      const goes = Math.min(1, Math.max(0, (last - 12 - time) / 26))
      rose.show(run.panes, time)
      rose.view.alpha = rises * goes * 0.94
      rose.view.scale.set(WINDOW_SIZE * (0.55 + 0.45 * rises))
      rose.view.rotation = (1 - rises) * -0.5
      for (const [i, one] of relatives.entries()) {
        const after = time - strikesAt(i)
        one.visible = after > -LEAPS && after < RUNS
        if (!one.visible) continue
        const leap = Math.min(1, 1 + after / LEAPS)
        const run2 = Math.max(0, after)
        // Out of the middle of the window, down to the floor, and off to the right
        one.position.set(
          from.x - 60 + leap * 60 + run2 * RUN_SPEED,
          mix(from.y - WINDOW_HIGH + 60, from.y, leap ** 2) -
            Math.abs(Math.sin(run2 * 0.26)) * 34,
        )
        one.scale.set(0.25 + 0.75 * leap)
        one.rotation = after < 0 ? -0.18 : 0.13 + Math.sin(run2 * 0.52) * 0.07
        one.tint = opalTint(time * 3 + i * 70)
        one.alpha = Math.min(1, (RUNS - after) / 14)
      }
    },
  }
}

type Gained = Extract<GameEvent, { type: "secret" }>
/** It flies to its place, and then there is time to read. */
const FLIES = 46
const STAYS = 235
const GOES = 34
const READS = 90
const lastsFor = ({ what }: Gained) =>
  STAYS + (what === "whole" ? ALIGHT : FLIES)
const PAGE = { y: 226, size: 0.4, words: 412 }
/** It is lower by this while the hero is in the upper half, so as not to hide it. */
const LOWER = { by: 488, over: 620 }

/** Once it is whole, the pictures light up round it, as they come in the story. */
const LIGHTS_UP = { from: 24, each: 8 }
const ALIGHT = LIGHTS_UP.from + LIGHTS_UP.each * (SECRET_NAMES.length + 1)
/** What is lit of the whole window by then. The middle comes last. */
const litBy = (panes: Panes, time: number): Panes =>
  Object.fromEntries(
    SECRET_NAMES.map((name, i) => [
      name,
      time > LIGHTS_UP.from + (i + 1) * LIGHTS_UP.each ? panes[name] : 0,
    ]),
  )
const RAYS = 24
/** The light that then falls out of it on all sides. */
const createRays = () => {
  const rays = new Graphics({ blendMode: "add" })
  for (let i = 0; i < RAYS; i += 1) {
    const turn = (i / RAYS) * Math.PI * 2
    const wide = i % 2 ? 0.05 : 0.09
    const far = 2 * STAGE_WIDTH
    const [left, right] = [turn - wide, turn + wide]
    rays
      .poly([
        0,
        0,
        Math.cos(left) * far,
        Math.sin(left) * far,
        Math.cos(right) * far,
        Math.sin(right) * far,
      ])
      .fill({ color: OPAL[i % OPAL.length], alpha: i % 2 ? 0.1 : 0.15 })
  }
  return rays
}

type Spot = Readonly<{ x: number; y: number }>
/** Where a place of the room is on the screen. */
const onScreen = ({ x, y }: Spot, corner: Corner): Spot => ({
  x: (x - corner.x) * corner.scale,
  y: (y - corner.y) * corner.scale,
})
/** The middle of the great window itself, if it is in this room, on the screen. */
const windowIn = (run: Run, corner: Corner): Spot | null => {
  const window = run.rooms[run.at].pieces.find(
    ({ kind }) => kind === "greatWindow",
  )
  if (!window) return null
  return onScreen({ x: window.x, y: window.y + MIDDLE }, corner)
}

/** What a new pane tells: where it belongs, and a line of the story. */
const createPage = () => {
  let rose: ReturnType<typeof createRose> | null = null
  const title = words("", STAGE_WIDTH / 2, PAGE.words, {
    size: 52,
    color: "#ffe6a0",
    hasEdge: true,
  })
  const line = words("", STAGE_WIDTH / 2, PAGE.words + 56, {
    size: 36,
    color: "#ffffff",
    hasEdge: true,
    wrap: 1100,
  })
  const count = words("", STAGE_WIDTH / 2, PAGE.words + 106, {
    size: 26,
    color: "#e6dcff",
    hasEdge: true,
  })
  const flying = new Container()
  const rays = createRays()
  const page = new Container<Container>({
    children: [rays, title, line, count],
  })
  const view = new Container({ children: [page, flying], visible: false })
  const waiting: Gained[] = []
  let told: Gained | null = null
  let steps = 0
  let shown: Run | null = null
  let from = { x: 0, y: 0 }
  let down = 0
  /** The great window needs no small one before it. What is told is written in it. */
  let real: Spot | null = null

  const arrange = (isWhole: boolean) => {
    const x = real?.x ?? STAGE_WIDTH / 2
    // The dark middle of it is a page. Once that is light, there is room below.
    const isIn = real && !isWhole
    const [first, second, third] = !real
      ? [PAGE.words, PAGE.words + 56, PAGE.words + 106]
      : isIn
        ? [real.y - 104, real.y - 2, real.y + 100]
        : [real.y + ROSE + 34, real.y + ROSE + 88, 0]
    title.position.set(x, first)
    line.position.set(x, second)
    count.position.set(x, third)
    line.style.wordWrapWidth = isIn ? 350 : 1100
    rays.position.set(x, real?.y ?? PAGE.y)
  }

  const tell = (event: Gained, run: Run, corner: Corner) => {
    told = event
    steps = 0
    real = windowIn(run, corner)
    const { y } = onScreen(run.hero, corner)
    down = !real && y < LOWER.over ? LOWER.by : 0
    arrange(event.what === "whole")
    if (!rose) {
      rose = createRose()
      rose.view.position.set(STAGE_WIDTH / 2, PAGE.y)
      page.addChildAt(rose.view, 1)
    }
    for (const old of flying.removeChildren()) old.destroy({ children: true })
    if (event.what === "whole" || !event.secret) {
      title.text = "The window is whole"
      line.text = "Should you ever fall, the ringers will come in by it."
      count.text = ""
      return
    }
    const { ground, figure } = pictures[event.secret]
    flying.addChild(createPart(event.pane === 0 ? ground : figure).view)
    from = onScreen(event, corner)
    const { title: name, lines } = CHAPTERS[event.secret]
    title.text = name
    line.text = lines[event.pane]
    count.text = real
      ? `${countPanes(run.panes)} of ${ALL_PANES} panes`
      : `${countPanes(run.panes)} of ${ALL_PANES} panes`
  }

  return {
    view,
    /** Whether it says something, or is about to. */
    isBusy: () => !!told || waiting.length > 0,
    step(run: Run, corner: Corner, isNamed: boolean) {
      if (run !== shown) {
        shown = run
        told = null
        waiting.length = 0
      }
      for (const event of run.events) {
        if (event.type !== "secret") continue
        if (event.what === "pane" || event.what === "whole") waiting.push(event)
      }
      steps += 1
      if (told && steps > lastsFor(told) + GOES) told = null
      const isElsewhere = run.events.some(({ type }) => type === "room")
      const mayTell =
        (!!told || (waiting.length > 0 && !isNamed)) &&
        turns.ask("secrets", "find", `${title.text} ${line.text}`)
      if (told && (!mayTell || isElsewhere)) {
        // It is told again if nobody could read it.
        if (steps < FLIES + READS) waiting.unshift(told)
        told = null
      }
      if (!told && mayTell && !isElsewhere) {
        const next = waiting.shift()
        if (next) tell(next, run, corner)
      }
      if (run.ending) told = null
    },
    draw(run: Run, alpha: number) {
      view.visible = !!told
      if (!told || !rose) return
      const time = steps + alpha
      const isLast = told.what === "whole"
      const lands = Math.min(1, time / FLIES)
      const goes = Math.min(1, (lastsFor(told) + GOES - time) / GOES)
      const comes = Math.min(1, time / 18)
      page.alpha = Math.min(comes, goes)
      page.y = down - (1 - comes) * 20 - (1 - goes) * 14
      for (const [i, text] of [title, line, count].entries()) {
        const from = real ? 14 : isLast ? ALIGHT : FLIES - 8
        text.alpha = Math.max(0, Math.min(1, (time - from - i * 14) / 22))
      }
      // The new one isn't in its place before it has got there.
      const { secret, pane } = told
      const panes = isLast
        ? litBy(run.panes, time)
        : lands < 1 && secret
          ? { ...run.panes, [secret]: pane }
          : run.panes
      rose.show(panes, run.step + alpha)
      rose.view.visible = !real
      const since = Math.max(0, time - (real ? 0 : ALIGHT))
      const swell = isLast ? Math.sin(Math.min(1, since / 40) * Math.PI) : 0
      rays.visible = isLast && since > 0
      rays.alpha = Math.min(1, since / 16) * (0.6 + 0.4 * swell)
      rays.rotation = time / 260
      const bump = lands < 1 ? 0 : Math.max(0, 1 - (time - FLIES) / 14) * 0.02
      rose.view.scale.set(PAGE.size * (1 + swell * 0.12 + bump))
      flying.visible = lands < 1 && !isLast && !real
      if (!flying.visible || !secret) return
      const goal = placeInRose(secret)
      const part = lands * lands * (3 - 2 * lands)
      flying.position.set(
        mix(from.x, STAGE_WIDTH / 2 + goal.x * PAGE.size, part),
        mix(from.y, down + PAGE.y + goal.y * PAGE.size, part) -
          Math.sin(part * Math.PI) * 60,
      )
      flying.scale.set(
        mix(0.46, PAGE.size, part) * (1 + Math.sin(part * Math.PI)),
      )
      flying.rotation = (1 - part) * 1.2
    },
  }
}

/** All of secrets that is no piece of furniture. */
export const createSecretsView = () => {
  const key = createKey()
  const family = createFamily()
  const page = createPage()
  const recipe = createRecipePage()
  /** The great window is large, so it is only painted where it may be needed. */
  const isNeeded = ({ secrets: { laid }, at, panes }: Run) =>
    isWhole(panes) ||
    laid.some(
      ({ kind, room, keptIn }) =>
        !isOddment(kind) && (room === at || keptIn === at),
    )
  const isCooked = ({ secrets: { laid }, at }: Run) =>
    laid.some(({ kind, room }) => isOddment(kind) && room === at)
  return {
    view: new Container({ children: [family.view, key.view] }),
    /** What of them is behind the foes. */
    back: family.back,
    /** What is written over the room. It stays where it is on the screen. */
    page: new Container({ children: [recipe.view, page.view] }),
    step(run: Run, corner: Corner, isNamed: boolean) {
      if (isNeeded(run)) preloadGlass(roseGlasses)
      key.step(run)
      family.step(run)
      page.step(run, corner, isNamed)
      if (isCooked(run)) preloadGlass(recipeGlasses)
      recipe.step(run, onScreen(run.hero, corner).y, page.isBusy() || isNamed)
    },
    draw(run: Run, alpha: number) {
      key.draw(run, alpha)
      family.draw(run, alpha)
      page.draw(run, alpha)
      recipe.draw(run, alpha)
    },
  }
}
