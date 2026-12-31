import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { placeOf } from "./between"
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
import { createPart, preloadGlass } from "./glass/part"
import { createPendulumsView } from "./pendulums"
import { createThreadsView } from "./threads"

type FoesView = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

/** The sign of a warning is never higher than this on the screen. */
const WARNING_FROM = 78
const WARNING_UNDER = 70
/** So far over all that is drawn of the foe. */
const WARNING_GAP = 13

const createFoeView = (kind: Foe["kind"], id: number) => {
  const figure = createFoeFigure(foeGlasses[kind], id)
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
  const { width, height } = kindOf(kind)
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
      // One that is about to strike is seen before those that aren't.
      const isDangerous = foe.mood === "windup" || foe.mood === "strike"
      view.zIndex = isDangerous ? 1 : 0
      const { x, y } = placeOf(foe, alpha)
      ward.visible = foe.isWarded
      ward.position.set(x, y - height / 2)
      ward.rotation = time * 0.03
      ward.scale.set((reach + Math.sin(time * 0.1) * 3) / WARD_REACH)
      warning.visible = foe.mood === "windup"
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
/** Whether a thief has taken its trick from it. */
const isRobbed = ({ hero: { knack } }: Run, { id }: Foe) =>
  knack?.of === "magpie" && (knack.robbed[id]?.steps ?? 0) > 0

type FoeView = ReturnType<typeof createFoeView>

export const createFoesView = (flashes: Flashes): FoesView => {
  preloadGlass([warningGlass, wardGlass])
  for (const look of Object.values(foeGlasses)) {
    preloadGlass(picturesOf(look))
    preloadHalos(glowingOf(look))
  }
  const view = new Container({ sortableChildren: true })
  const pendulums = createPendulumsView()
  const duet = createDuetView()
  const threads = createThreadsView()
  view.addChild(pendulums.view, duet.view, threads.view)
  const views = new Map<Foe, FoeView>()
  /** Those that are falling apart. */
  let fallen: FoeView[] = []
  /** A foe turns white when it is hit, unless that would flicker. */
  const isFlashing = () => flashes.ask() > 0.5
  let shown: Readonly<{ run: Run; at: number }> | null = null

  const viewOf = (foe: Foe): FoeView => {
    const known = views.get(foe)
    if (known) return known
    const added = createFoeView(foe.kind, foe.id)
    views.set(foe, added)
    view.addChild(added.view)
    return added
  }

  return {
    view,
    step(run) {
      const { foes, grid } = run.rooms[run.at]
      const isHere = shown?.run === run && shown.at === run.at
      shown = { run, at: run.at }
      for (const [foe, foeView] of views) {
        if (foes.includes(foe)) continue
        views.delete(foe)
        const fall = run.events.find(
          (event) => event.type === "foeFell" && event.kind === foe.kind,
        )
        if (isHere && fall?.type === "foeFell") {
          foeView.shatter(fall.direction, isFlashing())
          fallen.push(foeView)
        } else foeView.destroy()
      }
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
      for (const foe of foes) viewOf(foe).step(foe, run.freeze > 0)
    },
    draw(run, alpha) {
      pendulums.draw(run, alpha)
      duet.draw(run, alpha)
      threads.draw(run)
      for (const foe of run.rooms[run.at].foes) {
        const foeView = viewOf(foe)
        foeView.strip(isRobbed(run, foe))
        foeView.draw(foe, alpha)
      }
    },
  }
}
