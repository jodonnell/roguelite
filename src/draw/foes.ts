import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { placeOf } from "./between"
import { createFoeFigure, picturesOf } from "./foes/figure"
import { foeGlasses } from "./foes/index"
import { preloadGlass } from "./glass/part"
import { INK } from "./look"
import { createPendulumsView } from "./pendulums"

type FoesView = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

/** The sign of a warning is never higher than this on the screen. */
const WARNING_FROM = 60
const WARNING_UNDER = 62

/** A ring of light that turns around a foe that is kept from harm. */
const drawWard = (g: Graphics, { width, height }: Foe, time: number) => {
  const reach = Math.max(width, height) * 0.72 + Math.sin(time * 0.1) * 3
  const y = -height / 2
  g.circle(0, y, reach)
    .fill({ color: "#aef0e4", alpha: 0.12 })
    .stroke({ color: INK, width: 13 })
  g.circle(0, y, reach).stroke({ color: "#aef0e4", width: 6 })
  for (let i = 0; i < 4; i += 1) {
    const angle = time * 0.04 + (i * Math.PI) / 2
    g.circle(Math.cos(angle) * reach, y + Math.sin(angle) * reach, 8)
      .fill("#ffe08a")
      .stroke({ color: INK, width: 4 })
  }
}

const createFoeView = (kind: Foe["kind"], id: number) => {
  const look = foeGlasses[kind]
  const figure = createFoeFigure(look, id)
  const high = look.high ?? kindOf(kind).height
  const warning = new Graphics()
    .roundRect(-6, -46, 12, 30, 5)
    .circle(0, -6, 7)
    .fill("#ff4b2e")
    .stroke({ color: "#ffffff", width: 4 })
  const ward = new Graphics()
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
      ward.position.set(x, y)
      ward.visible = foe.isWarded
      if (foe.isWarded) drawWard(ward.clear(), foe, time)
      warning.visible = foe.mood === "windup"
      // Under a foe that hangs right below the edge of the screen.
      const over = y - high - 44
      warning.position.set(x, over < WARNING_FROM ? y + WARNING_UNDER : over)
      warning.scale.set(1 + Math.sin(time * 0.5) * 0.15)
    },
    destroy() {
      figure.destroy()
      view.destroy({ children: true })
    },
  }
}
type FoeView = ReturnType<typeof createFoeView>

export const createFoesView = (): FoesView => {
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
