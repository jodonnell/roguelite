import { Container, Graphics } from "pixi.js"
import { seenOfMatron } from "@/src/sim/champions/overdue"
import type { FoeName } from "@/src/sim/foes"
import { openingOf } from "@/src/sim/foes/opening"
import { isFedUp } from "@/src/sim/foes/fedUp"
import type { Foe } from "@/src/sim/foes/foe"
import { isKept } from "@/src/sim/heroes/knacks/door/keep"
import { isHunter } from "@/src/sim/hunter/hunter"
import { isLuckyOne } from "@/src/sim/lucky/lucky"
import { nearingOf } from "@/src/sim/hunter/nearing"
import { openStorage } from "@/src/session/storage"
import { isWon } from "@/src/sim/room"
import type { Room, Run } from "@/src/sim/state"
import { boxesOf, isRed, kindOf } from "@/src/sim/stepFoes"
import { isRobbed } from "@/src/sim/trinkets/robbed"
import { placeOf } from "./between"
import { glassOf } from "./champions/glassOf"
import { edgeOfFoes, poolOfFoes } from "./clear"
import { uprightOf } from "./spells/wrongWayUp"
import type { Flashes } from "./flashes"
import { SHOWN_STEPS } from "./danger/blame"
import { createDuetView } from "./duet"
import { createDuetIdeasView } from "./duetIdeas"
import { createLesson } from "./open/lesson"
import { createOpenSign, preloadOpenSign } from "./open/sign"
import { createFoeFigure, glowingOf, picturesOf } from "./foes/figure"
import { givesOf } from "./blows/gives"
import { scrapPictures } from "./foes/breaks/breakUp"
import { lastBlow } from "./foes/breaks/lastBlow"
import { breatheLast } from "./foes/lastBreath"
import { foeGlasses } from "./foes/index"
import { ward as wardGlass, WARD_REACH } from "./foes/signs"
import { roomsAround } from "./glass/castle"
import { preloadHalos } from "./glass/halo"
import { lightUp } from "./glass/lit"
import { championGlasses } from "./champions"
import { foes as foeKinds } from "@/src/sim/foes"
import { createPart, preloadGlass, restGlass } from "./glass/part"
import { createRealmsView } from "./champions/realms"
import { createGroundsView } from "./grounds"
import {
  actsItsEnd,
  goesTo,
  isAsleep,
  isUnbroken,
  runsOn,
  sitsDown,
  standsFor,
} from "./moments/bossEnd"
import { createHollowFigure } from "./hollow"
import type { Corner } from "./hud/clear"
import { type Lean, leanOf } from "./lucky/pose"
import type { Pressed } from "./blows/body"
import { createPairsView, hungOf } from "./pairs"
import { createPendulumsView } from "./pendulums"
import { createRopesView } from "./ropes"
import { createRubbedView } from "./rubbed"
import { STAGE_HEIGHT, STAGE_WIDTH } from "./size"
import { createThreadsView } from "./threads"

type FoesView = Readonly<{
  view: Container
  /** Those that are about to strike, or do. Nothing that a blow throws up hides them. */
  over: Container
  /** What is even before the hero. */
  before: Container
  /** Has the foes painted that may be met next. */
  prepare: (run: Run) => void
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

// Whoever is met in the rooms is lighter than all that stands there. Lords have halls
// that are lit for them.
for (const glasses of [foeGlasses, championGlasses]) {
  for (const [kind, look] of Object.entries(glasses)) {
    if (!foeKinds[kind as FoeName].isBoss) lightUp(picturesOf(look))
  }
}

/** One that lets nobody bounce on it shakes itself like a wet dog, and again so often. */
const SHAKES_AGAIN = 55
const SHAKES_FOR = 24
const SHAKES_FAR = 9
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
  const soft = isLord ? 1 : Math.min(1, givesOf(kind).flat)
  const ward = new Container({
    children: [
      new Graphics()
        .circle(0, 0, WARD_REACH)
        .fill({ color: "#aef0e4", alpha: 0.13 }),
      createPart(wardGlass).view,
    ],
  })
  const sign = kindOf(kind).opening ? createOpenSign() : null
  // It is less bright than the one within, who still has to be looked out for.
  ward.alpha = WARD_SEEN
  const view = new Container({
    label: "foe",
    children: [ward, figure.view],
  })
  if (sign) view.addChildAt(sign.behind, 0)
  let time = 0
  /** For how many steps it has let nobody bounce on it. */
  let fedFor = 0
  let breath: ReturnType<typeof breatheLast> | null = null

  return {
    view,
    /** What lies over all else while it is open. */
    sign: sign?.over,
    isOpen: () => !!sign && sign.part() > 0,
    hit: (direction: number, isSmall: boolean, isFlashing: boolean) =>
      figure.hit(direction, isSmall, isFlashing, soft),
    press: figure.press,
    fend: figure.fend,
    bear: figure.bear,
    blame: figure.blame,
    strip: figure.strip,
    step(foe: Foe, run: Run, isFrozen: boolean) {
      if (!isFrozen) {
        time += 1
        sign?.step(openingOf(foe, run))
      }
      fedFor = isFedUp(foe) ? fedFor + 1 : 0
      const isProud = isLord && foe.kind !== "nobody"
      figure.step(foe, isFrozen, isProud ? undefined : run.hero)
    },
    draw(foe: Foe, alpha: number, pool = 1) {
      // Lords have a hall of their own, where nobody loses them.
      figure.edge(isLord ? 0 : edgeOfFoes(), isLord ? 0 : poolOfFoes() * pool)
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
      const since = fedFor % SHAKES_AGAIN
      const shaken = fedFor > 0 ? Math.max(0, 1 - since / SHAKES_FOR) : 0
      figure.view.x += Math.sin(since * 1.7) * SHAKES_FAR * shaken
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
      ward.visible = false
      const far = 2 + part * 6
      view.x = Math.round(part * STANDS_SHAKES) % 2 ? far : -far
    },
    /** The same, of a lord that has something to do then. It does a step of that. */
    act(grid: Room["grid"], isFrozen: boolean) {
      breath ??= breatheLast(foe)
      if (!isFrozen) breath.step(grid)
      figure.step(breath.last, isFrozen)
    },
    drawAct(alpha: number) {
      if (breath) figure.draw(breath.last, alpha)
    },
    scatter: figure.scatter,
    destroy() {
      sign?.over.destroy({ children: true })
      figure.destroy()
      view.destroy({ children: true })
    },
  }
}

/** The light on the floor below it reaches so many times as far as it is wide. */
const POOL_REACH = 1.25

/** How much of its light on the floor is left: those of many side by side blinded one. */
const shareOfPool = (foe: Foe, all: readonly Foe[]) => {
  let near = 1
  for (const other of all) {
    if (other === foe || Math.abs(other.y - foe.y) > other.height) continue
    const reach = ((foe.width + other.width) / 2) * POOL_REACH
    near += Math.max(0, 1 - Math.abs(other.x - foe.x) / reach)
  }
  return 1 / near
}

/** Who winds up is seen before all others. A light that only waits to get up hurts nobody. */
const isDangerous = (foe: Foe) =>
  !foe.rises && (isRed(foe) || foe.mood === "windup")

/** So far past its box is anything of a foe seen, and its light goes by how wide it is. */
const REACHES = 300

/** Whether a foe may be seen from here. A lord is always drawn, as large as some of them get. */
const isInView = (foe: Foe, { x, y, scale }: Corner): boolean => {
  if (kindOf(foe.kind).isBoss) return true
  const around = REACHES + foe.width
  return boxesOf(foe).some(
    ({ left, right, top, bottom }) =>
      right + around > x &&
      left - around < x + STAGE_WIDTH / scale &&
      bottom + around > y &&
      top - around < y + STAGE_HEIGHT / scale,
  )
}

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
  lasts: number
  isActing: boolean
  /** It isn't broken, as it is a part of the window then. */
  isGoing: boolean
}

/**
 * `bodyOf` tells how a blow presses a foe out of its shape, if it does, and `seen` which
 * part of the room is seen now.
 */
export const createFoesView = (
  flashes: Flashes,
  bodyOf: (foe: Foe) => Pressed | null = () => null,
  seen: () => Corner | null = () => null,
): FoesView => {
  preloadOpenSign()
  preloadGlass([wardGlass, ...scrapPictures])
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
  const before = new Container({ children: [ideas.before, signs] })
  const lesson = createLesson(openStorage())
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
  let guilty: { foe: number; steps: number } | null = null

  const viewOf = (foe: Foe): FoeView => {
    const known = views.get(foe)
    if (known) return known
    const added = createFoeView(foe)
    views.set(foe, added)
    all.addChild(added.view)
    if (added.sign) signs.addChild(added.sign)
    return added
  }

  let castle: Run["castle"] | null = null
  /**
   * The foes of all other parts wait packed, or aren't painted at all yet: they are half of
   * all that there is to paint.
   */
  const enterCastle = (run: Run) => {
    castle = run.castle
    const all = Object.keys(foeGlasses) as FoeName[]
    restGlass(all.flatMap((kind) => picturesOf(foeGlasses[kind])))
    const here = [...kindsIn(run), ...all.filter(isSudden)]
    const looks = here.map((kind) => foeGlasses[kind])
    preloadGlass(looks.flatMap(picturesOf))
    preloadHalos(looks.flatMap(glowingOf))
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
              (actsItsEnd(foe.kind) ||
                (!isUnbroken(foe.kind) && !runsOn(foe.kind))))
          const lasts = standsFor(foe.kind)
          const stands = isEnd ? lasts : 0
          const isActing = isEnd && actsItsEnd(foe.kind)
          const isGoing = isActing && !!goesTo(foe.kind)
          const how = { direction, force, stands, lasts, isActing, isGoing }
          fallen.push({ foeView, ...how })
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
      for (const { foeView, isActing, stands } of fallen)
        if (isActing && stands > 0) foeView.act(grid, run.freeze > 0)
      if (!isHere || run.freeze === 0) {
        fallen = fallen.filter((one) => {
          const { foeView, direction, force } = one
          if (isHere && one.stands > 0) {
            one.stands -= 1
            if (!one.isActing) foeView.falter(1 - one.stands / one.lasts)
            if (one.stands === 0 && one.isGoing) foeView.view.visible = false
            else if (one.stands === 0)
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
        if (event.type !== "foeHit") continue
        const foe = foes.find(({ id }) => id === event.foe)
        if (foe) {
          const foeView = viewOf(foe)
          const isSmall = run.stats.repeats || !!event.isLight
          if (event.isBorne) foeView.bear(isFlashing())
          else if (event.isDull) foeView.fend(event.direction, isFlashing())
          else foeView.hit(event.direction, isSmall, isFlashing())
          if (foeView.isOpen()) lesson.step(true, true)
        }
      }
      for (const foe of [...foes, ...comingTo(run)]) {
        viewOf(foe).step(foe, run, run.freeze > 0 || foe.heldSteps > 0)
      }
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
      // From the end on, the whole room comes to be seen.
      const from = run.ending ? null : seen()
      /** Most foes of a large room are elsewhere in it, and take as long to draw. */
      const isAway = (foe: Foe, foeView: FoeView) => {
        const isOut = !!from && !isInView(foe, from)
        if (isOut) foeView.view.visible = false
        if (isOut && foeView.sign) foeView.sign.visible = false
        return isOut
      }
      for (const foe of run.rooms[run.at].foes) {
        const foeView = viewOf(foe)
        if (isAway(foe, foeView)) continue
        foeView.strip(isRobbed(run, foe))
        foeView.press(bodyOf(foe))
        foeView.blame(guilty?.foe === foe.id)
        const upright = uprightOf(run, foe) * hungOf(foe)
        foeView.draw(foe, alpha, shareOfPool(foe, run.rooms[run.at].foes))
        if (run.lucky?.foe === foe)
          foeView.lean(foe, alpha, leanOf(run.lucky, alpha))
        else foeView.turnOver(foe, alpha, upright)
        foeView.drawSign(foe, alpha, upright, lesson.isShown())
        foeView.light(1)
        foeView.view.visible = !isKept(run, foe)
        const isOver = isDangerous(foe) || guilty?.foe === foe.id
        const layer = isOver ? over : all
        if (foeView.view.parent !== layer) layer.addChild(foeView.view)
      }
      for (const { foeView, isActing, stands } of fallen)
        if (isActing && stands > 0) foeView.drawAct(alpha)
      for (const foe of comingTo(run)) {
        const foeView = viewOf(foe)
        if (isAway(foe, foeView)) continue
        foeView.view.visible = true
        foeView.draw(foe, 1)
        foeView.light(0)
      }
    },
  }
}
