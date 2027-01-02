import { Container, Rectangle } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import { sizeOfWords, words } from "@/src/draw/words"
import { capOf, MOUSE } from "./caps"

type Mark = keyof Device["marks"]
type Part = Mark | "+"

/** Everything that can be done in a run, by the keys that are set for it. */
const DEEDS = {
  move: ["left", "right"],
  jump: ["jump"],
  attack: ["attack"],
  strikeUp: ["up", "+", "attack"],
  plunge: ["down", "+", "attack"],
  drop: ["down", "+", "jump"],
  dash: ["dash"],
  spell: ["spell"],
  conjure: ["conjure"],
  take: ["up"],
  confirm: ["confirm"],
  /** Where a click on the page does something else than the key. */
  enter: ["confirm"],
  back: ["back"],
  clear: ["clear"],
  map: ["map"],
  pause: ["pause"],
  /** The bookmark goes away with each key that it came with. */
  goOn: ["pause", "pauseToo"],
  mute: ["mute"],
} satisfies Record<string, readonly Part[]>

/** On pages, the arrows are always the arrows. */
const ARROWS = {
  choose: ["left", "right"],
  look: ["left", "right", "up", "down"],
} as const

export type Deed = keyof typeof DEEDS | keyof typeof ARROWS

/** What is to be pressed for something now. */
const marksOf = (
  deed: Deed,
  { kind, marks, hasMouse }: Device,
): readonly string[] => {
  if (deed === "choose" || deed === "look") {
    if (hasMouse) return [MOUSE]
    return kind === "pad" ? ["cross"] : ARROWS[deed]
  }
  if (deed === "confirm" && hasMouse) return ["Left click"]
  // The stick does it, whatever is set.
  if (deed === "move" && kind === "pad") return ["stick"]
  if (deed === "plunge" && marks.plunge) return [marks.plunge]
  const parts: readonly Part[] = DEEDS[deed]
  return parts.map((part) => (part === "+" ? part : marks[part]))
}

/** The keys for something, side by side, with their left edge at 0. */
export const keysOf = (deed: Deed, device: Device) => {
  const row = Object.assign(new Container(), { long: 0 })
  for (const mark of marksOf(deed, device)) {
    if (!mark) continue
    const cap = capOf(mark, device)
    cap.x = row.long
    row.long += cap.long + 5
    row.addChild(cap)
  }
  row.long = Math.max(0, row.long - 5)
  return row
}

type Hint = readonly [Deed, string]

type Hints = Readonly<{
  view: Container
  draw: (hints: readonly Hint[], device: Device) => void
}>

const GAP = 46

/**
 * A row of keys, each with what it does, around a middle point. With `onTap`, a
 * mouse can do the same.
 */
export const createHints = (
  x: number,
  y: number,
  size = 28,
  onTap?: (deed: Deed) => void,
  color = "#fff4d6",
): Hints => {
  const view = new Container({ x, y })
  let drawn = ""
  return {
    view,
    draw(hints, device) {
      const now = JSON.stringify([hints, device, sizeOfWords(size)])
      if (now === drawn) return
      drawn = now
      for (const child of view.removeChildren()) {
        child.destroy({ children: true })
      }
      let long = 0
      for (const [deed, text] of hints) {
        const keys = keysOf(deed, device)
        if (keys.long === 0) continue
        const label = words(text, 0, -1, {
          size,
          color,
          hasEdge: true,
        })
        label.anchor.set(0, 0.5)
        const big = sizeOfWords(size) / size
        keys.scale.set(big)
        label.x = keys.long * big + 12
        const hint = new Container({ x: long, children: [keys, label] })
        const width = label.x + label.width
        if (onTap && !(deed in ARROWS)) {
          hint.eventMode = "static"
          hint.cursor = "pointer"
          hint.hitArea = new Rectangle(-GAP / 2, -32, width + GAP, 64)
          hint.on("pointertap", () => onTap(deed))
        }
        long += width + GAP
        view.addChild(hint)
      }
      for (const child of view.children) child.x -= (long - GAP) / 2
    },
  }
}
