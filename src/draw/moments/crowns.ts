import { Container } from "pixi.js"
import { type Grid, isStoneAt } from "@/src/sim/grid"
import type { FoeName } from "@/src/sim/foes"
import type { Run } from "@/src/sim/state"
import { championGlasses } from "../champions"
import { coronet } from "../champions/dress"
import { GOLD, WHITE } from "../effects/look"
import type { Tools } from "../effects/show"
import type { Glass } from "../glass/paintPart"
import { easeOut } from "../pose"
import { createPart, preloadGlass } from "../glass/part"

/*
 * The crown of a champion that has fallen: it is thrown up, turns in the light, rings
 * on the floor, and is gone.
 */

type Fallen = Readonly<{ x: number; y: number; kind: FoeName }>

type Crown = {
  view: Container
  vy: number
  vx: number
  spin: number
  age: number
  /** Since when it lies on the floor. */
  lain: number
}

const crownGlass = coronet(58, 44, 3, "#c86aff")
const GRAVITY = 0.62
const THROWN = -17
const BOUNCE = 0.42
/** Half of how high it is. */
const LOW = 20
/** It is the prize: it grows as it flies up, so that one sees whose it was. */
const GROWS_TO = 1.7
const GROWS_STEPS = 16
/** So flat it is as it meets the floor, and it springs back. */
const FLAT = 0.34
const SPRINGS_STEPS = 9
const LIES_STEPS = 46
const GOES_STEPS = 12
const OFF = Math.PI * 2

/** How low the lowest of it is: that is what it stands on. */
const footOf = (glass: Glass) =>
  Math.max(...glass.flatMap(({ points }) => points.filter((_, i) => i % 2)))

export const createCrowns = () => {
  preloadGlass([crownGlass])
  const view = new Container()
  let crowns: Crown[] = []

  const move = (crown: Crown, grid: Grid, { glint }: Tools) => {
    const { position } = crown.view
    crown.age += 1
    const big =
      1 + (GROWS_TO - 1) * easeOut(Math.min(1, crown.age / GROWS_STEPS))
    const sprung = Math.min(1, crown.lain / SPRINGS_STEPS)
    const flat = FLAT * (1 - sprung) * Math.cos(sprung * 5)
    const low = LOW * big
    if (crown.lain > 0) {
      crown.lain += 1
      const left = Math.min(1, (LIES_STEPS - crown.lain) / GOES_STEPS)
      // It is pressed flat against the floor, not in the air.
      crown.view.pivot.y = LOW - LOW / (1 - flat)
      crown.view.scale.set(
        big * (1 + flat) * Math.max(0, left),
        big * (1 - flat) * Math.max(0, left),
      )
      if (crown.lain === LIES_STEPS - GOES_STEPS) glint(position, 1.5, GOLD[1])
      return
    }
    crown.view.scale.set(big)
    const wasRising = crown.vy < 0
    crown.vy += GRAVITY
    // It hangs there for a moment, and catches the light.
    if (wasRising && crown.vy >= 0) glint(position, 2.2, WHITE)
    const next = position.y + crown.vy
    if (crown.vy > 0 && isStoneAt(grid, position.x, next + low)) {
      glint(position, 1.1, GOLD[1])
      crown.vy *= -BOUNCE
      crown.vx *= 0.5
      crown.spin *= 0.5
      if (Math.abs(crown.vy) < 2) {
        crown.lain = 1
        crown.view.rotation = 0
      }
      return
    }
    position.set(position.x + crown.vx, next)
    crown.view.rotation += crown.spin
  }

  return {
    view,
    step(run: Run, tools: Tools) {
      const { grid } = run.rooms[run.at]
      for (const crown of crowns) move(crown, grid, tools)
      crowns = crowns.filter((crown) => {
        if (crown.lain < LIES_STEPS && crown.age < 400) return true
        crown.view.destroy({ children: true })
        return false
      })
    },
    throwUp({ x, y, kind }: Fallen, way: number) {
      const own = championGlasses[kind]?.crown ?? crownGlass
      const crown = new Container({ children: [createPart(own).view] })
      const [part] = crown.children
      part.y = LOW - footOf(own)
      crown.position.set(x, y - 40)
      view.addChild(crown)
      // It has turned around once by the time it is highest.
      const spin = (way * OFF * GRAVITY) / -THROWN
      crowns.push({
        view: crown,
        vx: way * 2.4,
        vy: THROWN,
        spin,
        age: 0,
        lain: 0,
      })
    },
    clear() {
      for (const { view: crown } of crowns) crown.destroy({ children: true })
      crowns = []
    },
  }
}
