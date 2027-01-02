import { boilOver, standsFast } from "../foes/alarm"
import { strikeOut, voiceOf, windUp } from "../foes"
import { verdictFalls } from "../foes/gavelkind"
import { goose } from "../foes/eiderdowager"
import { oiled, slips } from "../foes/slipsmith"
import { fallsOpen } from "../foes/tallboyar"
import { trill } from "../foes/dingle"
import { championSounds } from "../champions"
import { SHOTS } from "../shots"
import { breakDown } from "../breaks"
import { playCrit } from "../finds"
import { comeToGrief, crackOpen } from "../foes/tollcrab"
import { hits } from "../heroes/moves"
import { tinkle } from "../glass"
import { playFeat } from "../feats"
import { playHail } from "../hail"
import { beats, boing, chime, flap, gulp, thump } from "../materials"
import { bossLands } from "../moments"
import { pitchOf, rising } from "../scale"
import { voiceOfWeapon } from "../weapons"
import {
  bar,
  bell,
  later,
  noise,
  softer,
  type Synth,
  tone,
  vary,
} from "../synth"
import { LOUD_VARIES, type Sounds } from "./sounds"

/** The damage of a middling blow. */
const MIDDLING_BLOW = 10

/** A blow that did little: dull, short, and with nothing that rings. */
const clank = (synth: Synth) => {
  thump(synth, 150, 0.2, 0.07, 0.3)
  bar(synth, { pitch: vary(175, 0.04), length: 0.11, loud: 0.3 })
}

/** What foes do and suffer. What each of them sounds like is in `foes/`. */
export const soundsOfFoes: Sounds = {
  foeIdle: (synth, { foe, ...state }) => voiceOf(foe).idle?.(synth, state),
  foeWindup: (synth, { pace, ...told }) => windUp({ ...synth, pace }, told),
  foeStrike: (synth, told) => strikeOut(synth, told),
  foeRest: (synth, { foe, ...state }) => voiceOf(foe).rest?.(synth, state),
  foeHit(
    synth,
    { foe, damage, isCrit, isDull, isBorne, weapon, streak, hero },
  ) {
    if (isDull) {
      clank(synth)
      return
    }
    const hard = Math.min(1.5, Math.sqrt(damage / MIDDLING_BLOW))
    const length = vary(0.12 + 0.05 * hard, 0.12)
    // The low body of it is felt, while the bright parts would tire.
    thump(synth, vary(105 / hard, 0.12), vary(0.37, 0.1) * hard, length, 0.12)
    voiceOf(foe).hit(softer(synth, vary(0.28, LOUD_VARIES)))
    if (isCrit) playCrit(synth)
    if (isBorne) standsFast(synth)
    const found = voiceOfWeapon(weapon)
    found?.hit(softer(synth, vary(0.4, LOUD_VARIES)), { streak })
    if (hero) hits[hero]?.(softer(synth, vary(0.4, LOUD_VARIES)))
    // Many small pecks are not to break as much glass as one great blow.
    if (Math.random() < hard) {
      tinkle(synth, 1 + Math.round(Math.random()), 0.04)
    }
  },
  // Under the hit itself: what is felt more than it is heard, or the ring of a gong.
  heavyBlow(synth, { what }) {
    if (what === "gong") {
      bell(synth, {
        pitch: pitchOf("D3"),
        length: 1.6,
        loud: 0.34,
        bent: 0.006,
      })
      thump(synth, 46, 0.5, 0.3, 0.2)
      return
    }
    thump(synth, 44, what === "last" ? 0.8 : 0.6, 0.34, 0.25)
    const glass = what === "last" ? 5 : 2
    tinkle(later(synth, 0.05), glass, 0.045)
  },
  stubborn: (synth) => boilOver(synth),
  foeFell(synth, { kind }) {
    thump(synth, 58, 0.6, 0.3)
    // It comes apart into scraps, and into small panes.
    const burst = { attack: 0.01, length: 0.38, loud: 0.24, q: 0.6 }
    noise(synth, { from: 1700, to: 500, ...burst })
    const pop = { after: 0.03, length: 0.2, loud: 0.24 }
    tone(synth, { type: "triangle", from: 520, to: 1250, ...pop })
    tinkle(later(synth, 0.05), 3, 0.05)
    const { fell } = voiceOf(kind)
    breakDown(synth, kind, !!fell)
    fell?.(synth)
  },
  antic: (synth, { foe, what }) => voiceOf(foe).antics?.[what]?.(synth),
  clang: (synth, { foe }) => voiceOf(foe).clang?.(synth),
  /** "Now!": two clear notes up, which nothing else in a fight has. */
  opens(synth) {
    for (const [i, note] of (["G5", "D6"] as const).entries()) {
      const pitch = pitchOf(note)
      const shape = { after: i * 0.11, length: i ? 0.6 : 0.16 }
      bell(synth, { pitch, loud: 0.34, ...shape })
      tone(synth, { type: "triangle", from: pitch, loud: 0.26, ...shape })
    }
  },
  burst: (synth, { shot }) => SHOTS[shot](synth),
  wax(synth) {
    const from = vary(250, 0.08)
    tone(synth, { from, to: from * 1.5, length: 0.05, loud: 0.13 })
    const fizz = { attack: 0.012, length: 0.17, loud: 0.1, q: 0.8 }
    noise(synth, { from: vary(2300, 0.1), to: 1300, ...fizz })
  },
  crack: (synth, { cracks }) => crackOpen(synth, cracks),
  grief: (synth, { what }) => comeToGrief(synth, what),
  thud(synth) {
    thump(synth, 38, 0.8, 0.5)
    const rumble = { filter: "lowpass", length: 0.5, loud: 0.5 } as const
    noise(synth, { from: 420, to: 90, ...rumble })
  },
  bossLanded: (synth) => bossLands(synth),
  ring(synth, { hasWarded }) {
    if (!hasWarded) {
      // It gives up after a moment, as nobody is there.
      trill(synth, ["A5", "E5"], { times: 5, loud: 0.12 })
      return
    }
    trill(synth, ["E6", "A5"], { times: 14, loud: 0.17 })
    // The wards close around the others.
    for (const note of ["A4", "E5"]) {
      const from = pitchOf(note)
      const close = { after: 0.25, attack: 0.25, length: 0.4, loud: 0.09 }
      tone(synth, { from, to: from * 1.01, ...close })
    }
  },
  wardBroke(synth) {
    const pop = { length: 0.1, loud: 0.34 }
    tone(synth, { from: 620, to: 190, ...pop })
    tinkle(later(synth, 0.04), 4, 0.055)
    trill(synth, ["E6", "A5"], { times: 3, loud: 0.15 })
    trill(synth, ["C6", "E5"], { times: 4, loud: 0.11, after: 0.11 })
  },
  quarrel(synth) {
    // One grumbles, and the other squeaks, both at once.
    for (let i = 0; i < 5; i += 1) {
      const shape = { after: i * 0.13, length: 0.1, loud: 0.13, cutoff: 1300 }
      const isHis = i % 2 === 0
      const from = vary(isHis ? 140 : 620, 0.12)
      tone(synth, { type: "sawtooth", from, to: from * 0.8, ...shape })
    }
  },
  wary(synth) {
    const shape = { type: "triangle", length: 0.14, loud: 0.12 } as const
    tone(synth, { ...shape, from: 500, to: 820 })
  },
  /** A snort, and a stamp that is meant. */
  fedUp(synth) {
    noise(synth, { from: 900, to: 260, length: 0.22, loud: 0.2 })
    const shape = { type: "square", cutoff: 700, loud: 0.14 } as const
    tone(synth, { ...shape, from: 190, to: 130, length: 0.13 })
    tone(synth, { ...shape, from: 150, to: 90, length: 0.24, after: 0.13 })
  },
  guardBroke(synth) {
    // What was tight gives way, and drops.
    noise(synth, { from: 2600, to: 500, length: 0.2, loud: 0.2 })
    const shape = { type: "triangle", loud: 0.18 } as const
    tone(synth, { ...shape, from: 620, to: 210, length: 0.22 })
    tone(synth, { ...shape, from: 310, to: 120, length: 0.26, after: 0.1 })
  },
  winded(synth) {
    // Three breaths, each with less in it, and the last is a sigh.
    for (const [i, from] of [1500, 1300, 1000].entries()) {
      const after = i * 0.11
      noise(synth, { from, to: from / 2.5, length: 0.1, loud: 0.13, after })
    }
    const shape = { type: "sine", loud: 0.14 } as const
    tone(synth, { ...shape, from: 420, to: 150, length: 0.4, after: 0.3 })
  },
  shakenOff(synth) {
    noise(synth, { from: 1500, to: 400, length: 0.14, loud: 0.14 })
  },
  flat(synth) {
    // A note that sinks, and a last bit of wind.
    const shape = { type: "sawtooth", cutoff: 1200 } as const
    tone(synth, { ...shape, from: 330, to: 120, length: 0.4, loud: 0.17 })
    noise(synth, { from: 1400, to: 300, length: 0.3, loud: 0.16 })
  },
  pump(synth) {
    // A chord that is not quite one.
    for (const from of [147, 220, 311]) {
      const shape = { attack: 0.04, hold: 0.12, length: 0.3, loud: 0.13 }
      tone(synth, { type: "square", from, cutoff: 1100, ...shape })
    }
    noise(synth, { from: 900, to: 300, length: 0.25, loud: 0.2 })
  },
  verdict: (synth) => verdictFalls(synth),
  bonk(synth) {
    // A sack of potatoes, dropped behind a wall.
    thump(synth, 58, 0.6, 0.26, 0.2)
    noise(synth, { filter: "lowpass", from: 420, length: 0.16, loud: 0.42 })
  },
  tall: (synth, { what }) => fallsOpen[what](synth),
  oiled: (synth) => oiled(synth),
  slip: (synth) => slips(synth),
  peep(synth, { value }) {
    // Each eye is a step higher, and so it is heard how many there are.
    chime(synth, rising(value * 2), 0.16, 0.2)
  },
  honk(synth) {
    goose(synth, vary(262, 0.03), 0.34)
    goose(synth, vary(220, 0.03), 0.3, 0.17)
  },
  floored(synth, { how }) {
    // What it was is heard first, and then all of her at once.
    if (how === "snapped" || how === "unstrung") {
      boing(synth, { from: 988, to: 262, length: 0.24, loud: 0.42, rate: 26 })
    } else if (how === "stuffed") {
      gulp(synth, { from: 160, to: 440, length: 0.15, loud: 0.5 })
    } else flap(synth, { pitch: 1100, loud: 0.5, length: 0.16 })
    // A very large, soft "flump".
    const at = later(synth, 0.16)
    thump(at, 46, 0.72, 0.4, 0.05)
    const air = { attack: 0.04, length: 0.42, loud: 0.5 } as const
    noise(at, { filter: "lowpass", from: 900, to: 180, ...air })
  },
  seam(synth) {
    // A long rip, stitch by stitch, and then a "poof".
    beats(9, 0.34).forEach((after, i) => {
      const from = 700 + i * 130
      noise(synth, { from, after, length: 0.05, loud: 0.5, q: 1.8 })
    })
    const poof = { after: 0.36, attack: 0.03, length: 0.4, loud: 0.5 } as const
    noise(synth, { filter: "lowpass", from: 1100, to: 260, ...poof })
    tone(synth, { from: 130, to: 52, ...poof })
  },
  hails: playHail,
  feat: (synth, { kind, what }) => playFeat(synth, kind, what),
  ...championSounds,
}
