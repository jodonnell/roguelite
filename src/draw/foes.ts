import { Container, Graphics } from "pixi.js"
import { seenOfMatron } from "@/src/sim/champions/overdue"
import type { FoeName } from "@/src/sim/foes"
import { openingOf } from "@/src/sim/foes/opening"
import { isFedUp } from "@/src/sim/foes/fedUp"
import { isBentOnIt } from "@/src/sim/foes/stubborn"
import type { Foe } from "@/src/sim/foes/foe"
import { isKept } from "@/src/sim/heroes/knacks/door/keep"
import { isHunter } from "@/src/sim/hunter/hunter"
import { isLuckyOne } from "@/src/sim/lucky/lucky"
import { nearingOf } from "@/src/sim/hunter/nearing"
import { openStorage } from "@/src/session/storage"
import { isWon } from "@/src/sim/room"
import type { Room, Run } from "@/src/sim/state"
import { isRed, kindOf } from "@/src/sim/stepFoes"
import { isRobbed } from "@/src/sim/trinkets/robbed"
import { mix, placeOf } from "./between"
import { glassOf } from "./champions/glassOf"
import { edgeOfFoes, poolOfFoes } from "./clear"
import { uprightOf } from "./spells/wrongWayUp"
import { frightLean } from "./fun"
import type { Flashes } from "./flashes"
import { SHOWN_STEPS } from "./danger/blame"
import { createDuetView } from "./duet"
import { createDuetIdeasView } from "./duetIdeas"
import { createLesson } from "./open/lesson"
import { createOpenSign, preloadOpenSign } from "./open/sign"
import { createAlarm } from "./foes/alarm"
import { createFewTimes } from "./foes/fewTimes"
import { createSteam } from "./foes/steam"
import { createFoeFigure, glowingOf, picturesOf } from "./foes/figure"
import { scrapPictures } from "./foes/breaks/breakUp"
import { lastBlow } from "./foes/breaks/lastBlow"
import { foeGlasses } from "./foes/index"
import {
  noBoots as noBootsGlass,
  ward as wardGlass,
  WARD_REACH,
  warning as warningGlass,
} from "./foes/signs"
import { roomsAround } from "./glass/castle"
import { createHalo, preloadHalos } from "./glass/halo"
import { lightUp } from "./glass/lit"
import { championGlasses } from "./champions"
import { foes as foeKinds } from "@/src/sim/foes"
import { createPart, preloadGlass, restGlass } from "./glass/part"
import { createRealmsView } from "./champions/realms"
import { createGroundsView } from "./grounds"
import {
  BOSS_STANDS,
  isAsleep,
  isUnbroken,
  runsOn,
  sitsDown,
} from "./moments/bossEnd"
import { createHollowFigure } from "./hollow"
import { type Lean, leanOf } from "./lucky/pose"
import type { Pressed } from "./oomph/body"
import { createPairsView, hungOf, isWarnedBy } from "./pairs"
import { createPendulumsView } from "./pendulums"
import { createRopesView } from "./ropes"
import { createRubbedView } from "./rubbed"
import { createThreadsView } from "./threads"

type FoesView = Readonly<{
  view: Container
  /** Those that are about to strike, or do. Nothing that a blow throws up hides them. */
  over: Container
  /** What is even before the hero. */
  before: Container
  /** The warnings, which not even furniture hides. */
  told: Container
  /** Has the foes painted that may be met next. */
  prepare: (run: Run) => void
  step: (run: Run) => void
  /** How far all else holds back for somebody who begins to wind up, from 0 to 1. */
  warns: () => number
  draw: (run: Run, alpha: number) => void
}>

// Whoever is met in the rooms is lighter than all that stands there. Lords have halls
// that are lit for them.
for (const glasses of [foeGlasses, championGlasses]) {
  for (const [kind, look] of Object.entries(glasses)) {
    if (!foeKinds[kind as FoeName].isBoss) lightUp(picturesOf(look))
  }
}

/** So often it is said in words that no blow stops a foe. Its steam always tells. */
const SAID_BENT = 4
/** The sign of a warning is never higher than this on the screen. */
const WARNING_FROM = 104
const WARNING_UNDER = 106
/** A word about it stands right over that sign, or under both where there is no room. */
const WORD_OVER = 136
const WORD_FROM = 40
const WORD_UNDER = 142
/** So far over all that is drawn of the foe. */
const WARNING_GAP = 9
/** So far beside it the sign stands that it lets nobody bounce on it. */
const FED_UP_ASIDE = 44
/** All else holds back for so many steps of a wind-up, and comes and goes softly. */
const HUSH_STEPS = 26
const HUSHES = 0.22
/** So much of the edge of another foe is left then: nobody is to get lost. */
const HUSHED_EDGE = 0.5
/** So much is seen of the ring around a foe that is kept from harm. */
const WARD_SEEN = 0.5
/** How often a boss trembles from side to side before it falls apart. */
const STANDS_SHAKES = 20

const createFoeView = (foe: Foe) => {
  const { id, kind, reign, width, height } = foe
  // Whoever isn't there without a light is drawn twice.
  const figure =
    kind === "nobody"
      ? createHollowFigure(id)
      : createFoeFigure(glassOf(foe), id)
  // It has to be seen before any wall, so there is white around it.
  const isHall = kind === "tallboyar"
  const reach = Math.max(width, height) * 0.72
  const isLord = !!kindOf(kind).isBoss
  const alarm = createAlarm(reach, !isLord)
  const steam = createSteam()
  const ward = new Container({
    children: [
      new Graphics()
        .circle(0, 0, WARD_REACH)
        .fill({ color: "#aef0e4", alpha: 0.13 }),
      createPart(wardGlass).view,
    ],
  })
  const fedUp = new Container({
    children: [createHalo(noBootsGlass, 9), createPart(noBootsGlass).view],
  })
  const sign = kindOf(kind).opening ? createOpenSign() : null
  // It is less bright than the one within, who still has to be looked out for.
  ward.alpha = WARD_SEEN
  const view = new Container({ children: [ward, figure.view, fedUp] })
  const told = new Container({ children: [steam.view, alarm.view] })
  if (sign) view.addChildAt(sign.behind, 0)
  let time = 0
  /** How high it has been drawn in this wind-up. */
  let high = 0
  /** For how many steps it has let nobody bounce on it. */
  let fedFor = 0
  let fedWay = 1
  /** For how many steps no blow has stopped it. */
  let bentFor = 0

  return {
    view,
    /** What is told about it, which no furniture may hide. */
    told,
    /** What lies over all else while it is open. */
    sign: sign?.over,
    isOpen: () => !!sign && sign.part() > 0,
    hit: figure.hit,
    press: figure.press,
    fend: figure.fend,
    blame: figure.blame,
    tellBent: steam.tell,
    strip: figure.strip,
    step(foe: Foe, run: Run, isFrozen: boolean) {
      if (!isFrozen) {
        time += 1
        sign?.step(openingOf(foe, run))
      }
      fedFor = isFedUp(foe) ? fedFor + 1 : 0
      // A lord is never stopped by one, and needs no sign for that.
      const isBent = !isLord && !foe.reign && isBentOnIt(foe)
      if (!isBent) bentFor = 0
      else if (!isFrozen) bentFor += 1
      if (!isFrozen) steam.step()
      if (fedFor === 1) fedWay = -foe.facing
      figure.step(foe, isFrozen)
    },
    draw(foe: Foe, alpha: number, hush = 0, upright = 1) {
      // Lords have a hall of their own, where nobody loses them.
      const left = isRed(foe) ? 1 : mix(1, HUSHED_EDGE, hush)
      figure.edge(
        isLord ? 0 : edgeOfFoes() * left,
        isLord ? 0 : poolOfFoes() * left,
      )
      figure.open(sign?.part() ?? 0)
      figure.draw(foe, alpha)
      // One that is as large as his hall is drawn with what stands in it.
      figure.view.visible = !isHall
      // It is a ghost, and can be gone.
      figure.view.alpha = reign && kind === "overdue" ? seenOfMatron(foe) : 1
      const { x, y } = placeOf(foe, alpha)
      ward.visible = foe.isWarded
      ward.position.set(x, y - height / 2)
      ward.rotation = time * 0.03
      ward.scale.set((reach + Math.sin(time * 0.1) * 3) / WARD_REACH)
      const isWarning =
        foe.mood === "windup" && isWarnedBy(foe) && !foe.rises && !isHall
      if (!isWarning) alarm.hide()
      fedUp.visible = fedFor > 0 && !isHall
      if (bentFor > 0)
        steam.draw(
          bentFor,
          { x, y: y - height * 0.82 },
          width * 0.4,
          y - height * 1.2 - WORD_OVER < WORD_FROM
            ? y + WORD_UNDER
            : y - height * 1.2 - WORD_OVER,
        )
      else steam.hide()
      if (!isWarning && !fedUp.visible) {
        high = 0
        return
      }
      high = Math.max(high, y - figure.edges(true).top)
      const over = y - high - WARNING_GAP
      // Beside it, as the hero is over it, and always on the side that it began on.
      const beside = fedWay * (width / 2 + FED_UP_ASIDE)
      fedUp.position.set(x + beside, Math.max(over, WARNING_FROM) + 30)
      fedUp.rotation =
        Math.sin(fedFor * 0.7) * 0.3 * Math.max(0.15, 1 - fedFor / 40)
      fedUp.scale.set(mix(0.4, 1.1, Math.min(1, fedFor / 5)))
      if (!isWarning) return
      // Under one right below the edge of the room, and under one that is head down.
      const isUnder = over < WARNING_FROM || upright < 0
      const top = { x, y: isUnder ? y + WARNING_UNDER : over }
      alarm.draw(foe.moodSteps, { x, y: y - height / 2 }, top, time)
    },
    /** The sign that it lies open. One that hangs head down has its feet on top. */
    drawSign(foe: Foe, alpha: number, upright: number, isTaught: boolean) {
      if (!sign) return
      const { x, y } = placeOf(foe, alpha)
      const { top, bottom } = figure.edges(false)
      const isOver = upright >= 0
      const place = { x, y, width, height }
      const highest = isOver ? top : 2 * y - height - bottom
      sign.draw({ ...place, top: highest }, alpha, isTaught)
    },
    /** From 1, on its feet, to -1, head down. It turns about its middle. */
    turnOver(foe: Foe, alpha: number, upright: number) {
      view.scale.y = upright
      view.y = (1 - upright) * (placeOf(foe, alpha).y - foe.height / 2)
    },
    /** How the lucky one holds itself, about the middle of its feet. */
    lean(foe: Foe, alpha: number, { turn, wide, tall }: Lean) {
      const { x, y } = placeOf(foe, alpha)
      view.pivot.set(x, y)
      view.position.set(x, y)
      view.rotation = turn
      view.scale.set(wide, tall)
    },
    /** Takes all of that back, once it is over. */
    stand() {
      if (view.rotation === 0 && view.pivot.y === 0) return
      view.pivot.set(0, 0)
      view.position.set(0, 0)
      view.rotation = 0
      view.scale.set(1)
    },
    /** At 0 it is glass without light, that isn't really there yet. */
    light(part: number) {
      view.tint = part > 0 ? "#ffffff" : "#8c86dc"
      view.alpha = part > 0 ? 1 : 0.8
    },
    shatter(
      direction: number,
      isFlashing: boolean,
      force: number,
      crowd: number,
    ) {
      alarm.hide()
      steam.hide()
      fedUp.visible = false
      ward.visible = false
      // Those who still stand are seen before what is left of it.
      view.x = 0
      view.zIndex = -1
      figure.shatter({ direction, isFlashing, kind, height, force, crowd })
    },
    /** It has fallen, but still stands: `part` of that is over. */
    falter(part: number) {
      figure.cool()
      if (sign) sign.behind.visible = sign.over.visible = false
      alarm.hide()
      steam.hide()
      fedUp.visible = false
      ward.visible = false
      const far = 2 + part * 6
      view.x = Math.round(part * STANDS_SHAKES) % 2 ? far : -far
    },
    scatter: figure.scatter,
    destroy() {
      sign?.over.destroy({ children: true })
      figure.destroy()
      view.destroy({ children: true })
      told.destroy({ children: true })
    },
  }
}

/** A light that only waits to get up hurts nobody. */
const isDangerous = (foe: Foe) => !foe.rises && isRed(foe)

/** Those of the next wave, whose places are shown. */
const comingTo = ({ rooms, at }: Run): readonly Foe[] =>
  rooms[at].siege?.coming ?? []

/** All that are met in a room, with those that come later. */
const looksIn = ({ foes, siege }: Room) => [
  ...foes.map(glassOf),
  ...(siege?.waves.flat() ?? []).map((name) => foeGlasses[name]),
]

/** All kinds that may be met in this part of the castle. */
const kindsIn = ({ rooms }: Run): ReadonlySet<FoeName> => {
  const there = rooms.flatMap(({ foes, siege }) => [
    ...foes.map(({ kind }) => kind),
    ...(siege?.waves.flat() ?? []),
  ])
  const parts = there.flatMap((kind) => kindOf(kind).splitsInto?.kind ?? [])
  return new Set([...there, ...parts])
}
/** These come from nowhere, so their glass is always at hand. */
const isSudden = (kind: FoeName) => !!kindOf(kind).byCandle

type FoeView = ReturnType<typeof createFoeView>

type Fallen = {
  foeView: FoeView
  direction: number
  force: number
  /** In so many steps it falls apart. */
  stands: number
}

/**
 * Has all foes painted, once as the game begins. The little stages on the pages have
 * foes too, and mustn't ask for those that rest.
 */
export const preloadFoes = () => {
  for (const look of Object.values(foeGlasses)) {
    preloadGlass(picturesOf(look))
    preloadHalos(glowingOf(look))
  }
}

/** `bodyOf` tells how a blow presses a foe out of its shape, if it does. */
export const createFoesView = (
  flashes: Flashes,
  bodyOf: (foe: Foe) => Pressed | null = () => null,
): FoesView => {
  preloadOpenSign()
  preloadGlass([warningGlass, wardGlass, noBootsGlass, ...scrapPictures])
  const view = new Container()
  const rubbed = createRubbedView()
  const grounds = createGroundsView()
  const realms = createRealmsView()
  const pendulums = createPendulumsView()
  const pairs = createPairsView()
  const duet = createDuetView()
  const ideas = createDuetIdeasView()
  const threads = createThreadsView()
  const ropes = createRopesView()
  const all = new Container()
  const over = new Container()
  const signs = new Container()
  const told = new Container()
  const before = new Container({ children: [ideas.before, signs] })
  const lesson = createLesson(openStorage())
  const bentWords = createFewTimes(openStorage(), "saidBent", SAID_BENT)
  view.addChild(
    rubbed.view,
    grounds.view,
    realms.view,
    pendulums.view,
    ropes.view,
    ideas.behind,
    duet.view,
    threads.view,
    pairs.view,
    all,
    ideas.near,
  )
  const views = new Map<Foe, FoeView>()
  /** Those that are falling apart. */
  let fallen: Fallen[] = []
  /** A foe turns white when it is hit, unless that would flicker. */
  const isFlashing = () => flashes.ask() > 0.5
  let shown: Readonly<{ run: Run; at: number }> | null = null
  let hush = 0
  const beginsToWarn = (foe: Foe) =>
    foe.mood === "windup" &&
    foe.moodSteps < HUSH_STEPS &&
    !kindOf(foe.kind).isBoss &&
    isWarnedBy(foe)
  let guilty: { foe: number; steps: number } | null = null

  const viewOf = (foe: Foe): FoeView => {
    const known = views.get(foe)
    if (known) return known
    const added = createFoeView(foe)
    views.set(foe, added)
    all.addChild(added.view)
    told.addChild(added.told)
    if (added.sign) signs.addChild(added.sign)
    return added
  }

  let castle: Run["castle"] | null = null
  /** The foes of all other parts wait packed: they are half of all that is painted. */
  const enterCastle = (run: Run) => {
    castle = run.castle
    const all = Object.keys(foeGlasses) as FoeName[]
    restGlass(all.flatMap((kind) => picturesOf(foeGlasses[kind])))
    const here = [...kindsIn(run), ...all.filter(isSudden)]
    preloadGlass(here.flatMap((kind) => picturesOf(foeGlasses[kind])))
  }

  /** It may come in by any door, and is to be all there as it does. */
  const prepareHunter = (run: Run) => {
    if (!run.hunter || !nearingOf(run)) return
    const look = glassOf(run.hunter.foe)
    // What is asked for last is painted first: the wings, as it comes as a bat.
    preloadGlass(picturesOf(look).toReversed(), "next")
    preloadHalos(glowingOf(look), "next")
  }
  const prepare = (run: Run) => {
    if (run.castle !== castle) enterCastle(run)
    // The nearest come last, and so are painted first.
    for (const room of roomsAround(run, 1).toReversed()) {
      for (const look of looksIn(run.rooms[room])) {
        preloadGlass(picturesOf(look), "next")
        preloadHalos(glowingOf(look), "next")
      }
    }
    prepareHunter(run)
  }

  return {
    view,
    over,
    before,
    told,
    warns: () => hush,
    prepare,
    step(run) {
      const { foes, grid } = run.rooms[run.at]
      const isHere = shown?.run === run && shown.at === run.at
      shown = { run, at: run.at }
      for (const [foe, foeView] of views) {
        if (foes.includes(foe) || comingTo(run).includes(foe)) continue
        views.delete(foe)
        const falls = run.events.filter(
          (event) => event.type === "foeFell" && event.kind === foe.kind,
        )
        const isBeaten = isHunter(foe) && !!run.hunter?.isBeaten
        const isOutOfLuck = isLuckyOne(foe) && run.lucky?.mood === "beaten"
        const fall = falls.find(({ x }) => x === foe.x) ?? falls[0]
        const isFall = fall?.type === "foeFell"
        // The ends of the others are drawn elsewhere.
        const isBroken = !isAsleep(foe.kind) && !sitsDown(foe.kind)
        if (isHere && isBroken && (isFall || isBeaten || isOutOfLuck)) {
          all.addChild(foeView.view)
          const direction = isFall ? fall.direction : run.hero.facing
          const force = isFall ? lastBlow(run.events, fall) : 1
          const crowd = fallen.length
          const isEnd =
            isBeaten ||
            (!!kindOf(foe.kind).isBoss &&
              isWon(run.rooms[run.at]) &&
              !isUnbroken(foe.kind) &&
              !runsOn(foe.kind))
          const stands = isEnd ? BOSS_STANDS : 0
          fallen.push({ foeView, direction, force, stands })
          if (isEnd) foeView.falter(0)
          else foeView.shatter(direction, isFlashing(), force, crowd)
        } else foeView.destroy()
      }
      if (!isHere) {
        lesson.begin()
        prepare(run)
        // Few runs have more than some of them, so they are painted when needed.
        for (const { foes: there } of run.rooms) {
          for (const foe of there) {
            if (!foe.reign) continue
            preloadGlass(picturesOf(glassOf(foe)))
            preloadHalos(glowingOf(glassOf(foe)))
          }
        }
      }
      if (run.events.some(({ type }) => type === "hunter")) prepareHunter(run)
      if (!isHere || run.freeze === 0) {
        fallen = fallen.filter((one) => {
          const { foeView, direction, force } = one
          if (isHere && one.stands > 0) {
            one.stands -= 1
            foeView.falter(1 - one.stands / BOSS_STANDS)
            if (one.stands === 0)
              foeView.shatter(direction, isFlashing(), force, 0)
            return true
          }
          if (isHere && foeView.scatter(grid)) return true
          foeView.destroy()
          return false
        })
      }
      if (guilty) guilty.steps -= 1
      if (guilty && guilty.steps <= 0) guilty = null
      for (const event of run.events) {
        if (event.type === "heroHurt" && event.foe !== undefined) {
          guilty = { foe: event.foe, steps: SHOWN_STEPS }
        }
        if (event.type === "clang") {
          const struck = foes.find(({ id }) => id === event.foe)
          if (struck) viewOf(struck).fend(event.direction, isFlashing())
        }
        if (event.type === "stubborn") {
          const bent = foes.find(({ id }) => id === event.foe)
          if (bent) viewOf(bent).tellBent(bentWords)
        }
        if (event.type !== "foeHit") continue
        const foe = foes.find(({ id }) => id === event.foe)
        if (foe) {
          const foeView = viewOf(foe)
          if (event.isBorne) foeView.tellBent(bentWords)
          const isSmall = run.stats.repeats || !!event.isLight
          if (event.isMuffled || event.isDull)
            foeView.fend(event.direction, isFlashing())
          else foeView.hit(event.direction, isSmall, isFlashing())
          if (foeView.isOpen()) lesson.step(true, true)
        }
      }
      for (const foe of [...foes, ...comingTo(run)]) {
        viewOf(foe).step(foe, run, run.freeze > 0 || foe.heldSteps > 0)
      }
      if (run.freeze === 0)
        hush = mix(hush, foes.some(beginsToWarn) ? 1 : 0, HUSHES)
      const isOpen = foes.some((foe) => viewOf(foe).isOpen())
      if (run.freeze === 0) lesson.step(isOpen, false)
    },
    draw(run, alpha) {
      rubbed.draw(run)
      grounds.draw(run, alpha)
      realms.draw(run, alpha)
      pendulums.draw(run, alpha)
      ropes.draw(run, alpha)
      duet.draw(run, alpha)
      ideas.draw(run, alpha)
      threads.draw(run)
      pairs.draw(run, alpha)
      for (const foe of run.rooms[run.at].foes) {
        const foeView = viewOf(foe)
        foeView.strip(isRobbed(run, foe))
        foeView.press(bodyOf(foe))
        foeView.blame(guilty?.foe === foe.id)
        const upright = uprightOf(run, foe) * hungOf(foe)
        foeView.draw(foe, alpha, hush, upright)
        if (run.lucky?.foe === foe)
          foeView.lean(foe, alpha, leanOf(run.lucky, alpha))
        else foeView.turnOver(foe, alpha, upright)
        const fright = frightLean(run, foe, alpha)
        if (fright) foeView.lean(foe, alpha, fright)
        else if (run.fun) foeView.stand()
        foeView.drawSign(foe, alpha, upright, lesson.isShown())
        foeView.light(1)
        foeView.view.visible = foeView.told.visible = !isKept(run, foe)
        const isOver = isDangerous(foe) || guilty?.foe === foe.id
        const layer = isOver ? over : all
        if (foeView.view.parent !== layer) layer.addChild(foeView.view)
      }
      for (const foe of comingTo(run)) {
        const foeView = viewOf(foe)
        foeView.draw(foe, 1)
        foeView.light(0)
      }
    },
  }
}
