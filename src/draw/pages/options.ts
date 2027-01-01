import { Container, Graphics, Rectangle, type Text } from "pixi.js"
import { choiceOf, type ComfortRow } from "@/src/session/comfort"
import {
  isComfort,
  isDeed,
  type Note,
  OPTION_ROWS,
  type OptionRow,
} from "@/src/session/menu"
import { MOST_VOLUME } from "@/src/session/volume"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { INK } from "@/src/draw/look"
import { STAGE_WIDTH } from "@/src/draw/size"
import { createThornsSample } from "@/src/draw/thorns/sample"
import { createHints } from "./keys"
import type { Hands, Page } from "./page"
import { createPanel } from "./panel"
import {
  heightOfOption,
  OPTION_PANES,
  OPTIONS_OUTLINE,
  panesOfOption,
  placeOfPane,
  ROW,
} from "./plates/options"
import { CREAM, fitTo, GOLD, PALE, say } from "./text"

const MIDDLE = STAGE_WIDTH / 2
const LEFT = 440

type Chosen = Exclude<OptionRow, "all" | "music" | "sounds">
const PANES: Readonly<Record<Chosen, readonly string[]>> = {
  shake: ["Full", "Less", "None"],
  flashes: ["Full", "Fewer"],
  danger: ["Red", "Red with thorns"],
  words: ["Usual", "Larger"],
  numbers: ["Shown", "Hidden"],
  screen: ["Window", "Whole screen"],
  rumble: ["Full", "Less", "None"],
  bindings: ["Look and change"],
  runs: ["Save my last runs"],
  counts: ["Yes", "No"],
  harm: ["All of it", "Half", "A quarter"],
  foes: ["Quick", "Slower", "Slowest"],
  debug: ["Go anywhere"],
}

/** What each row is called, and what it is for. */
const ROWS: Readonly<Record<OptionRow, readonly [string, string]>> = {
  all: ["All sound", "Everything that is heard."],
  music: ["Music", "The music of the castle alone."],
  sounds: ["Sounds", "Hits, steps, and the warnings of enemies."],
  shake: ["Shaking", "How much the picture shakes when something hits hard."],
  flashes: ["Flashes", "How brightly glass flares up when it is hit."],
  danger: [
    "Danger",
    "What is about to hurt you is red, and can grow thorns too.",
  ],
  words: ["Words", "The size of small words, and of the numbers in a fight."],
  numbers: ["Numbers", "How much damage each hit does, as a number."],
  screen: ["Screen", "In its window, or over the whole screen."],
  rumble: ["Rumble", "How strongly a gamepad shakes, if it can."],
  bindings: ["Keys and buttons", "Every one of them can be set as you like."],
  runs: [
    "Replays",
    "Saves a file that tells how you played, and nothing about you.",
  ],
  counts: [
    "Count my runs",
    "Tells the maker how long and how far you play. No name, no cookies.",
  ],
  harm: ["A hit takes", "How much you lose when you are hit."],
  foes: ["Enemies are", "How fast enemies move, and all that they throw."],
  debug: [
    "Debug",
    "Go to any area or boss at once. Your own game stays as it is.",
  ],
}
const REFUSED = "The browser wants a key or a click for that, not a gamepad."

const savedLine = (count: number) => {
  if (count === 0) return "There is no run to save yet."
  const runs = count === 1 ? "Your last run is" : `Your last ${count} runs are`
  return `${runs} in the file: how you played, and nothing about you.`
}
const lineOf = (row: OptionRow, note: Note | null) => {
  if (note?.type === "screenRefused") return REFUSED
  return note?.type === "runsSaved" ? savedLine(note.count) : ROWS[row][1]
}

const SHAKING_STEPS = 0.45 * STEPS_PER_SECOND

export const createOptionsPage = (hands: Hands): Page => {
  const { menu, comfort, volume, fullScreen } = hands
  const { view, content, surface, draw } = createPanel(
    "options",
    OPTIONS_OUTLINE,
    () => hands.press("back"),
  )

  /** Which pane of a row is lit. For the volumes, all below it are too. */
  const chosenIn = (row: OptionRow): number => {
    if (isComfort(row)) return choiceOf(comfort, row)
    if (row === "screen") return Number(fullScreen.isOn)
    return isDeed(row) ? -1 : volume.levels[row] - 1
  }
  const choosePane = (row: OptionRow, pane: number) => {
    menu.pointAtOption(row)
    if (isDeed(row)) hands.press("confirm")
    else if (pane !== chosenIn(row)) menu.choosePane(row, pane)
  }

  const marker = new Graphics().poly([-10, -12, 10, 0, -10, 12]).fill(GOLD)
  marker.stroke({ color: INK, width: 4, join: "round", alignment: 0 })
  const rows = OPTION_ROWS.map((row) => {
    const y = heightOfOption(row)
    const name = say(ROWS[row][0], LEFT, y - 1, { size: 32, isBare: true })
    name.anchor.set(0, 0.5)
    fitTo(name, OPTION_PANES.x - LEFT - 34)
    const isVolume = panesOfOption(row) === MOST_VOLUME
    const labels: readonly Text[] = isVolume
      ? []
      : PANES[row as Chosen].map((text, pane) => {
          const place = placeOfPane(row, pane)
          const x = place.x + place.width / 2
          const label = say(text, x, y - 1, { size: 26, isBare: true })
          return fitTo(label, place.width - 22)
        })
    const target = new Container({ eventMode: "static", cursor: "pointer" })
    target.hitArea = new Rectangle(
      LEFT - 60,
      y - ROW.height / 2,
      1500 - LEFT + 80,
      ROW.height,
    )
    const paneAt = (x: number) => {
      const part = (x - OPTION_PANES.x) / OPTION_PANES.width
      const count = panesOfOption(row)
      // Left of the first pane, it is silent.
      if (isVolume && part < 0) return -1
      return Math.max(0, Math.min(count - 1, Math.floor(part * count)))
    }
    const isAtPanes = (x: number) => x > OPTION_PANES.x - 30
    let isHeld = false
    target.on("pointerover", () => menu.pointAtOption(row))
    target.on("pointerdown", (event) => {
      const { x } = event.getLocalPosition(target)
      isHeld = isVolume && isAtPanes(x)
      if (isHeld) choosePane(row, paneAt(x))
    })
    target.on("globalpointermove", (event) => {
      if (isHeld) choosePane(row, paneAt(event.getLocalPosition(target).x))
    })
    target.on("pointerup", () => {
      isHeld = false
    })
    target.on("pointerupoutside", () => {
      isHeld = false
    })
    target.on("pointertap", (event) => {
      const { x } = event.getLocalPosition(target)
      if (!isVolume && isAtPanes(x)) choosePane(row, paneAt(x))
    })
    return { row, y, name, labels, target }
  })
  const line = say("", MIDDLE, 942, { size: 27, isBare: true, color: PALE })
  /** Shows what the size of words does to those of a fight. */
  const sample = say("12", 1562, heightOfOption("numbers"), { size: 34 })
  const thorns = createThornsSample()
  thorns.view.position.set(OPTION_PANES.x - 96, heightOfOption("danger"))
  const hints = createHints(MIDDLE, 992, 26, (deed) => {
    if (deed === "back" || deed === "confirm" || deed === "mute") {
      hands.press(deed)
    }
  })
  content.addChild(
    say("Settings", MIDDLE, 122, { size: 52, isBare: true }),
    ...rows.flatMap(({ target, name, labels }) => [target, name, ...labels]),
    marker,
    sample,
    thorns.view,
    line,
    hints.view,
  )

  const drawRow = ({ row, y, name, labels }: (typeof rows)[number]) => {
    const isPointed = row === menu.option
    name.style.fill = isPointed ? GOLD : CREAM
    if (isPointed) marker.position.set(LEFT - 28, y)
    const chosen = chosenIn(row)
    const glow = surface.glow()
    for (let pane = 0; pane < panesOfOption(row); pane += 1) {
      const isLit = labels.length === 0 ? pane <= chosen : pane === chosen
      const lit = labels.length === 0 && volume.isMuted ? 0.3 : 1
      const isDoor = isDeed(row) && isPointed
      glow?.turn(`${row} ${pane}`, isLit ? lit : isDoor ? 0.55 : 0)
    }
    labels.forEach((label, pane) => {
      // Until the glass is painted, no pane is bright behind it.
      const chosenColor = glow ? INK : GOLD
      label.style.fill =
        pane === chosen ? chosenColor : isPointed ? CREAM : PALE
    })
  }
  /** What was just chosen is shown at once. */
  const swayOf = (row: ComfortRow | null) => {
    const left = 1 - menu.sinceChoice / SHAKING_STEPS
    if (row !== "shake" || left <= 0) return { x: 0, y: 0 }
    const far = left * 16 * comfort.shake
    const time = menu.sinceChoice
    return { x: Math.sin(time * 1.9) * far, y: Math.cos(time * 2.3) * far }
  }

  return {
    view,
    setPlate: surface.setPlate,
    rest: surface.rest,
    enter: () => surface.glow()?.darken(),
    draw(_, { seconds, shown }) {
      const { option, note } = menu
      rows.forEach(drawRow)
      line.text = lineOf(option, note)
      line.style.fill = note ? GOLD : PALE
      const isSampled = option === "numbers" || option === "words"
      const age = menu.sinceChoice / STEPS_PER_SECOND
      sample.visible = isSampled && comfort.numbers && age < 1.2
      sample.y = heightOfOption(option) - 20 * Math.min(1, age * 3)
      sample.alpha = Math.min(1, (1.2 - age) * 4)
      thorns.view.visible = option === "danger"
      thorns.draw(seconds, comfort.hasThorns)
      hints.draw(
        [
          ["back", "Back"],
          isDeed(option)
            ? ["confirm", option === "runs" ? "Save" : "Look"]
            : ["choose", "Change"],
          ["mute", volume.isMuted ? "Sound on" : "Mute"],
        ],
        hands.device(),
      )
      draw(seconds, shown, swayOf(isComfort(option) ? option : null))
    },
  }
}
