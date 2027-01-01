import type { Buttons } from "./buttons"
import type { SaveStorage } from "./save"

/** How loud it is, from 0 to MOST_VOLUME. Music and sounds are parts of all. */
type Levels = { all: number; music: number; sounds: number }
export type VolumeRow = keyof Levels

export type Volume = Readonly<{
  readonly levels: Readonly<Levels>
  readonly isMuted: boolean
  /** Which of them is changed on the bookmark, where the game is paused. */
  readonly chosen: VolumeRow
  /** How many steps ago something was changed. */
  readonly sinceChange: number
  /** Changes it by what is pressed. On the bookmark, the arrows work too. */
  step: (buttons: Buttons, isPaused: boolean) => void
  /** For a mouse, which has no need to go there step by step. */
  set: (row: VolumeRow, level: number) => void
  toggleMute: () => void
}>

export const MOST_VOLUME = 10
/** Those on the bookmark. The options have all of them. */
export const VOLUME_ROWS: readonly VolumeRow[] = ["all", "music"]

const KEY = "volume"
const FIRST = { all: 8, music: 8, sounds: 10, isMuted: false }

const isLevel = (value: unknown): value is number =>
  Number.isInteger(value) && Number(value) >= 0 && Number(value) <= MOST_VOLUME

const load = (storage: SaveStorage): typeof FIRST => {
  try {
    const saved = JSON.parse(storage.getItem(KEY) ?? "{}")
    return {
      all: isLevel(saved.all) ? saved.all : FIRST.all,
      music: isLevel(saved.music) ? saved.music : FIRST.music,
      sounds: isLevel(saved.sounds) ? saved.sounds : FIRST.sounds,
      isMuted: saved.isMuted === true,
    }
  } catch {
    return FIRST
  }
}

/** The volume is kept apart from the save, as it isn't handed down to ringers. */
export const createVolume = (storage: SaveStorage): Volume => {
  const { isMuted: wasMuted, ...levels } = load(storage)
  let isMuted = wasMuted
  let chosen: VolumeRow = "all"
  let sinceChange = Infinity
  let held: Buttons | null = null

  const save = () => {
    sinceChange = 0
    try {
      storage.setItem(KEY, JSON.stringify({ ...levels, isMuted }))
    } catch {
      // It may be full or forbidden. The game goes on without it.
    }
  }
  const set = (row: VolumeRow, level: number) => {
    levels[row] = Math.max(0, Math.min(MOST_VOLUME, level))
    // Whoever turns a knob wants to hear it.
    isMuted = false
    save()
  }
  const change = (row: VolumeRow, by: number) => set(row, levels[row] + by)
  const toggleMute = () => {
    isMuted = !isMuted
    save()
  }

  return {
    levels,
    get isMuted() {
      return isMuted
    },
    get chosen() {
      return chosen
    },
    get sinceChange() {
      return sinceChange
    },
    step(buttons, isPaused) {
      const before = held
      held = buttons
      sinceChange += 1
      const isPressed = (key: keyof Buttons) => buttons[key] && !before?.[key]
      if (isPressed("mute")) toggleMute()
      if (isPressed("louder")) change("all", 1)
      if (isPressed("quieter")) change("all", -1)
      if (!isPaused) return
      if (isPressed("up")) chosen = "all"
      if (isPressed("down")) chosen = "music"
      if (isPressed("right")) change(chosen, 1)
      if (isPressed("left")) change(chosen, -1)
    },
    set(row, level) {
      if (VOLUME_ROWS.includes(row)) chosen = row
      set(row, level)
    },
    toggleMute,
  }
}
