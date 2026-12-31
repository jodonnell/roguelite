import { Container, Graphics } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import { CELL } from "@/src/sim/grid"
import type { Input } from "@/src/sim/input"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse, lancet } from "../glass/shapes"
import { cutGlass } from "../furniture/cutGlass"
import { capOf } from "../pages/caps"
import type { Lesson } from "./lesson"

/** A window in which one thing is done, and one for a hero that runs about in it. */
export const NARROW = 256
export const BROAD = 316
const HIGH = 340
const FRAME = 16
/** The window is over its keys. */
const KEYS_UNDER = 40
const KEY_SCALE = 1.55
const DONE_STEPS = 40

const NIGHT = ["#27357e", "#2c3f8c", "#223074", "#314897"]
const DAY = ["#ffd98a", "#ffe6ac", "#f8c468", "#ffefc4"]

const paneOf = (wide: number, colors: string[], light: number) =>
  cutGlass((cut) =>
    cut(lancet(0, 0, wide, HIGH), {
      colors,
      light,
      cut: fan(0, -HIGH * 0.36, 11, [96, 176]),
      lead: 4,
      inner: 2.2,
    }),
  )

/** The stone around it, as a line that goes all round and back inside. */
const ringOf = (outer: readonly number[], inner: readonly number[]) => {
  const back: number[] = []
  for (let i = inner.length - 2; i >= 0; i -= 2) {
    back.push(inner[i], inner[i + 1])
  }
  return [...outer, ...back]
}
const frameOf = (wide: number) =>
  cutGlass((cut) => {
    cut(
      ringOf(
        lancet(0, FRAME * 0.4, wide + FRAME * 2, HIGH + FRAME * 1.8),
        lancet(0, 0, wide, HIGH),
      ),
      {
        colors: ["#8a6a3a", "#7a5c34", "#987642"],
        light: 0.56,
        cut: fan(0, -HIGH * 0.36, 22),
        lead: 5,
      },
    )
    cut(box(-wide / 2 - 30, -2, wide + 60, 20), {
      colors: ["#987642", "#8a6a3a"],
      light: 0.66,
      cut: strips(0, 58),
      lead: 5,
    })
  })
/** What comes into its top when it is done. */
const star = cutGlass((cut) => {
  const points = Array.from({ length: 10 }, (_, i) => {
    const far = i % 2 ? 12 : 28
    const turn = (i / 10) * Math.PI * 2 - Math.PI / 2
    return [Math.cos(turn) * far, Math.sin(turn) * far]
  }).flat()
  cut(points, { colors: ["#fff6d4", "#ffe08a"], light: 1.2, cut: fan(0, 0, 5) })
  cut(ellipse(0, 0, 7, 7, 10), { colors: ["#ffffff"], light: 1.3, lead: 2 })
})

const cutWindow = (wide: number) => ({
  night: paneOf(wide, NIGHT, 0.5),
  day: paneOf(wide, DAY, 0.74),
  frame: frameOf(wide),
})
const cuts = { [NARROW]: cutWindow(NARROW), [BROAD]: cutWindow(BROAD) }
export const glassOfWindow = (wide: Wide) => [
  ...Object.values(cuts[wide]),
  star,
]

type Wide = typeof NARROW | typeof BROAD
/** What goes on in a window: 0, 0 is the middle of its sill. */
export type Scenery = Readonly<{
  view: Container
  /** What is pressed at the moment. */
  held: () => Input
  step: () => void
  draw: (alpha: number) => void
}>
type Hung = Pick<Lesson, "x" | "y" | "keys"> &
  Readonly<{
    wide: Wide
    /** All of it may be smaller, where there is less room. */
    scale?: number
  }>

type Shown = Lesson["keys"][number] | "plunge"

/** Down and attack are one key for whoever has one for both. */
const withPlunge = (keys: Lesson["keys"]): readonly Shown[] => {
  const isPlunge = keys.includes("down") && keys.includes("attack")
  if (!isPlunge) return keys
  const others = keys.filter((key) => !["down", "+", "attack"].includes(key))
  return [...others, "plunge"]
}

/** The keys of a lesson, each of which is pressed when it is in the window. */
const createKeys = (
  { keys }: Pick<Lesson, "keys">,
  { marks, ...device }: Device,
) => {
  const isStick =
    device.kind === "pad" && keys.includes("left") && keys.includes("right")
  const all = marks.plunge ? withPlunge(keys) : keys
  const caps = (isStick ? (["left"] as const) : all).flatMap((key) => {
    const mark = isStick ? "stick" : key === "+" ? key : marks[key]
    return mark ? [{ key, cap: capOf(mark, device) }] : []
  })
  const row = new Container()
  let long = 0
  for (const { cap } of caps) {
    cap.pivot.set(cap.long / 2, 0)
    cap.x = long + cap.long / 2
    long += cap.long + 12
    row.addChild(cap)
  }
  row.pivot.x = (long - 12) / 2
  row.scale.set(KEY_SCALE)
  return {
    view: row,
    draw(held: Input) {
      for (const { key, cap } of caps) {
        const isHeld = isStick
          ? held.left || held.right
          : key === "plunge"
            ? held.down && held.attack
            : key !== "+" && held[key]
        cap.y = isHeld ? 5 : 0
        cap.scale.set(isHeld ? 0.9 : 1)
        // One that waits is a little darker than one that is pressed.
        cap.tint = isHeld ? 0xffffff : 0xb4acc8
      }
    },
  }
}

export const createWindow = (
  hung: Hung,
  ghost: Scenery,
  isDoneBefore: boolean,
) => {
  const { night, day, frame } = cuts[hung.wide]
  const dark = createPart(night).view
  const gold = createPart(day).view
  const sign = createPart(star).view
  sign.y = -HIGH + 62
  const hole = new Graphics()
    .poly([...lancet(0, 0, hung.wide, HIGH)])
    .fill("#ffffff")
  const scene = new Container({ children: [ghost.view, hole] })
  scene.mask = hole
  // Those that fight here have to be brighter than who only shows it.
  scene.tint = 0xdadcf4
  const under = new Container({ y: KEYS_UNDER + 16 })
  const view = new Container({
    x: hung.x * CELL,
    y: hung.y * CELL,
    scale: hung.scale ?? 1,
    children: [dark, gold, scene, createPart(frame).view, sign, under],
  })
  let keys: ReturnType<typeof createKeys> | null = null
  let shownFor = ""
  let isDone = isDoneBefore
  let since = isDoneBefore ? DONE_STEPS : 0
  return {
    view,
    get isDone() {
      return isDone
    },
    step(isDoneNow: boolean) {
      isDone ||= isDoneNow
      if (isDone) since += 1
      ghost.step()
    },
    draw(alpha: number, device: Device) {
      const now = JSON.stringify(device)
      if (now !== shownFor) {
        shownFor = now
        keys?.view.destroy({ children: true })
        keys = createKeys(hung, device)
        under.addChild(keys.view)
      }
      ghost.draw(alpha)
      keys?.draw(ghost.held())
      const part = Math.min(1, (since + (isDone ? alpha : 0)) / DONE_STEPS)
      gold.alpha = part
      sign.visible = part > 0
      const pop = Math.min(1, part * 1.8)
      sign.scale.set(pop * (1 + Math.sin(pop * Math.PI) * 0.5))
      sign.rotation = (1 - pop) * 2
      under.alpha = 1 - part * 0.6
    },
  }
}
