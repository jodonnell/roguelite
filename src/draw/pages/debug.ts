import { Container, Graphics, Rectangle } from "pixi.js"
import { DEBUG_ROWS, MONSTERS } from "@/src/session/debug"
import {
  debugKit,
  type DebugPlace,
  debugPlaces,
  type Strength,
} from "@/src/sim/debug"
import { foes } from "@/src/sim/foes"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { lordNames, lords } from "@/src/sim/lords"
import { parts } from "@/src/sim/parts"
import type { Run } from "@/src/sim/state"
import { INK } from "@/src/draw/look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { homeLine, lineOf, wonLine } from "./felledLines"
import { createHints } from "./keys"
import type { Hands, Page } from "./page"
import { CREAM, fitTo, GOLD, PALE, say, SEA } from "./text"
import { whatDidIt } from "./whatDidIt"

/*
 * The debug page. It is a tool, and plain: it has no glass of its own, so that nobody
 * waits for that to be painted.
 */

const MIDDLE = STAGE_WIDTH / 2
const LEFT = 120
const WIDTH = STAGE_WIDTH - 2 * LEFT
const TOP = 196
const ROW = 74
const PANE = { height: 58, gap: 12 }
/** What isn't a place has its name before it. */
const NAMES = 170
/** Bosses stand under each other, also where an area has only one. */
const MOST_PLACES = Math.max(...debugPlaces.map(({ length }) => length))

const STRENGTH: Readonly<Record<Strength, string>> = {
  right: "Right for this area",
  none: "No upgrades",
  all: "All upgrades",
}
const ROW_NAMES: Readonly<Record<string, string>> = {
  strength: "Strength",
  hero: "Hero",
  cannotFall: "Can't die",
}

const bossIn = (hall: string): string =>
  lordNames
    .filter((name) => lords[name].hall === hall)
    .map((name) => foes[name].name.replace("Dame ", ""))
    .join(" & ")

const placeName = ({ part, lord, beginsAt }: DebugPlace): string => {
  if (beginsAt === "hunter") return `The hunter: ${foes.vespergilt.name}`
  if (!lord) return `Area ${part + 1}: ${parts[part].name}`
  const isOther = parts[part].boss !== lord
  return `Boss ${part + 1}${isOther ? ", the other one" : ""}: ${bossIn(lord)}`
}
const places = debugPlaces.flat()

const labelOf = ({ sets }: (typeof DEBUG_ROWS)[number], value: unknown) => {
  if (sets === "strength") return STRENGTH[value as Strength]
  if (sets === "hero") return heroes[value as HeroName].name
  if (sets === "cannotFall") return value ? "On" : "Off"
  if (value === MONSTERS) return "Meet a monster"
  const place = places.find(({ id }) => id === value)
  return place ? placeName(place) : ""
}

const counted = (count: number, one: string, more: string) =>
  `${count} ${count === 1 ? one : more}`

/** How the last one ended, in one line. */
const endOf = (run: Run): string => {
  const { name } = run.heir
  if (run.ending === "won") return wonLine(name)
  if (run.ending === "home") return homeLine(name)
  if (run.ending !== "fallen") return ""
  const plainly = whatDidIt(run)
  return plainly ? `${plainly}.` : lineOf(run.felledBy, name)
}

export const createDebugPage = (hands: Hands): Page => {
  const { menu, debug } = hands
  const ground = new Graphics()
    .rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT)
    .fill({ color: "#0d0a1c", alpha: 0.96 })
  // What is behind it hears no mouse.
  ground.eventMode = "static"
  const view = new Container()
  view.addChild(ground)
  const title = say("Debug: go to", MIDDLE, 116, { size: 52, isBare: true })
  view.addChild(title)

  const panes = DEBUG_ROWS.flatMap((row, i) => {
    const isPlace = row.sets === "place"
    const y = TOP + i * ROW + (isPlace ? 0 : 20)
    const from = LEFT + (isPlace ? 0 : NAMES)
    if (!isPlace) {
      const name = say(ROW_NAMES[row.sets], LEFT, y - 1, {
        size: 30,
        isBare: true,
      })
      name.anchor.set(0, 0.5)
      view.addChild(name)
    }
    const count = isPlace ? MOST_PLACES : row.values.length
    const wide = (LEFT + WIDTH - from + PANE.gap) / count - PANE.gap
    return row.values.map((value, column) => {
      const shape = new Graphics()
      const x = from + column * (wide + PANE.gap)
      shape.position.set(x, y - PANE.height / 2)
      shape.hitArea = new Rectangle(0, 0, wide, PANE.height)
      shape.eventMode = "static"
      shape.cursor = "pointer"
      shape.on("pointerover", () => menu.pointAtDebug(i, column))
      shape.on("pointertap", () => {
        menu.pointAtDebug(i, column)
        if (isPlace) hands.press("confirm")
        else menu.chooseDebug(i, column)
      })
      const label = say(labelOf(row, value), x + wide / 2, y - 1, {
        size: 26,
        isBare: true,
      })
      fitTo(label, wide - 20)
      view.addChild(shape, label)
      return { row: i, column, sets: row.sets, value, wide, shape, label }
    })
  })

  const kit = say("", MIDDLE, 886, { size: 24, isBare: true, color: SEA })
  const end = say("", MIDDLE, 926, { size: 28, isBare: true, color: GOLD })
  const hidden = say("Hidden things aren't listed.", MIDDLE, 1040, {
    size: 22,
    isBare: true,
    color: PALE,
  })
  const hints = createHints(MIDDLE, 984, 26, (deed) => {
    if (deed === "back" || deed === "confirm") hands.press(deed)
  })
  view.addChild(kit, end, hidden, hints.view)

  let drawn = ""
  const drawChoice = () => {
    const { at, choice, next } = debug
    const now = JSON.stringify([at, choice])
    if (now === drawn) return
    drawn = now
    for (const { row, column, sets, value, wide, shape, label } of panes) {
      const isAt = at.row === row && at.column === column
      const isChosen = choice[sets] === value
      shape
        .clear()
        .roundRect(0, 0, wide, PANE.height, 10)
        .fill(isChosen ? "#f0bb48" : "#2b2450")
        .stroke({
          color: isAt ? "#ffffff" : "#6a5a9c",
          width: isAt ? 6 : 2,
          alignment: 0.5,
        })
      label.style.fill = isChosen ? INK : isAt ? CREAM : PALE
    }
    const place = places.find(({ id }) => id === next.place)
    if (!place) {
      kit.text = "All monsters and champions, one at a time"
      return
    }
    const { upgrades, pieces } = debugKit({ ...next, part: place.part })
    const bought = counted(upgrades, "upgrade", "upgrades")
    const worn = counted(pieces, "piece", "pieces")
    kit.text = `${placeName(place)}, with ${bought}, ${worn} of gear`
  }

  return {
    view,
    setPlate() {},
    rest() {},
    enter() {},
    draw({ screen }, { shown }) {
      view.alpha = shown
      drawChoice()
      const tried = screen.name === "title" ? screen.tried : undefined
      end.text = tried ? endOf(tried) : ""
      hints.draw(
        [
          ["back", "Back"],
          ["choose", "Choose"],
          ["confirm", "Go"],
        ],
        hands.device(),
      )
    },
  }
}
