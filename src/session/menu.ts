import {
  type Action,
  ACTIONS,
  type Bindings,
  type Kind,
  SLOTS,
} from "./bindings"
import { type Buttons, NO_BUTTONS } from "./buttons"
import {
  choiceOf,
  type Comfort,
  COMFORT_CHOICES,
  COMFORT_ROWS,
  type ComfortRow,
} from "./comfort"
import {
  type DebugChoice,
  type DebugDesk,
  meetingWith,
  MONSTERS,
} from "./debug"
import type { FullScreen } from "./fullScreen"
import type { Meeting, Monster } from "./meeting"
import type { Screen } from "./game"
import type { Quit } from "./quit"
import type { Volume, VolumeRow } from "./volume"

/*
 * The options, and what the keys do. They lie over the title or the pause. The game
 * behind them hears nothing of what is pressed for them.
 */

/** Every row of the options, from the top. */
export const OPTION_ROWS = [
  "all",
  "music",
  "sounds",
  "shake",
  "flashes",
  "danger",
  "words",
  "numbers",
  "screen",
  "rumble",
  "bindings",
  "runs",
  "counts",
  "harm",
  "foes",
  "debug",
] as const
export type OptionRow = (typeof OPTION_ROWS)[number]

/** A row of the keys: something to do, or the way back to how all was at first. */
type BindingRow = Action | "reset"
export const BINDING_ROWS: readonly BindingRow[] = [...ACTIONS, "reset"]
/** The keys come first, and then the buttons of a gamepad. */
export const COLUMNS = SLOTS * 2
export const kindOfColumn = (column: number): Kind =>
  column < SLOTS ? "keys" : "pad"

/** Something to be told about what was just tried. */
export type Note =
  | Exclude<ReturnType<Bindings["set"]>, { type: "set" }>
  | { type: "reset" }
  /** The browser wants a key or a click before it fills the screen. */
  | { type: "screenRefused" }
  /** So many runs are in the file that was just saved. */
  | { type: "runsSaved"; count: number }

type Page = "options" | "bindings" | "debug" | "monsters"
export type TitleChoice =
  | "goOn"
  | "giveUp"
  | "begin"
  | "smallDoor"
  | "daily"
  | "chronicle"
  | "options"
  | "quit"
/** The choices of the title that the game itself has to follow. */
const TITLE_PAGES = [
  "goOn",
  "giveUp",
  "smallDoor",
  "daily",
  "chronicle",
] as const
/** Or the way back to all of them, for whoever was asked and does nothing of that. */
export type TitlePage = (typeof TITLE_PAGES)[number] | "stay"
const isTitlePage = (
  choice: TitleChoice,
): choice is (typeof TITLE_PAGES)[number] =>
  (TITLE_PAGES as readonly TitleChoice[]).includes(choice)
/** In a run it is asked first. A browser may refuse to close the game. */
type Quitting = "asked" | "refused"

export type Menu = Readonly<{
  /** Which of its pages is shown, if one is. */
  readonly page: Page | null
  readonly title: TitleChoice
  /** How far it has come with quitting, if that was wanted just now. */
  readonly quitting: Quitting | null
  readonly option: OptionRow
  readonly binding: Readonly<{ row: BindingRow; column: number }>
  /** It waits for the key that is to be set. */
  readonly isListening: boolean
  readonly note: Note | null
  /** How many steps ago something was moved or changed. */
  readonly sinceChange: number
  /** Takes what is meant for it, and gives back what is left for the game. */
  step: (buttons: Buttons, screen: Screen) => Buttons
  /** How many steps ago something else was chosen in the row it is at. */
  readonly sinceChoice: number
  /** For a mouse, which points at things. */
  pointAtTitle: (choice: TitleChoice) => void
  pointAtOption: (row: OptionRow) => void
  /** Chooses in a row, by the number of the pane. Below the first, it is silent. */
  choosePane: (row: OptionRow, pane: number) => void
  pointAtBinding: (row: BindingRow, column: number) => void
  pointAtDebug: (row: number, column: number) => void
  /** Chooses something there that doesn't lead anywhere. */
  chooseDebug: (row: number, column: number) => void
  pointAtMonster: (monster: Monster) => void
}>

/** On these pages back leads to the one before. */
const LEADING_BACK: readonly Screen["name"][] = [
  "heirs",
  "gate",
  "chronicle",
  "daily",
]

type MenuOptions = Readonly<{
  volume: Volume
  comfort: Comfort
  bindings: Bindings
  fullScreen: FullScreen
  quit: Quit
  setListener: (hear: ((code: string) => void) | null) => void
  /** Lets it be felt how strong the rumble is. */
  showRumble: () => void
  /** Turns to a page of the game that the title leads to. */
  open?: (page: TitlePage) => void
  /** Saves the last runs as a file, and then tells how many there are. */
  saveRuns?: (onSaved: (count: number) => void) => void
  debug?: DebugDesk
  /** Begins a debug run, or with null ends it. */
  tryOut?: (choice: DebugChoice | null) => void
}>

const WAYS = ["left", "right", "up", "down"] as const
/** A way that is held goes on by itself after a while, and then this often. */
const REPEAT_AFTER = 24
const REPEAT_EVERY = 6
/** After this long without a key, it stops waiting for one. */
const LISTENING_STEPS = 600
/** Who has just fallen in a debug run may still press keys, and begins no other by that. */
const RETURN_STEPS = 24
/** So long it waits for a second yes to quitting. */
const ASKING_STEPS = 300

/** Whatever these do in the game, they lead away from a key that is to be set. */
const LEAVING = ["Escape", "Pad9"]

const isVolume = (row: OptionRow): row is VolumeRow =>
  row === "all" || row === "music" || row === "sounds"
export const isComfort = (row: OptionRow): row is ComfortRow =>
  (COMFORT_ROWS as readonly string[]).includes(row)
/** Nothing is chosen in these: they do something. */
export const isDeed = (row: OptionRow): row is "bindings" | "runs" | "debug" =>
  row === "bindings" || row === "runs" || row === "debug"

const isMeeting = (screen: Screen) =>
  screen.name === "run" && !!screen.debug?.monster

const names = Object.keys(NO_BUTTONS) as (keyof Buttons)[]
const isOfGame = (name: keyof Buttons) =>
  name !== "mute" && name !== "louder" && name !== "quieter"
/** Goes on in a list, and round at its ends. */
const next = <Item>(all: readonly Item[], now: Item, by: number): Item =>
  all[(all.indexOf(now) + by + all.length) % all.length]

export const createMenu = ({
  volume,
  comfort,
  bindings,
  fullScreen,
  quit,
  setListener,
  showRumble,
  open,
  saveRuns,
  debug,
  tryOut,
}: MenuOptions): Menu => {
  let page: Page | null = null
  let title: TitleChoice = "begin"
  /** The first choice of the title when it was seen last. */
  let firstOnTitle: TitleChoice = "begin"
  let quitting: Quitting | null = null
  let option: OptionRow = "all"
  let binding: Menu["binding"] = { row: ACTIONS[0], column: 0 }
  let listening: number | null = null
  let note: Note | null = null
  let sinceChange = Infinity
  let sinceChoice = Infinity
  let lastScreen: Screen | null = null
  let sinceReturn = Infinity
  let before: Buttons = NO_BUTTONS
  const heldFor = { left: 0, right: 0, up: 0, down: 0 }
  /** Pressed for the menu, and not to be heard by the game until it is let go. */
  const kept = new Set<keyof Buttons>()

  const touch = () => {
    sinceChange = 0
  }
  const show = (to: Page | null) => {
    page = to
    note = null
    touch()
  }
  const pointAtOption = (row: OptionRow) => {
    if (option === row) return
    option = row
    note = null
    sinceChoice = Infinity
    touch()
  }
  const pointAtBinding: Menu["pointAtBinding"] = (row, column) => {
    if (listening !== null) return
    if (binding.row === row && binding.column === column) return
    binding = { row, column }
    note = null
    touch()
  }

  const toggleScreen = () => {
    note = null
    fullScreen.toggle(() => {
      note = { type: "screenRefused" }
    })
    touch()
  }
  const chooseIn = (row: ComfortRow, choice: number) => {
    if (!(choice in COMFORT_CHOICES[row])) return
    comfort.choose(row, choice)
    if (row === "rumble") showRumble()
    sinceChoice = 0
    touch()
  }
  const setVolume = (row: VolumeRow, level: number) => {
    volume.set(row, level)
    touch()
  }
  const choosePane: Menu["choosePane"] = (row, pane) => {
    if (row === "screen") {
      if (fullScreen.isOn !== (pane === 1)) toggleScreen()
    } else if (isVolume(row)) setVolume(row, pane + 1)
    else if (isComfort(row)) chooseIn(row, pane)
  }
  /** Goes to a side in a row. */
  const turn = (by: number) => {
    if (option === "screen") toggleScreen()
    else if (isVolume(option)) setVolume(option, volume.levels[option] + by)
    else if (isComfort(option)) chooseIn(option, choiceOf(comfort, option) + by)
  }
  const confirmOption = () => {
    if (option === "bindings" || option === "debug") show(option)
    else if (option === "runs") {
      saveRuns?.((count) => {
        note = { type: "runsSaved", count }
        touch()
      })
    } else if (option === "screen") toggleScreen()
    else if (isComfort(option)) {
      const count = COMFORT_CHOICES[option].length
      chooseIn(option, (choiceOf(comfort, option) + 1) % count)
    }
  }

  const stopListening = () => {
    listening = null
    setListener(null)
    touch()
  }
  const hear = (code: string) => {
    const { row, column } = binding
    const kind = kindOfColumn(column)
    const isButton = code.startsWith("Pad")
    // Whoever has only a gamepad has to get away from a place for a key.
    const isLost = isButton && kind === "keys"
    if (row === "reset" || LEAVING.includes(code) || isLost) {
      stopListening()
      return
    }
    if (!isButton && kind === "pad") return
    const outcome = bindings.set(row, kind, column % SLOTS, code)
    note = outcome.type === "set" ? null : outcome
    // Another one may do.
    if (outcome.type === "reserved") {
      listening = 0
      touch()
      return
    }
    stopListening()
    if (outcome.type === "last") return
    const at = bindings.of(row, kind).indexOf(code)
    binding = { row, column: at + (kind === "pad" ? SLOTS : 0) }
  }
  const confirmBinding = () => {
    note = null
    if (binding.row === "reset") {
      bindings.reset()
      note = { type: "reset" }
    } else {
      listening = 0
      setListener(hear)
    }
    touch()
  }
  const clearBinding = () => {
    const { row, column } = binding
    if (row === "reset") return
    const outcome = bindings.clear(row, kindOfColumn(column), column % SLOTS)
    note = outcome.type === "set" ? null : outcome
    touch()
  }

  const pointAtDebug: Menu["pointAtDebug"] = (row, column) => {
    if (debug?.at.row === row && debug.at.column === column) return
    debug?.pointAt(row, column)
    touch()
  }

  const pointAtMonster: Menu["pointAtMonster"] = (monster) => {
    debug?.meeting.pointAt(monster)
    touch()
  }
  const meet = (meeting: Meeting) => {
    show(null)
    if (debug) tryOut?.(meetingWith(meeting, debug.choice))
  }

  const leave = () =>
    quit(() => {
      quitting = "refused"
      touch()
    })

  type Pressed = (...any: readonly (keyof Buttons)[]) => boolean

  const stepPage = (isPressed: Pressed, isGoing: Pressed) => {
    const right = Number(isGoing("right")) - Number(isGoing("left"))
    const down = Number(isGoing("down")) - Number(isGoing("up"))
    const isConfirmed = isPressed("confirm", "jump", "attack")
    if (isPressed("mute")) touch()
    if (page === "options") {
      if (isPressed("back", "pause")) show(null)
      else if (isConfirmed) confirmOption()
      else if (down) pointAtOption(next(OPTION_ROWS, option, down))
      else if (right) turn(right)
      return
    }
    if (page === "debug") {
      if (sinceReturn < RETURN_STEPS) return
      if (isPressed("back", "pause")) show("options")
      else if (isConfirmed && debug?.next.place === MONSTERS) show("monsters")
      else if (isConfirmed && debug) {
        debug.take()
        show(null)
        tryOut?.(debug.choice)
      } else if (down || right) {
        debug?.move(right, down)
        touch()
      }
      return
    }
    if (page === "monsters") {
      if (isPressed("back", "pause")) show("debug")
      else if (isConfirmed && debug) meet(debug.meeting.take())
      else if (down || right) {
        debug?.meeting.move(right, down)
        touch()
      }
      return
    }
    if (isPressed("back", "pause")) show("options")
    else if (isConfirmed) confirmBinding()
    else if (isPressed("clear")) clearBinding()
    else if (down || right) {
      const column = (binding.column + right + COLUMNS) % COLUMNS
      pointAtBinding(next(BINDING_ROWS, binding.row, down), column)
    }
  }

  /** What is meant for the page of the game that is below, and leads to this. */
  const stepBelow = (isPressed: Pressed, screen: Screen): Buttons | null => {
    const isTitle = screen.name === "title"
    if (screen.name === "title") {
      const [first] = screen.choices
      // There is a run to go on with, or none any more, or something is asked.
      if (first !== firstOnTitle || !screen.choices.includes(title)) {
        title = first
        firstOnTitle = first
      }
      if (screen.isAsking && isPressed("back", "pause")) {
        open?.("stay")
        return NO_BUTTONS
      }
    }
    const isPaused = screen.name === "run" && screen.isPaused
    if (debug && isMeeting(screen) && !isPaused) {
      if (isPressed("pause")) tryOut?.(null)
      else if (isPressed("map")) meet(debug.meeting.turn(1))
      else if (isPressed("conjure")) meet(debug.meeting.turn(-1))
      else return { ...before, map: false, conjure: false }
      return NO_BUTTONS
    }
    const wasAsked = quitting === "asked" && sinceChange <= ASKING_STEPS
    if (isPressed(...names) || (quitting === "asked" && !wasAsked)) {
      quitting = null
    }
    const down = Number(isPressed("down")) - Number(isPressed("up"))
    const right = Number(isPressed("right")) - Number(isPressed("left"))
    // They stand side by side, but up and down lead on too.
    if (screen.name === "title" && (right || down)) {
      title = next(screen.choices, title, right || down)
      touch()
    }
    const isConfirmed = isPressed("confirm", "jump", "attack")
    if (isPaused && screen.debug && isPressed("clear")) {
      tryOut?.(null)
      return NO_BUTTONS
    }
    if (isPaused && isPressed("clear")) {
      if (wasAsked) leave()
      else quitting = "asked"
      touch()
      return NO_BUTTONS
    }
    if (isTitle && title === "quit" && isConfirmed) {
      leave()
      return NO_BUTTONS
    }
    const isOpening = isTitle ? title === "options" : isPaused
    if (isConfirmed && isOpening) {
      show("options")
      return NO_BUTTONS
    }
    if (isTitle && isConfirmed && isTitlePage(title)) {
      open?.(title)
      return NO_BUTTONS
    }
    // Back is a yes to going on with the run.
    const isLeaving = isPaused || LEADING_BACK.includes(screen.name)
    if (isLeaving && isPressed("back")) return { ...before, pause: true }
    return null
  }

  return {
    get page() {
      return page
    },
    get title() {
      return title
    },
    get quitting() {
      return quitting
    },
    get option() {
      return option
    },
    get binding() {
      return binding
    },
    get isListening() {
      return listening !== null
    },
    get note() {
      return note
    },
    get sinceChange() {
      return sinceChange
    },
    get sinceChoice() {
      return sinceChoice
    },
    step(buttons, screen) {
      const was = before
      sinceChoice += 1
      before = buttons
      sinceChange += 1
      sinceReturn += 1
      if (screen !== lastScreen && screen.name === "title" && screen.tried) {
        show(lastScreen && isMeeting(lastScreen) ? "monsters" : "debug")
        sinceReturn = 0
      }
      lastScreen = screen
      for (const way of WAYS) {
        heldFor[way] = buttons[way] ? heldFor[way] + 1 : 0
      }
      const isPressed: Pressed = (...any) =>
        any.some((name) => buttons[name] && !was[name])
      const isGoing: Pressed = (...any) =>
        isPressed(...any) ||
        WAYS.some((way) => {
          const late = heldFor[way] - REPEAT_AFTER
          return any.includes(way) && late >= 0 && late % REPEAT_EVERY === 0
        })

      let left: Buttons | null = null
      const isOpen = page !== null
      if (listening !== null) {
        listening += 1
        if (listening > LISTENING_STEPS) stopListening()
      } else if (isOpen) stepPage(isPressed, isGoing)
      else left = stepBelow(isPressed, screen)

      if (isOpen || page) {
        for (const name of names) if (buttons[name]) kept.add(name)
        return NO_BUTTONS
      }
      for (const name of kept) if (!buttons[name]) kept.delete(name)
      const forGame = { ...(left ?? buttons) }
      for (const name of kept) forGame[name] = false
      if (screen.name === "title") {
        // They choose there, and nothing begins while the options are chosen.
        const chosen: readonly (keyof Buttons)[] =
          title === "begin" ? WAYS : names.filter(isOfGame)
        for (const name of chosen) forGame[name] = false
      }
      return { ...forGame, back: false, clear: false }
    },
    pointAtTitle(choice) {
      if (title !== choice) touch()
      title = choice
    },
    pointAtOption,
    choosePane,
    pointAtBinding,
    pointAtDebug,
    pointAtMonster,
    chooseDebug(row, column) {
      debug?.pointAt(row, column)
      debug?.take()
      touch()
    },
  }
}
