import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { foeLooks } from "./foes/index"
import { INK, plain, white } from "./look"
import { createPendulumsView } from "./pendulums"
import { createSquash } from "./squash"

type FoesView = Readonly<{
  view: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

/** For how many steps a foe is white after it is hit. */
const FLASH_STEPS = 6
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

const createFoeView = () => {
  const view = new Container()
  const normal = new Graphics()
  const flash = new Graphics()
  const warning = new Graphics()
    .roundRect(-6, -46, 12, 30, 5)
    .circle(0, -6, 7)
    .fill("#ff4b2e")
    .stroke({ color: "#ffffff", width: 4 })
  const body = new Container({ children: [normal, flash] })
  const ward = new Graphics()
  view.addChild(body, ward, warning)
  const squash = createSquash()
  let pose = ""
  let flashSteps = 0
  let time = 0

  return {
    view,
    hit() {
      flashSteps = FLASH_STEPS
      squash.hit(-0.22)
    },
    step(isFrozen: boolean) {
      if (isFrozen) return
      time += 1
      flashSteps = Math.max(0, flashSteps - 1)
      squash.step()
    },
    draw(foe: Foe, alpha: number) {
      const now = `${foe.mood} ${foe.attack}`
      if (pose !== now) {
        foeLooks[foe.kind](normal.clear(), plain, foe)
        foeLooks[foe.kind](flash.clear(), white, foe)
        // Each mood begins with a jolt, so that the change is seen.
        if (pose && foe.mood !== "idle") {
          squash.hit(foe.mood === "strike" ? 0.18 : -0.14)
        }
        pose = now
      }
      const { x, y } = placeOf(foe, alpha)
      const isWarning = foe.mood === "windup"
      view.position.set(x + (isWarning ? Math.sin(time * 1.9) * 3 : 0), y)
      const tall = squash.scale()
      body.scale.set(foe.facing / tall, tall)
      const isWalking = foe.isGrounded && Math.abs(foe.vx) > 0.5
      body.rotation = isWalking ? Math.sin(time * 0.35) * 0.04 : 0
      flash.visible = flashSteps > 0
      normal.visible = !flash.visible
      warning.visible = isWarning
      ward.visible = foe.isWarded
      if (foe.isWarded) drawWard(ward.clear(), foe, time)
      // Under a foe that hangs right below the edge of the screen.
      const over = -foe.height - 44
      warning.y = y + over < WARNING_FROM ? WARNING_UNDER : over
      warning.scale.set(1 + Math.sin(time * 0.5) * 0.15)
    },
  }
}
type FoeView = ReturnType<typeof createFoeView>

export const createFoesView = (): FoesView => {
  const view = new Container()
  const pendulums = createPendulumsView()
  view.addChild(pendulums.view)
  const views = new Map<Foe, FoeView>()

  const viewOf = (foe: Foe): FoeView => {
    const known = views.get(foe)
    if (known) return known
    const added = createFoeView()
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
        foeView.view.destroy({ children: true })
        views.delete(foe)
      }
      for (const event of run.events) {
        if (event.type !== "foeHit") continue
        const foe = foes.find(({ id }) => id === event.foe)
        if (foe) viewOf(foe).hit()
      }
      for (const foe of foes) viewOf(foe).step(run.freeze > 0)
    },
    draw(run, alpha) {
      pendulums.draw(run, alpha)
      for (const foe of run.rooms[run.at].foes) viewOf(foe).draw(foe, alpha)
    },
  }
}
