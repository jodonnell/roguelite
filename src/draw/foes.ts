import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { placeOf } from "./between"
import { createFoeFigure, picturesOf } from "./foes/figure"
import { foeGlasses } from "./foes/index"
import {
  ward as wardGlass,
  WARD_REACH,
  warning as warningGlass,
} from "./foes/signs"
import { createHalo } from "./glass/halo"
import { createPart, preloadGlass } from "./glass/part"
import { createPendulumsView } from "./pendulums"

type FoesView = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

/** The sign of a warning is never higher than this on the screen. */
const WARNING_FROM = 60
const WARNING_UNDER = 62

const createFoeView = (kind: Foe["kind"], id: number) => {
  const look = foeGlasses[kind]
  const figure = createFoeFigure(look, id)
  const high = look.high ?? kindOf(kind).height
  // It has to be seen before any wall, so there is white around it.
  const warning = new Container({
    children: [createHalo(warningGlass), createPart(warningGlass).view],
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

  return {
    view,
    hit: figure.hit,
    step(foe: Foe, isFrozen: boolean) {
      if (!isFrozen) time += 1
      figure.step(foe, isFrozen)
    },
    draw(foe: Foe, alpha: number) {
      figure.draw(foe, alpha)
      const { x, y } = placeOf(foe, alpha)
      ward.visible = foe.isWarded
      ward.position.set(x, y - height / 2)
      ward.rotation = time * 0.03
      ward.scale.set((reach + Math.sin(time * 0.1) * 3) / WARD_REACH)
      warning.visible = foe.mood === "windup"
      // Under a foe that hangs right below the edge of the screen.
      const over = y - high - 44
      warning.position.set(x, over < WARNING_FROM ? y + WARNING_UNDER : over)
      warning.scale.set(0.95 + Math.sin(time * 0.5) * 0.15)
    },
    destroy() {
      figure.destroy()
      view.destroy({ children: true })
    },
  }
}
type FoeView = ReturnType<typeof createFoeView>

export const createFoesView = (): FoesView => {
  preloadGlass([warningGlass, wardGlass])
  for (const look of Object.values(foeGlasses)) {
    preloadGlass(picturesOf(look))
  }
  const view = new Container()
  const pendulums = createPendulumsView()
  view.addChild(pendulums.view)
  const views = new Map<Foe, FoeView>()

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
      const { foes } = run.rooms[run.at]
      for (const [foe, foeView] of views) {
        if (foes.includes(foe)) continue
        foeView.destroy()
        views.delete(foe)
      }
      for (const event of run.events) {
        if (event.type !== "foeHit") continue
        const foe = foes.find(({ id }) => id === event.foe)
        if (foe) viewOf(foe).hit(event.direction)
      }
      for (const foe of foes) viewOf(foe).step(foe, run.freeze > 0)
    },
    draw(run, alpha) {
      pendulums.draw(run, alpha)
      for (const foe of run.rooms[run.at].foes) viewOf(foe).draw(foe, alpha)
    },
  }
}
