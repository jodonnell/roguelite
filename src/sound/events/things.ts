import { evened } from "../levels"
import { TELLS, warnOf } from "../fights"
import { furnitureSounds } from "../furniture"
import { playHidden } from "../hidden"
import { chime, chimes, thump } from "../materials"
import { goldRecord } from "../moments"
import { rising } from "../scale"
import { soundOfTrap } from "../traps"
import { bell, later, noise, softer, tone, vary } from "../synth"
import type { Sounds } from "./sounds"

/** From here on, coins in a row get no higher, but run down and up again. */
const HIGHEST_COIN = 9
const RUNS_DOWN = 4
/** Of a long row, each is softer, until they are this loud. */
const LONG_ROW = 0.55

/** How high a coin is in its row. */
const stepOfCoin = (row: number) => {
  if (row <= HIGHEST_COIN) return row
  const on = (row - HIGHEST_COIN) % (RUNS_DOWN * 2)
  return HIGHEST_COIN - Math.min(on, RUNS_DOWN * 2 - on)
}

/** What is in a room, and what comes out of it. */
export const soundsOfThings: Sounds = {
  propHit(synth, { prop, isBroken }) {
    if (prop !== "jar") {
      thump(synth, vary(155), 0.4, 0.1)
      const lid = { length: 0.09, loud: 0.3, cutoff: 1500 }
      tone(synth, { type: "square", from: 300, to: 170, ...lid })
    }
    if (!isBroken) return
    // The shards of a jar, or the splinters of a chest.
    const pitch = prop === "jar" ? 1500 : 620
    for (let i = 0; i < 6; i += 1) {
      const after = i * 0.028
      const shape = { after, length: 0.1, loud: 0.17, bent: 0.09 }
      bell(synth, { pitch: vary(pitch, 0.35), ...shape })
    }
    noise(synth, { from: pitch * 1.3, q: 0.6, length: 0.15, loud: 0.3 })
  },
  coin(synth, { row }) {
    // Those that come at once are heard one after the other.
    const loud = Math.max(LONG_ROW, 1 - row * 0.03)
    const at = later(softer(synth, loud), (row % 3) * 0.03)
    // It is in tune, but coins are not all of one weight.
    const pitch = vary(rising(stepOfCoin(row)), 0.004)
    tone(at, { type: "triangle", from: pitch, length: 0.05, loud: 0.13 })
    const ring = { after: vary(0.045, 0.2), length: vary(0.2, 0.2), loud: 0.13 }
    tone(at, { type: "triangle", from: pitch * 1.5, ...ring })
    // The higher they get, the less they need to be noticed.
    const clink = 0.05 / (1 + row * 0.3)
    tone(at, { from: pitch * vary(3.6, 0.1), length: 0.05, loud: clink })
  },
  fine(synth) {
    // The stamp comes down, and your coins go: each lower than the last.
    const stamp = { type: "square", length: 0.06, loud: 0.26 } as const
    tone(synth, { from: 240, to: 130, cutoff: 1100, ...stamp })
    thump(later(synth, 0.09), 82, 0.36, 0.1)
    ;[4, 2, 0].forEach((step, i) => {
      const coin = { after: 0.2 + i * 0.085, length: 0.12, loud: 0.17 }
      tone(synth, { type: "triangle", from: rising(step), ...coin })
    })
  },
  goldBack(synth, { value }) {
    // The other way round: they come back up, and more of them for more gold.
    const coins = Math.min(8, 3 + Math.floor(value / 10))
    for (let i = 0; i < coins; i += 1) {
      chime(later(synth, 0.14 + i * 0.055), rising(i), 0.15, 0.32)
    }
  },
  record: goldRecord,
  cake(synth) {
    for (const after of [0, 0.09]) {
      const bite = { after, length: 0.05, loud: 0.22 }
      noise(synth, { from: 1100, q: 0.8, ...bite })
    }
    chimes(later(synth, 0.17), ["F5", "A5", "C6"], 0.07, 0.17)
  },
  rustle(synth, { length }) {
    // It crackles until it tears, and the shorter it is, the higher.
    const pitch = 1500 / Math.sqrt(length)
    for (let i = 0; i < 8; i += 1) {
      const from = vary(pitch + i * 110, 0.2)
      const shape = { after: i * 0.075, length: 0.045, loud: 0.09 + i * 0.012 }
      noise(synth, { from, q: 1.6, ...shape })
    }
  },
  tear(synth, { length }) {
    const from = 4200 / Math.sqrt(length)
    const rip = { attack: 0.03, length: 0.17, loud: 0.26, q: 0.9 }
    noise(synth, { from, to: from * 0.4, ...rip })
    // The halves flap down.
    for (const after of [0.2, 0.3, 0.42]) {
      noise(synth, { from: 700, after, length: 0.05, loud: 0.09 })
    }
  },
  furniture(synth, { piece, what, id }) {
    if (playHidden(synth, piece, what, id)) return
    if (what === "warns" && warnOf(synth, piece)) return
    const told = `${piece} ${what}`
    TELLS[told]?.(evened(synth, told))
    furnitureSounds[told]?.(synth)
  },
  knock(synth, { isHit }) {
    if (!isHit) {
      // It rattles where it is: twice, and hardly to be heard.
      for (const at of [0, 0.055]) {
        const pitch = vary(620, 0.08)
        const again = later(synth, at)
        tone(again, { from: pitch, to: pitch * 0.8, length: 0.05, loud: 0.07 })
      }
      return
    }
    // Knuckles on wood, with a little glass in it.
    tone(synth, { from: vary(300, 0.08), to: 150, length: 0.1, loud: 0.26 })
    tone(synth, { from: vary(1560, 0.05), length: 0.16, loud: 0.05 })
    noise(synth, { from: vary(2100, 0.15), q: 0.7, length: 0.03, loud: 0.16 })
  },
  trap: (synth, { trap, act }) => soundOfTrap(synth, trap, act),
}
