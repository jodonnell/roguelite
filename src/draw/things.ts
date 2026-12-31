import { Container, Graphics } from "pixi.js"
import type { Loot } from "@/src/sim/loot"
import type { Prop } from "@/src/sim/props"
import type { Shot, ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { preloadGlass } from "./glass/part"
import { createCrowd } from "./things/crowd"
import { lootGlass } from "./things/loot"
import { propGlass } from "./things/props"
import { flame, FLAME_HEIGHT, shotGlass } from "./things/shots"

type ThingsView = Readonly<{
  view: Container
  draw: (run: Run, alpha: number) => void
}>

/** The glow around each shot. */
const GLOWS: Readonly<Record<ShotLook, string>> = {
  bell: "#ffc46b",
  blot: "#a98aff",
  chip: "#ffc46b",
  wave: "#ffc46b",
  puddle: "#ff8a5c",
  firefly: "#d9ff7a",
  knell: "#ffe08a",
}
/** The flames of a puddle: how far aside they are, and how high. */
const FLAMES = [
  { aside: -17, high: 28 },
  { aside: 17, high: 26 },
  { aside: 1, high: 46 },
]
/** Coins that are worth more than this are bigger. */
const SMALL_VALUE = 9

/** Jars, chests, gold and all that flies, in stained glass. */
export const createThingsView = (): ThingsView => {
  const glows = new Graphics()
  // What hurts has to be seen first.
  preloadGlass([...Object.values(shotGlass), flame])
  const crowd = createCrowd([
    ...Object.values(propGlass).flat(),
    ...Object.values(lootGlass),
    ...Object.values(shotGlass),
    flame,
  ])

  const drawProp = ({ kind, id, x, y }: Prop) => {
    const looks = propGlass[kind]
    crowd.put(looks[id % looks.length], { x, y })
  }

  const drawLoot = (loot: Loot, alpha: number) => {
    const { x, y } = placeOf(loot, alpha)
    if (loot.look === "cake") {
      crowd.put(lootGlass.cake, { x, y })
      return
    }
    // It turns, each in its own time.
    const turn = 0.38 + 0.62 * Math.abs(Math.sin((loot.age + loot.vx * 9) / 9))
    const big = loot.value > SMALL_VALUE ? 1.4 : 1
    const pose = { x, y: y - 14 * big, wide: turn * big, high: big }
    crowd.put(lootGlass.coin, pose)
  }

  const drawShot = (shot: Shot, alpha: number) => {
    const { look, vx, vy, age, height } = shot
    const { x, y: foot } = placeOf(shot, alpha)
    const y = foot - height / 2
    const glow = (reach: number, down = y) => {
      for (const part of [1, 0.85, 0.7, 0.55]) {
        glows
          .circle(x, down, reach * part)
          .fill({ color: GLOWS[look], alpha: 0.09 })
      }
    }
    if (look === "knell") {
      // Rings of sound that go out from the bell.
      for (const late of [0, 5, 10]) {
        const part = Math.max(0, Math.min(1, (age + alpha - late) / 8))
        glows
          .circle(x, y, (height / 2) * part)
          .stroke({ color: GLOWS[look], width: 9, alpha: 0.8 * part })
      }
      return
    }
    const glass = shotGlass[look]
    switch (look) {
      case "blot":
        glow(40)
        crowd.put(glass, { x, y, angle: Math.atan2(vy, vx) })
        break
      case "bell": {
        // A great chip will do until the bell has a picture of its own.
        const angle = (age + alpha) * 0.2 * Math.sign(vx)
        glow(80)
        crowd.put(glass, { x, y, angle, wide: 2.4, high: 2.4 })
        break
      }
      case "chip":
        glow(40)
        crowd.put(glass, { x, y, angle: (age + alpha) * 0.22 * Math.sign(vx) })
        break
      case "wave":
        glow(62, foot - 34)
        crowd.put(glass, { x, y: foot, wide: Math.sign(vx) })
        break
      case "puddle": {
        // It shrinks before it goes out, so that it is seen when that is.
        const left = shot.lasts ? (shot.lasts - age) / 50 : 1
        const big = Math.max(0.25, Math.min(1, age / 8, left))
        glow(56 * big, foot - 16)
        crowd.put(glass, { x, y: foot, wide: big })
        for (const { aside, high } of FLAMES) {
          const flicker = Math.sin(age / 4 + aside + x) * 6
          crowd.put(flame, {
            x: x + aside * big,
            y: foot - 4,
            wide: big,
            high: ((high + flicker) / FLAME_HEIGHT) * big,
          })
        }
        break
      }
      case "firefly":
        glow(34)
        crowd.put(glass, { x, y, wide: vx < 0 ? -1 : 1 })
        break
    }
  }

  return {
    view: new Container({ children: [glows, crowd.view] }),
    draw(run, alpha) {
      const { props, loot } = run.rooms[run.at]
      glows.clear()
      for (const prop of props) drawProp(prop)
      for (const one of loot) drawLoot(one, alpha)
      for (const shot of run.shots) drawShot(shot, alpha)
      crowd.finish()
    },
  }
}
