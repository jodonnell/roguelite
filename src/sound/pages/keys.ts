import { ACTIONS, type Bindings } from "@/src/session/bindings"
import type { Menu } from "@/src/session/menu"
import { glow, tinkle } from "../glass"
import { pitchOf } from "../scale"
import { bar, later, noise, type Synth, tone } from "../synth"

/** What is heard of the options, and above all of the keys that are set there. */
type OfMenu =
  /** Something was chosen, or moved. */
  | "chose"
  /** It waits for a key, until anything else is heard of it. */
  | "waits"
  | "set"
  /** This one can't be set, or can't be taken away. */
  | "refused"
  /** All is as it was at first. */
  | "reset"

type Seen = Pick<Menu, "isListening" | "note" | "sinceChange">

/** Listens to the options. It is asked after each step. */
export const createMenuListener = (menu: Seen, bindings: Bindings) => {
  const look = () => ({
    isListening: menu.isListening,
    note: menu.note,
    keys: ACTIONS.map((action) =>
      [bindings.of(action, "keys"), bindings.of(action, "pad")].join(";"),
    ).join(),
  })
  let before = look()
  return (): OfMenu | null => {
    const was = before
    const now = look()
    before = now
    const { note, isListening } = now
    if (note && note !== was.note) {
      if (note.type === "reset") return "reset"
      if (note.type === "last" || note.type === "reserved") return "refused"
    }
    if (was.isListening && !isListening) {
      return now.keys === was.keys ? "chose" : "set"
    }
    if (isListening && !was.isListening) return "waits"
    return menu.sinceChange === 0 ? "chose" : null
  }
}

/** It waits no longer than this, and is hushed when it is over. */
const WAITS_SECONDS = 10

/** A held tone of glass. */
const waitsForKey = (synth: Synth) => {
  const held = { attack: 0.25, hold: WAITS_SECONDS, length: 0.2 }
  for (const [from, loud] of [
    [pitchOf("A4"), 0.05],
    [pitchOf("A4") * 1.004, 0.05],
    [pitchOf("E5"), 0.025],
  ]) {
    tone(synth, { from, loud, ...held })
  }
}

/** Two notes up, and a click: a pane is put in its place. */
const keySet = (synth: Synth) => {
  ;["A4", "E5"].forEach((note, i) => {
    const up = { after: i * 0.075, length: 0.3, loud: 0.13 }
    tone(synth, { type: "triangle", from: pitchOf(note), ...up })
  })
  bar(synth, { pitch: 1760, after: 0.16, length: 0.05, loud: 0.13 })
  noise(synth, { from: 2700, after: 0.16, length: 0.02, loud: 0.17 })
}

/** A dull tap: it won't go in. */
const keyRefused = (synth: Synth) => {
  const dull = { type: "square", cutoff: 560, length: 0.09 } as const
  tone(synth, { from: 185, to: 150, loud: 0.26, ...dull })
  noise(synth, { filter: "lowpass", from: 600, length: 0.05, loud: 0.2 })
}

/** Four panes fall back into place, one after the other. */
const keysReset = (synth: Synth) => {
  ;["E5", "C5", "A4", "D4"].forEach((note, i) => {
    const at = later(synth, i * 0.07)
    bar(at, { pitch: pitchOf(note), length: 0.16, loud: 0.17 })
    noise(at, { from: 2300 - i * 300, length: 0.02, loud: 0.13 })
  })
  glow(later(synth, 0.21), pitchOf("D5"), 0.09, 0.4)
  tinkle(later(synth, 0.25), 1, 0.03)
}

/** Something small was chosen: a pane is tapped. */
export const chosePane = (synth: Synth) => {
  tone(synth, { type: "triangle", from: 440, length: 0.05, loud: 0.13 })
  noise(synth, { from: 2100, length: 0.03, loud: 0.07 })
}

export const playMenu = (synth: Synth, what: OfMenu) =>
  ({
    chose: chosePane,
    waits: waitsForKey,
    set: keySet,
    refused: keyRefused,
    reset: keysReset,
  })[what](synth)
