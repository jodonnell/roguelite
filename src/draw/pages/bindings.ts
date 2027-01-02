import { Container, Graphics, Rectangle } from "pixi.js"
import { type Action, SLOTS } from "@/src/session/bindings"
import {
  BINDING_ROWS,
  COLUMNS,
  kindOfColumn,
  type Note,
} from "@/src/session/menu"
import { INK } from "@/src/draw/look"
import { STAGE_WIDTH } from "@/src/draw/size"
import { capOf } from "./caps"
import { createHints } from "./keys"
import type { Hands, Page } from "./page"
import { createPanel } from "./panel"
import { BINDINGS_OUTLINE, placeOfSlot } from "./plates/bindings"
import { CREAM, fitTo, GOLD, PALE, say, SEA } from "./text"

const MIDDLE = STAGE_WIDTH / 2
const LEFT = 330

/** What each action is called. */
const NAMES: Readonly<Record<Action, string>> = {
  left: "Go left",
  right: "Go right",
  up: "Up, strike up, take",
  down: "Down, and drop",
  jump: "Jump",
  attack: "Attack",
  plunge: "Plunge, in the air",
  dash: "Dash",
  spell: "Knack, or fireflies",
  conjure: "Found spell",
  map: "Map, while held",
  pause: "Pause",
  mute: "Mute",
  louder: "Louder",
  quieter: "Quieter",
}
const ALWAYS =
  "Esc, Enter, the arrows, the stick and the menu button always work."

const lineOf = (note: Note | null): string | null => {
  switch (note?.type) {
    case "swapped":
      return `“${NAMES[note.other]}” had that one, and has the old one now.`
    case "taken":
      return `“${NAMES[note.other]}” had that one, and still has another.`
    case "last":
      return `It is the last one for “${NAMES[note.other]}”. Set another there first.`
    case "reserved":
      return "That one is needed elsewhere. Another will do."
    case "reset":
      return "All is as it was at the start."
    default:
      return null
  }
}

/** What every key and every button does. */
export const createBindingsPage = (hands: Hands): Page => {
  const { menu, bindings } = hands
  const { view, content, surface, draw } = createPanel(
    "bindings",
    BINDINGS_OUTLINE,
    () => hands.press("back"),
  )
  const marker = new Graphics()
  const caps = new Container()
  const slots = BINDING_ROWS.flatMap((row) =>
    Array.from({ length: row === "reset" ? 1 : COLUMNS }, (_, column) => {
      const { x, y, width, height } = placeOfSlot(row, column)
      const target = new Container({ eventMode: "static", cursor: "pointer" })
      target.hitArea = new Rectangle(x - 5, y - 4, width + 10, height + 8)
      target.on("pointerover", () => menu.pointAtBinding(row, column))
      target.on("pointertap", () => {
        menu.pointAtBinding(row, column)
        hands.press("confirm")
      })
      return { row, column, target }
    }),
  )
  const names = BINDING_ROWS.map((row) => {
    const { x, y, width, height } = placeOfSlot(row, 0)
    const isReset = row === "reset"
    const text = isReset ? "All as it was at the start" : NAMES[row]
    const at = isReset ? x + width / 2 : LEFT
    const name = say(text, at, y + height / 2 - 1, { size: 30, isBare: true })
    if (!isReset) name.anchor.set(0, 0.5)
    fitTo(name, isReset ? width - 30 : 285)
    return { row, name }
  })
  const headOf = (text: string, column: number) => {
    const from = placeOfSlot("left", column)
    const to = placeOfSlot("left", column + SLOTS - 1)
    const middle = (from.x + to.x + to.width) / 2
    return say(text, middle, 180, { size: 28, isBare: true, color: SEA })
  }
  const waiting = say("", 0, 0, { size: 25, isBare: true, color: GOLD })
  const line = say("", MIDDLE, 938, { size: 26, isBare: true })
  const hints = createHints(MIDDLE, 990, 26, (deed) => {
    if (deed === "back" || deed === "confirm" || deed === "clear") {
      hands.press(deed)
    }
  })
  content.addChild(
    say("Keys and buttons", MIDDLE, 122, { size: 48, isBare: true }),
    headOf("Keys and mouse", 0),
    headOf("Gamepad", SLOTS),
    ...names.map(({ name }) => name),
    ...slots.map(({ target }) => target),
    caps,
    waiting,
    marker,
    line,
    hints.view,
  )
  let drawn = ""

  /** The pictures of all that is set, when something of it has changed. */
  const drawCaps = () => {
    const { family } = hands.device()
    const wanted = slots.map(({ row, column }) => {
      if (row === "reset") return ""
      const kind = kindOfColumn(column)
      const code = bindings.of(row, kind)[column % SLOTS]
      if (!code) return ""
      return kind === "keys" ? hands.nameOf(code) : code
    })
    const now = JSON.stringify([wanted, family, menu.binding, menu.isListening])
    if (now === drawn) return
    drawn = now
    for (const child of caps.removeChildren()) child.destroy({ children: true })
    slots.forEach(({ row, column }, i) => {
      const { binding, isListening } = menu
      const isPointed = binding.row === row && binding.column === column
      if (!wanted[i] || (isPointed && isListening)) return
      const { x, y, width, height } = placeOfSlot(row, column)
      const cap = capOf(wanted[i], { kind: kindOfColumn(column), family })
      cap.scale.set(Math.min(0.96, (width - 16) / cap.long))
      const left = x + (width - cap.long * cap.scale.x) / 2
      cap.position.set(left, y + height / 2)
      caps.addChild(cap)
    })
  }

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter: () => surface.glow()?.darken(),
    draw(_, { seconds, shown }) {
      const { binding, isListening, note } = menu
      drawCaps()
      for (const { row, name } of names) {
        name.style.fill = row === binding.row ? GOLD : CREAM
      }
      const glow = surface.glow()
      for (const { row, column } of slots) {
        const isPointed = row === binding.row && column === binding.column
        const isWaiting = isPointed && isListening
        // Where the old one went, or what is still in need of it, lights up too.
        const other = note && "other" in note ? note.other : null
        const isOther =
          row === other && kindOfColumn(column) === kindOfColumn(binding.column)
        const lit = isWaiting ? 1 : isPointed ? 0.62 : isOther ? 0.45 : 0.12
        glow?.turn(`${row} ${column}`, lit)
      }
      const place = placeOfSlot(binding.row, binding.column)
      const { x, y, width, height } = place
      marker.clear()
      for (const [color, line] of [
        [INK, 10],
        [GOLD, 5],
      ] as const) {
        marker.roundRect(x - 3, y - 3, width + 6, height + 6, 5)
        marker.stroke({ color, width: line })
      }
      const kind = kindOfColumn(binding.column)
      waiting.visible = isListening
      waiting.text = kind === "keys" ? "Key or click" : "Press"
      waiting.style.fill = "#ffffff"
      waiting.position.set(x + width / 2, y + height / 2 - 1)
      const said = lineOf(note)
      const name = binding.row === "reset" ? "" : NAMES[binding.row]
      const what =
        kind === "keys" ? "key or mouse button" : "button of the gamepad"
      line.text =
        said ??
        (isListening ? `Press the ${what} that is to be “${name}”.` : ALWAYS)
      line.style.fill = said || isListening ? GOLD : PALE
      hints.draw(
        isListening
          ? [["pause", "Leave it as it is"]]
          : binding.row === "reset"
            ? [
                ["back", "Back"],
                ["confirm", "Put all back"],
              ]
            : [
                ["back", "Back"],
                ["confirm", "Set"],
                ["clear", "Take away"],
              ],
        hands.device(),
      )
      draw(seconds, shown)
    },
  }
}
