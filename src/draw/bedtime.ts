import { createElsewhere } from "./elsewhere"
import { Container, type Text } from "pixi.js"
import { clamp } from "@/src/sim/between"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { mix } from "./between"
import { createFoeFigure, type FoeFigure, picturesOf } from "./foes/figure"
import { insomniarch } from "./foes/insomniarch"
import { preloadGlass } from "./glass/part"
import { words } from "./words"

/*
 * The end of the Insomniarch. Nothing breaks: he nods, walks over to the bed that nobody
 * has ever slept in, lies down and snores. Nobody can hit him any more, as it is only drawn.
 */

/** He is asleep on his feet for so long, then he walks, and then he lies down. */
const NODS = 34
const WALKS = 11
const LIES_DOWN = 34
/** Where his feet are in bed: his head is on the pillow then. See `wakingRoom.ts`. */
const BED = { side: 9.4 * CELL, x: 9.3 * CELL, y: 12.5 * CELL }
const SNORES_EVERY = 84
const SNORE_STEPS = 76

type Scene = Readonly<{
  foe: Foe
  him: FoeFigure
  turned: Container
  says: readonly Text[]
  from: number
  walksFor: number
}>

export const createBedtimeView = () => {
  const view = new Container()
  let scene: Scene | null = null
  let age = 0

  const isElsewhere = createElsewhere()

  const clear = () => {
    scene?.him.destroy()
    for (const child of view.removeChildren()) child.destroy({ children: true })
    scene = null
  }

  const begin = (x: number, y: number) => {
    clear()
    age = 0
    const foe = createFoe("insomniarch", 0, x, y)
    Object.assign(foe, { attack: "nods", mood: "rest", cracks: 2 })
    foe.facing = x < BED.side ? 1 : -1
    const him = createFoeFigure(insomniarch, 1)
    const turned = new Container({ children: [him.view] })
    const says = ["z", "z", "Z"].map((text, i) =>
      words(text, 0, 0, { size: 38 + i * 14, color: "#cfe0ff", hasEdge: true }),
    )
    view.addChild(turned, ...says)
    const walksFor = Math.abs(x - BED.side) / WALKS
    scene = { foe, him, turned, says, from: x, walksFor }
  }

  return {
    view,
    step(run: Run) {
      if (isElsewhere(run)) clear()
      for (const event of run.events) {
        if (event.type === "foeFell" && event.kind === "insomniarch")
          begin(event.x, run.rooms[run.at].grid.length * CELL - 2 * CELL)
      }
      if (!scene || run.freeze > 0) return
      age += 1
      // It was put away as he fell.
      if (age === 2) preloadGlass(picturesOf(insomniarch), "next")
      const { foe, him, from, walksFor } = scene
      const part = clamp((age - NODS) / Math.max(1, walksFor), 0, 1)
      const x = mix(from, BED.side, part)
      const isOff = part > 0 && part < 1
      Object.assign(foe, {
        wasX: foe.x,
        x,
        vx: x - foe.x,
        moodSteps: age,
        attack: age < NODS ? "nods" : part < 1 ? "sleepwalks" : "bed",
        mood: age < NODS ? "rest" : "idle",
      })
      // In bed his feet are to the right, and his face is up.
      if (isOff) foe.facing = BED.side < from ? -1 : 1
      if (part === 1) foe.facing = 1
      him.step(foe, false)
    },
    draw(_: Run, alpha: number) {
      if (!scene) return
      const { foe, him, turned, says, walksFor } = scene
      const now = age + alpha
      him.draw(foe, alpha)
      const since = (now - NODS - walksFor) / LIES_DOWN
      const down = clamp(since, 0, 1) ** 2 * (3 - 2 * clamp(since, 0, 1))
      const x = mix(foe.wasX, foe.x, alpha)
      // It turns about his feet.
      turned.pivot.set(x, foe.y)
      turned.position.set(mix(x, BED.x, down), mix(foe.y, BED.y, down))
      turned.y -= Math.sin(down * Math.PI) * 60
      turned.rotation = -down * (Math.PI / 2 - 0.05)
      const isInBed = since > 1.4
      const head = { x: BED.x - 380, y: BED.y - 70 }
      for (const [i, one] of says.entries()) {
        const at = ((now + i * -14) % SNORES_EVERY) / SNORE_STEPS
        one.visible = isInBed && at > 0 && at < 1
        one.alpha = Math.sin(clamp(at, 0, 1) * Math.PI)
        one.position.set(head.x + i * 30 + at * 40, head.y - i * 34 - at * 60)
        one.rotation = Math.sin(at * 5 + i) * 0.16
      }
    },
  }
}
