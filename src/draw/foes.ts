import { Container, Graphics } from "pixi.js"
import { seenOfMatron } from "@/src/sim/champions/overdue"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { isRobbed } from "@/src/sim/trinkets/robbed"
import { placeOf } from "./between"
import { glassOf } from "./champions/glassOf"
import type { Flashes } from "./flashes"
import { createDuetView } from "./duet"
import { createFoeFigure, glowingOf, picturesOf } from "./foes/figure"
import { foeGlasses } from "./foes/index"
import {
  ward as wardGlass,
  WARD_REACH,
  warning as warningGlass,
} from "./foes/signs"
import { createHalo, preloadHalos } from "./glass/halo"
import { arePainted, createPart, preloadGlass } from "./glass/part"
import { createPairsView, isWarnedBy } from "./pairs"
import { createPendulumsView } from "./pendulums"
import { createThreadsView } from "./threads"

type FoesView = Readonly<{
  view: Container
  /** Has all of this castle painted that are to be met. */
  prepare: (run: Run) => void
  /** Whether those of the room are painted. */
  isReady: (run: Run) => boolean
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

/** The sign of a warning is never higher than this on the screen. */
const WARNING_FROM = 78
const WARNING_UNDER = 70
/** So far over all that is drawn of the foe. */
const WARNING_GAP = 13

const createFoeView = (foe: Foe) => {
  const { id, kind, reign, width, height } = foe
  const figure = createFoeFigure(glassOf(foe), id)
  // It has to be seen before any wall, so there is white around it.
  const warning = new Container({
    children: [createHalo(warningGlass, 9), createPart(warningGlass).view],
  })
  const ward = new Container({
    children: [
      new Graphics()
        .circle(0, 0, WARD_REACH)
        .fill({ color: "#aef0e4", alpha: 0.13 }),
      createPart(wardGlass).view,
    ],
  })
  const reach = Math.max(width, height) * 0.72
  const view = new Container({ children: [figure.view, ward, warning] })
  let time = 0
  /** How high it has been drawn in this wind-up. */
  let high = 0

  return {
    view,
    hit: figure.hit,
    strip: figure.strip,
    step(foe: Foe, isFrozen: boolean) {
      if (!isFrozen) time += 1
      figure.step(foe, isFrozen)
    },
    draw(foe: Foe, alpha: number) {
      figure.draw(foe, alpha)
      // It is a ghost, and can be gone.
      figure.view.alpha = reign && kind === "overdue" ? seenOfMatron(foe) : 1
      // One that is about to strike is seen before those that aren't.
      const isDangerous = foe.mood === "windup" || foe.mood === "strike"
      view.zIndex = isDangerous ? 1 : 0
      const { x, y } = placeOf(foe, alpha)
      ward.visible = foe.isWarded
      ward.position.set(x, y - height / 2)
      ward.rotation = time * 0.03
      ward.scale.set((reach + Math.sin(time * 0.1) * 3) / WARD_REACH)
      warning.visible = foe.mood === "windup" && isWarnedBy(foe)
      if (!warning.visible) {
        high = 0
        return
      }
      high = Math.max(high, y - figure.edges(true).top)
      const over = y - high - WARNING_GAP
      // Under a foe that hangs right below the edge of the screen.
      warning.position.set(x, over < WARNING_FROM ? y + WARNING_UNDER : over)
      warning.scale.set(0.95 + Math.sin(time * 0.26) * 0.15)
    },
    /** At 0 it is glass without light, that isn't really there yet. */
    light(part: number) {
      view.tint = part > 0 ? "#ffffff" : "#8c86dc"
      view.alpha = part > 0 ? 1 : 0.8
    },
    shatter(direction: number, isFlashing: boolean) {
      warning.visible = false
      ward.visible = false
      figure.shatter(direction, isFlashing)
    },
    scatter: figure.scatter,
    destroy() {
      figure.destroy()
      view.destroy({ children: true })
    },
  }
}
/** Those of the next wave, whose places are shown. */
const comingTo = ({ rooms, at }: Run): readonly Foe[] =>
  rooms[at].siege?.coming ?? []

type FoeView = ReturnType<typeof createFoeView>

export const createFoesView = (flashes: Flashes): FoesView => {
  preloadGlass([warningGlass, wardGlass])
  for (const look of Object.values(foeGlasses)) {
    preloadGlass(picturesOf(look))
    preloadHalos(glowingOf(look))
  }
  const view = new Container()
  const pendulums = createPendulumsView()
  const pairs = createPairsView()
  const duet = createDuetView()
  const threads = createThreadsView()
  const all = new Container({ sortableChildren: true })
  view.addChild(pendulums.view, duet.view, threads.view, pairs.view, all)
  const views = new Map<Foe, FoeView>()
  /** Those that are falling apart. */
  let fallen: FoeView[] = []
  /** A foe turns white when it is hit, unless that would flicker. */
  const isFlashing = () => flashes.ask() > 0.5
  let shown: Readonly<{ run: Run; at: number }> | null = null

  /**
   * Has those of this castle painted before all others, and those that stand here
   * before them. Few runs have more than some of the champions.
   */
  const prepare = ({ rooms, at }: Run) => {
    const others = rooms.filter((_, i) => i !== at)
    for (const { foes } of [rooms[at], ...others]) {
      for (const foe of foes) {
        preloadGlass(picturesOf(glassOf(foe)), true)
        preloadHalos(glowingOf(glassOf(foe)))
      }
    }
  }

  const viewOf = (foe: Foe): FoeView => {
    const known = views.get(foe)
    if (known) return known
    const added = createFoeView(foe)
    views.set(foe, added)
    all.addChild(added.view)
    return added
  }

  return {
    view,
    prepare,
    isReady: ({ rooms, at }) =>
      rooms[at].foes.every((foe) => arePainted(picturesOf(glassOf(foe)))),
    step(run) {
      const { foes, grid } = run.rooms[run.at]
      const isHere = shown?.run === run && shown.at === run.at
      shown = { run, at: run.at }
      for (const [foe, foeView] of views) {
        if (foes.includes(foe) || comingTo(run).includes(foe)) continue
        views.delete(foe)
        const fall = run.events.find(
          (event) => event.type === "foeFell" && event.kind === foe.kind,
        )
        if (isHere && fall?.type === "foeFell") {
          foeView.shatter(fall.direction, isFlashing())
          fallen.push(foeView)
        } else foeView.destroy()
      }
      if (!isHere) prepare(run)
      if (!isHere || run.freeze === 0) {
        fallen = fallen.filter((foeView) => {
          if (isHere && foeView.scatter(grid)) return true
          foeView.destroy()
          return false
        })
      }
      for (const event of run.events) {
        if (event.type !== "foeHit") continue
        const foe = foes.find(({ id }) => id === event.foe)
        if (foe) {
          viewOf(foe).hit(event.direction, run.stats.repeats, isFlashing())
        }
      }
      for (const foe of [...foes, ...comingTo(run)]) {
        viewOf(foe).step(foe, run.freeze > 0 || foe.heldSteps > 0)
      }
    },
    draw(run, alpha) {
      pendulums.draw(run, alpha)
      duet.draw(run, alpha)
      threads.draw(run)
      pairs.draw(run, alpha)
      for (const foe of run.rooms[run.at].foes) {
        const foeView = viewOf(foe)
        foeView.strip(isRobbed(run, foe))
        foeView.draw(foe, alpha)
        foeView.light(1)
      }
      for (const foe of comingTo(run)) {
        const foeView = viewOf(foe)
        foeView.draw(foe, 1)
        foeView.light(0)
      }
    },
  }
}
