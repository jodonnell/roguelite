import { anticSounds } from "./antics"
import type { Cue } from "./cues"
import { voiceOf } from "./foes"
import { gearSounds, letterLands, pennyLands } from "./gear"
import { trill } from "./foes/dingle"
import { playCandle, playCandleLit, playDeed } from "./candles"
import {
  CHAMPION_SHOTS,
  playArrived,
  playBounce,
  playChime,
  playCrash,
  playCrownFell,
  playGatesOpened,
  playGatesShut,
  playSentBack,
  playSpikesFold,
  playSplash,
  playWaveComes,
} from "./champions"
import { FIGHTS, warnOf } from "./fights"
import { playEaten, playFind } from "./finds"
import { comeToGrief, crackOpen } from "./foes/tollcrab"
import { cryOf } from "./heroes"
import { glow, tinkle } from "./glass"
import { playKnack } from "./knacks"
import {
  bossFalls,
  bossLands,
  burstOfLight,
  lightRuns,
  nightfall,
  windowBursts,
} from "./moments"
import { flyLight, landLight } from "./pages/light"
import { purchase } from "./pages/purchase"
import { QUIRK_SOUNDS } from "./quirks"
import { pitchOf, rising } from "./scale"
import { soundOfTrap } from "./traps"
import { soundOfSpell } from "./spells"
import { soundOfUpgrade } from "./upgrades"
import { voiceOfWeapon } from "./weapons"
import { MOMENTS } from "./weapons/moments"
import { bell, later, noise, softer, type Synth, tone, vary } from "./synth"

type Of<Type extends Cue["type"]> = Extract<Cue, { type: Type }>

/** From here on, coins in a row get no higher. */
const HIGHEST_COIN = 9
/** The damage of a middling blow. */
const MIDDLING_BLOW = 10

/** Small, round tones, as of a music box. */
const chime = (synth: Synth, pitch: number, loud: number, length = 0.5) => {
  tone(synth, { from: pitch, length, loud })
  tone(synth, { from: pitch * 3, length: length * 0.3, loud: loud * 0.22 })
}
const chimes = (
  synth: Synth,
  notes: readonly string[],
  apart: number,
  loud: number,
  length?: number,
) =>
  notes.forEach((note, i) =>
    chime(later(synth, i * apart), pitchOf(note), loud, length),
  )

/** The body of a blow: a thump that drops, and a crack on top of it. */
const thump = (
  synth: Synth,
  pitch: number,
  loud: number,
  length = 0.16,
  cracks = 0.6,
) => {
  tone(synth, { from: pitch * 2.4, to: pitch, length, loud, attack: 0.002 })
  const crack = { attack: 0.001, length: 0.035, loud: loud * cracks }
  noise(synth, { from: vary(2400, 0.15), q: 0.5, ...crack })
}

/** A large sheet goes over, and lands. */
const turnPage = (synth: Synth) => {
  const over = { attack: 0.09, length: vary(0.18, 0.15), q: 0.8 }
  noise(synth, { from: vary(900, 0.12), to: 2900, loud: 0.2, ...over })
  const pat = { after: 0.27, length: 0.06 }
  noise(synth, { filter: "lowpass", from: 700, loud: 0.16, ...pat })
  tone(synth, { from: 150, to: 95, loud: 0.12, ...pat })
}

const SHOTS: Readonly<Record<string, (synth: Synth) => void>> = {
  ...CHAMPION_SHOTS,
  candle(synth) {
    noise(synth, { from: 1900, to: 500, length: 0.2, loud: 0.26, q: 1 })
    tone(synth, { from: 240, to: 90, length: 0.12, loud: 0.24 })
  },
  blot(synth) {
    noise(synth, { from: 900, to: 260, length: 0.16, loud: 0.34, q: 1.6 })
    tone(synth, { from: 330, to: 110, length: 0.12, loud: 0.24 })
  },
  charm(synth) {
    tinkle(synth, 3, 0.05)
  },
  chip(synth) {
    const pitch = vary(1175, 0.04)
    bell(synth, { pitch, length: 0.25, loud: 0.17, bent: 0.03 })
  },
  button(synth) {
    const pitch = vary(1760, 0.05)
    bell(synth, { pitch, length: 0.12, loud: 0.12, bent: 0.05 })
  },
  down(synth) {
    noise(synth, { from: 2600, to: 1500, length: 0.09, loud: 0.05 })
  },
  horseshoe(synth) {
    const pitch = vary(1320, 0.03)
    bell(synth, { pitch, length: 0.5, loud: 0.2, bent: 0.02 })
  },
  letter: (synth) => letterLands(synth),
  surf(synth) {
    noise(synth, { from: 900, to: 300, length: 0.16, loud: 0.2, q: 0.6 })
  },
  penny: (synth) => pennyLands(synth),
  pillow(synth) {
    noise(synth, { from: 620, to: 180, length: 0.16, loud: 0.26 })
  },
  quill(synth) {
    noise(synth, { from: 3400, to: 1800, length: 0.05, loud: 0.12 })
  },
  firefly(synth) {
    const from = vary(1568, 0.04)
    tone(synth, { from, to: from * 1.5, length: 0.16, loud: 0.13 })
    noise(synth, { from: 6000, length: 0.07, loud: 0.1 })
  },
  flame(synth) {
    noise(synth, { from: 1500, to: 600, length: 0.16, loud: 0.11 })
  },
  puddle(synth) {
    // It has burned down.
    noise(synth, { from: 1300, to: 500, length: 0.18, loud: 0.05 })
  },
  soup(synth) {
    noise(synth, { from: 1500, to: 300, length: 0.2, loud: 0.3, q: 1.2 })
    thump(synth, 90, 0.4)
  },
  china(synth) {
    const pitch = vary(2350, 0.15)
    bell(synth, { pitch, length: 0.1, loud: 0.08, bent: 0.06 })
  },
  spark(synth) {
    const from = vary(4200, 0.15)
    noise(synth, { from, to: 2600, q: 1.3, length: 0.05, loud: 0.13 })
  },
  wave(synth) {
    noise(synth, { from: 700, to: 200, length: 0.3, loud: 0.26 })
  },
}

/**
 * What is heard thousands of times in a run is turned down to this part of what it
 * says, so that it stays behind the music, and is never as loud as the last time.
 */
const OFTEN: Partial<Record<Cue["type"], number>> = {
  jump: 0.75,
  airJump: 0.36,
  dash: 0.33,
  swing: 0.23,
  plunge: 0.45,
  land: 1,
  coin: 0.34,
  foeFell: 0.6,
  colorGrew: 0.6,
  propHit: 0.55,
  find: 0.7,
  nip: 0.4,
  scrap: 0.5,
}
const LOUD_VARIES = 0.18

/** How each thing sounds. What is missing here, such as a new event, is silent. */
const SOUNDS: {
  [Type in Cue["type"]]?: (synth: Synth, cue: Of<Type>) => void
} = {
  ...QUIRK_SOUNDS,
  // The hero.
  jump(synth) {
    const from = vary(230, 0.09)
    const to = from * vary(1.8, 0.1)
    tone(synth, { from, to, length: vary(0.13, 0.12), loud: 0.2 })
    const cloth = { from: vary(700, 0.2), to: vary(1400, 0.2) }
    noise(synth, { ...cloth, length: 0.09, loud: vary(0.11, 0.4) })
  },
  airJump(synth) {
    const from = vary(390, 0.07)
    const to = from * vary(1.9, 0.08)
    tone(synth, { from, to, length: vary(0.17, 0.1), loud: 0.26 })
    const puff = { attack: 0.02, length: 0.18, loud: vary(0.17, 0.3) }
    noise(synth, { from: vary(1100, 0.15), to: vary(2600, 0.15), ...puff })
  },
  land(synth) {
    const from = vary(135, 0.12)
    tone(synth, { from, to: vary(62, 0.08), length: 0.09, loud: 0.28 })
    // Two feet, which never come down quite together.
    for (const after of [0, vary(0.028, 0.6)]) {
      const foot = { after, length: 0.05, loud: vary(0.13, 0.35) }
      noise(synth, { filter: "lowpass", from: vary(750, 0.2), ...foot })
    }
  },
  antic(synth, { foe, what }) {
    const own = anticSounds[foe]?.[what]
    if (own) {
      own(synth)
      return
    }
    // A plain hop, until each has a voice of its own.
    tone(synth, { from: vary(300, 0.1), to: 460, length: 0.12, loud: 0.18 })
    noise(synth, { from: vary(1100, 0.2), q: 0.8, length: 0.07, loud: 0.14 })
  },
  ...FIGHTS,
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
  furniture(synth, { piece, what }) {
    if (what === "warns" && warnOf(synth, piece)) return
    if (piece === "bedsheet") {
      // Wet linen flaps.
      noise(synth, { from: vary(1100, 0.15), to: 380, length: 0.12, loud: 0.2 })
      return
    }
    // A plain knock, until each has a voice of its own.
    tone(synth, { from: vary(420, 0.1), to: 180, length: 0.14, loud: 0.2 })
    noise(synth, { from: vary(1500, 0.2), q: 0.8, length: 0.06, loud: 0.12 })
  },
  secret(synth) {
    // Three notes that rise, until secrets have voices of their own.
    for (const [i, from] of [660, 880, 1320].entries()) {
      tone(synth, { from, after: i * 0.09, length: 0.4, loud: 0.13 })
    }
  },
  sweep(synth, { what }) {
    // Plain bristles, and a whistle for who flies away, until it has a voice.
    const brush = { length: 0.12, loud: 0.16, q: 0.9 }
    noise(synth, { from: vary(2600, 0.2), to: 1400, ...brush })
    if (what !== "flings") return
    tone(synth, { from: 500, to: 1900, length: 0.8, loud: 0.12 })
  },
  trap: (synth, { trap, act }) => soundOfTrap(synth, trap, act),
  dash(synth) {
    const shape = { attack: 0.03, length: vary(0.2, 0.12), loud: 0.34, q: 1.4 }
    noise(synth, { from: vary(750, 0.12), to: vary(2500, 0.12), ...shape })
  },
  swing(synth, { heft, windupSeconds, cuts, weapon }) {
    const found = voiceOfWeapon(weapon)
    if (found) {
      found.swing(synth, { windupSeconds })
      return
    }
    // The rush of air is loudest just when it can hit.
    const from = 2200 - heft * 1600
    // It goes to and fro: one falls, and another rises a little.
    const isBack = Math.random() < 0.5
    const [first, last] = isBack ? [0.6, 0.85] : [1, 0.45]
    const attack = 0.03 + heft * 0.05
    for (let i = 0; i < cuts; i += 1) {
      const after = Math.max(0, windupSeconds - attack) + i * 0.055
      const length = 0.11 + heft * 0.17
      const loud = 0.26 + heft * 0.34
      const rush = { after, attack, length, loud, q: 1.5 }
      const pitch = vary(from, 0.1)
      noise(synth, { from: pitch * first, to: pitch * last, ...rush })
    }
    // Something heavy hums as it goes round.
    const hum = { after: windupSeconds / 2, attack: 0.1, length: 0.16 }
    tone(synth, {
      from: vary(75, 0.08),
      to: 120,
      loud: heft ** 2 * 0.7 + 0.001,
      ...hum,
    })
  },
  plunge(synth) {
    const shape = { attack: 0.07, length: 0.24, loud: 0.24 }
    tone(synth, { type: "triangle", from: 880, to: 210, ...shape })
    noise(synth, { from: 2600, to: 600, ...shape })
  },
  spell(synth, { spell, deed }) {
    soundOfSpell(synth, spell, deed)
  },
  slam(synth) {
    thump(synth, 48, 0.62, 0.28)
    noise(synth, { filter: "lowpass", from: 900, length: 0.25, loud: 0.38 })
  },
  bounce(synth) {
    const from = vary(260)
    const spring = { rate: 24, depth: 26 }
    const shape = { length: 0.26, loud: 0.3 }
    tone(synth, { type: "triangle", from, to: 740, wobble: spring, ...shape })
  },
  cast(synth) {
    ;[1175, 1568, 2093].forEach((from, i) => {
      const shape = { after: i * 0.035, length: 0.24, loud: 0.11 }
      tone(synth, { from, to: from * 1.15, ...shape })
    })
  },
  stray(synth) {
    // A lid clicks, and one small light is off.
    noise(synth, { from: 2600, length: 0.02, loud: 0.12 })
    tone(synth, { from: 1568, to: 2093, after: 0.03, length: 0.16, loud: 0.07 })
  },
  heroHurt(synth, { hero }) {
    thump(synth, 70, 0.62, 0.22)
    cryOf(hero)(synth)
  },
  heroFell: (synth) => nightfall(synth),
  hatch(synth) {
    // A shell cracks twice, and something in it is wide awake.
    for (const after of [0, 0.13]) {
      noise(synth, { from: 3400, q: 0.7, after, length: 0.05, loud: 0.4 })
      tinkle(later(synth, after), 3, 0.06)
    }
    chimes(later(synth, 0.3), ["D5", "F5", "A5", "D6"], 0.08, 0.22, 0.9)
  },
  helm(synth) {
    bell(synth, { pitch: pitchOf("D4"), length: 1.3, loud: 0.42, bent: 0.012 })
    bell(synth, { pitch: pitchOf("A4"), length: 0.7, loud: 0.2 })
    thump(synth, 74, 0.34, 0.16)
  },
  calm(synth) {
    chimes(synth, ["A5", "E6"], 0.06, 0.12, 0.5)
  },
  pocket(synth) {
    // A button gives way, and coins knock against each other.
    tone(synth, { from: 520, to: 1300, length: 0.06, loud: 0.2 })
    ;[0, 2, 1].forEach((step, i) =>
      chime(later(synth, 0.05 + i * 0.04), rising(step + 4), 0.1, 0.16),
    )
  },
  upgrade: (synth, { upgrade, what, reach }) =>
    soundOfUpgrade(synth, upgrade, what, reach),
  hiccup(synth) {
    tone(synth, { from: 340, to: 1050, length: 0.09, loud: 0.3 })
    noise(synth, { from: 1900, after: 0.05, length: 0.03, loud: 0.2 })
  },
  moth(synth) {
    for (let i = 0; i < 9; i += 1) {
      const from = vary(1100, 0.2)
      const shape = { after: i * 0.034, length: 0.03, loud: 0.2 - i * 0.015 }
      noise(synth, { from, q: 1.2, ...shape })
    }
  },

  knack: playKnack,

  // Foes.
  foeIdle: (synth, { foe, ...state }) => voiceOf(foe).idle?.(synth, state),
  foeWindup: (synth, { foe, attack, pace }) =>
    voiceOf(foe).windup({ ...synth, pace }, attack),
  foeStrike: (synth, { foe, attack }) => voiceOf(foe).strike(synth, attack),
  foeRest: (synth, { foe, ...state }) => voiceOf(foe).rest?.(synth, state),
  crack: (synth, { cracks }) => crackOpen(synth, cracks),
  grief: (synth, { what }) => comeToGrief(synth, what),
  wax(synth) {
    const from = vary(250, 0.08)
    tone(synth, { from, to: from * 1.5, length: 0.05, loud: 0.13 })
    const fizz = { attack: 0.012, length: 0.17, loud: 0.1, q: 0.8 }
    noise(synth, { from: vary(2300, 0.1), to: 1300, ...fizz })
  },
  clang: (synth, { foe }) => voiceOf(foe).clang?.(synth),
  foeHit(synth, { foe, damage, weapon, streak }) {
    const hard = Math.min(1.5, Math.sqrt(damage / MIDDLING_BLOW))
    const length = vary(0.12 + 0.05 * hard, 0.12)
    // The low body of it is felt, while the bright parts would tire.
    thump(synth, vary(105 / hard, 0.12), vary(0.37, 0.1) * hard, length, 0.12)
    voiceOf(foe).hit(softer(synth, vary(0.28, LOUD_VARIES)))
    const found = voiceOfWeapon(weapon)
    found?.hit(softer(synth, vary(0.4, LOUD_VARIES)), { streak })
    // Many small pecks are not to break as much glass as one great blow.
    if (Math.random() < hard) {
      tinkle(synth, 1 + Math.round(Math.random()), 0.04)
    }
  },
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
  foeFell(synth, { kind }) {
    thump(synth, 58, 0.6, 0.3)
    // It comes apart into scraps, and into small panes.
    const burst = { attack: 0.01, length: 0.38, loud: 0.24, q: 0.6 }
    noise(synth, { from: 3000, to: 500, ...burst })
    const pop = { after: 0.03, length: 0.2, loud: 0.24 }
    tone(synth, { type: "triangle", from: 520, to: 1250, ...pop })
    tinkle(later(synth, 0.05), 5, 0.06)
    voiceOf(kind).fell?.(synth)
  },
  crownFell: playCrownFell,
  candleLit: playCandleLit,
  deed: playDeed,
  candle: (synth, { candle, what }) => playCandle(synth, candle, what),
  bounced: playBounce,
  splash: playSplash,
  crash: playCrash,
  chime: playChime,
  gatesShut: playGatesShut,
  gatesOpened: playGatesOpened,
  waveComes: playWaveComes,
  spikesFold: playSpikesFold,
  arrived: playArrived,
  sentBack: playSentBack,
  burst: (synth, { shot }) => SHOTS[shot]?.(synth),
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
  noWayDown(synth) {
    // Knuckles on a thick floor
    for (const after of [0, 0.07]) {
      const from = vary(150, 0.06)
      tone(synth, { from, to: from * 0.7, length: 0.06, loud: 0.2, after })
    }
  },
  // These are plain, until they get better ones.
  verdict(synth) {
    thump(synth, 96, 0.5, 0.16)
    noise(synth, { from: 700, to: 260, length: 0.16, loud: 0.34 })
  },
  bonk(synth) {
    thump(synth, 62, 0.55, 0.24)
  },
  oiled(synth) {
    tone(synth, { from: 300, to: 900, length: 0.16, loud: 0.2 })
  },
  slip(synth) {
    tone(synth, { from: 1300, to: 260, length: 0.3, loud: 0.2 })
    thump(later(synth, 0.28), 90, 0.4, 0.16)
  },
  peep(synth, { value }) {
    // Each eye is a step higher, and so it is heard how many there are.
    chime(synth, rising(value * 2), 0.16, 0.2)
  },
  thud(synth) {
    thump(synth, 38, 0.8, 0.5)
    const rumble = { filter: "lowpass", length: 0.5, loud: 0.5 } as const
    noise(synth, { from: 420, to: 90, ...rumble })
  },

  bossLanded: (synth) => bossLands(synth),

  honk(synth) {
    for (const [after, pitch] of [
      [0, 392],
      [0.1, 294],
    ]) {
      const from = vary(pitch, 0.04)
      const horn = { after, length: 0.16, loud: 0.26, cutoff: 1600 }
      tone(synth, { type: "sawtooth", from, to: from * 0.86, ...horn })
    }
  },
  floored(synth, { how }) {
    // What it was is heard first, and then all of her at once.
    if (how === "snapped") {
      tone(synth, { from: 1400, to: 240, length: 0.12, loud: 0.3 })
    } else if (how === "stuffed") {
      tone(synth, { from: 160, to: 520, length: 0.14, loud: 0.34 })
    } else {
      noise(synth, { from: 1700, to: 420, length: 0.2, loud: 0.4, q: 0.7 })
    }
    thump(later(synth, 0.05), 64, 0.55, 0.26)
  },
  seam(synth) {
    noise(synth, { from: 900, to: 4200, attack: 0.05, length: 0.34, loud: 0.5 })
    thump(synth, 60, 0.6, 0.3)
  },

  // Things.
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
    noise(synth, { from: pitch * 2, q: 0.6, length: 0.15, loud: 0.3 })
  },
  coin(synth, { row }) {
    // Those that come at once are heard one after the other.
    const at = later(synth, (row % 3) * 0.03)
    // It is in tune, but coins are not all of one weight.
    const pitch = vary(rising(Math.min(row, HIGHEST_COIN)), 0.004)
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

  // What weapons do. These are plain, until they get their own.
  charged: (synth) => chimes(synth, ["C5", "G5"], 0.05, 0.16),
  toll(synth) {
    bell(synth, { pitch: 196, length: 1.4, loud: 0.3 })
    thump(synth, 46, 0.7, 0.3)
  },
  found: (synth) => chimes(synth, ["C5", "E5", "A5"], 0.09, 0.15),
  take(synth) {
    chimes(synth, ["A4", "E5"], 0.05, 0.16)
    thump(synth, 150, 0.3, 0.08)
  },
  catch: (synth) => thump(synth, 210, 0.16, 0.07),
  scoop: (synth) => chimes(synth, ["F5", "A5"], 0.06, 0.12),
  serve: (synth) =>
    noise(synth, { from: 500, to: 1500, length: 0.16, loud: 0.24, q: 1.4 }),

  // Rooms.
  room(synth) {
    // A large page turns.
    const page = { attack: 0.12, length: 0.24, loud: 0.2, q: 0.8 }
    noise(synth, { from: 700, to: 2600, ...page })
    const latch = { after: 0.26, length: 0.08, loud: 0.17 }
    tone(synth, { from: 170, to: 90, ...latch })
  },
  colorGrew(synth, { color }) {
    const from = Math.round(color * 4)
    for (let i = 0; i < 3; i += 1) {
      const at = later(synth, 0.16 + i * 0.08)
      chime(at, rising(from + i), 0.1, 0.6)
      glow(at, rising(from + i), 0.08)
    }
  },
  roomCleared: (synth, { foes }) => burstOfLight(later(synth, 0.12), foes),
  bossWoke(synth, { falls }) {
    if (falls) {
      bossFalls(synth)
      return
    }
    const at = later(synth, 0.35)
    thump(at, 42, 0.5, 0.5)
    bell(at, { pitch: pitchOf("D3"), length: 3.6, loud: 0.5, bent: 0.018 })
    const door = { attack: 0.25, length: 0.3, loud: 0.3 }
    noise(synth, { filter: "lowpass", from: 500, to: 160, ...door })
  },
  won: (synth) => windowBursts(synth),
  castleLit: (synth, cue) => lightRuns(synth, cue),

  // Finds.
  find: (synth, { find, reach }) => playFind(synth, find, reach),
  eaten: (synth) => playEaten(synth),
  nip(synth) {
    const fizz = { length: 0.05, loud: vary(0.14, 0.3), q: 1.4 }
    noise(synth, { from: vary(3000, 0.2), to: 1600, ...fizz })
  },
  bundle(synth) {
    noise(synth, { from: 500, to: 1500, length: 0.14, loud: 0.2 })
    chimes(later(synth, 0.06), ["D5", "F5", "A5"], 0.06, 0.13)
    // It lands softly.
    thump(later(synth, 0.5), 120, 0.2, 0.08, 0.2)
  },
  cards(synth) {
    // Three panes are put down, one after the other.
    for (const [i, note] of ["D5", "F5", "A5"].entries()) {
      const at = later(synth, i * 0.07)
      noise(at, { from: 2200, to: 3400, length: 0.07, loud: 0.12 })
      chime(at, pitchOf(note), 0.1, 0.4)
    }
  },
  browse(synth) {
    tone(synth, { type: "triangle", from: 440, length: 0.05, loud: 0.17 })
    noise(synth, { from: 2600, length: 0.03, loud: 0.1 })
  },
  gained(synth) {
    chimes(synth, ["D5", "A5", "D6", "F6"], 0.08, 0.18, 0.9)
    for (const note of ["D4", "A4"]) {
      const swell = { attack: 0.12, hold: 0.15, length: 0.7, loud: 0.1 }
      tone(synth, { type: "triangle", from: pitchOf(note), ...swell })
    }
  },
  umbrella(synth) {
    const open = { attack: 0.05, length: 0.16, loud: 0.28, q: 0.8 }
    noise(synth, { from: 400, to: 1900, ...open })
    thump(later(synth, 0.13), 140, 0.24, 0.08)
    // And then it drips.
    for (const after of [0.4, 0.56, 0.86]) {
      const drop = { after, length: 0.06, loud: 0.12 }
      const from = vary(1250, 0.15)
      tone(synth, { from, to: from * 1.5, ...drop })
    }
  },

  // Folk. These are plain, until each of them has a voice of its own.
  folk(synth, { folk, what, health }) {
    // Somebody's name says how high it speaks.
    const pitch = rising((folk.charCodeAt(0) + folk.length) % 6)
    if (what === "speaks" || what === "poked") {
      const loud = what === "poked" ? 0.16 : 0.09
      for (const after of [0, 0.07, 0.13]) {
        const from = vary(pitch / 2, 0.12)
        const murmur = { after, length: 0.06, loud, cutoff: 1400 }
        tone(synth, { type: "triangle", from, to: from * 0.9, ...murmur })
      }
    } else if (what === "chooses") {
      tone(synth, { type: "triangle", from: 440, length: 0.05, loud: 0.15 })
    } else if (what === "refuses" || what === "shuts" || what === "lost") {
      thump(synth, 110, 0.22, 0.1, 0.3)
    } else if (what === "keepsake") {
      chimes(synth, ["D4", "A4", "D5", "F5", "A5", "D6"], 0.11, 0.17, 1.4)
    } else if (what === "warms") {
      chime(synth, pitchOf("A5"), 0.05, 0.4)
    } else chimes(synth, ["D5", "A5"], 0.08, health > 0 ? 0.16 : 0.13, 0.5)
  },
  ...gearSounds,

  // Pages.
  begun(synth) {
    // The first sound of the game: the sun is up, and a heavy book is opened.
    ;["D4", "A4", "D5", "F5", "A5"].forEach((note, i) => {
      const at = later(synth, i * 0.09)
      glow(at, pitchOf(note), 0.12, 1)
      chime(at, pitchOf(note), 0.11, 0.9)
    })
    turnPage(later(synth, 0.1))
  },
  chose(synth, { heir }) {
    if (heir === null) {
      tone(synth, { type: "triangle", from: 440, length: 0.05, loud: 0.13 })
      noise(synth, { from: 2100, length: 0.03, loud: 0.07 })
      return
    }
    // Light runs through a window, and each of the three has its own pitch.
    const notes = [
      ["D4", "A4"],
      ["F4", "C5"],
      ["A4", "E5"],
    ][heir % 3]
    notes.forEach((note, i) => {
      const at = later(synth, i * 0.07)
      chime(at, pitchOf(note), 0.13, 0.4)
      glow(at, pitchOf(note) * 2, 0.07, 0.45)
    })
  },
  turnedPage: (synth) => turnPage(synth),
  bought: (synth, { level, isFull }) => purchase(synth, level, isFull),
  tooDear(synth) {
    // Two knocks on a pane that stays dark, and nothing jingles in the purse.
    ;[196, 165].forEach((from, i) => {
      const knock = { after: i * 0.12, length: 0.08, loud: 0.26 }
      const dull = { type: "square", from, to: from * 0.8 } as const
      tone(synth, { ...dull, cutoff: 650, ...knock })
      noise(synth, { from: 1500, ...knock, length: 0.02, loud: 0.1 })
    })
  },
  lightLeft: (synth) => flyLight(synth),
  lightCame: (synth, { hasWon }) => landLight(synth, hasWon),
  setOut(synth) {
    thump(synth, 60, 0.4, 0.3)
    chimes(synth, ["D4", "A4", "E5"], 0.14, 0.22, 1.2)
    const door = { attack: 0.3, length: 0.4, loud: 0.2 }
    noise(synth, { filter: "lowpass", from: 300, to: 1100, ...door })
  },
  paused(synth, { isPaused }) {
    const [from, to] = isPaused ? [587, 392] : [392, 587]
    tone(synth, { type: "triangle", from, length: 0.08, loud: 0.17 })
    const second = { after: 0.07, length: 0.14, loud: 0.17 }
    tone(synth, { type: "triangle", from: to, ...second })
  },
}

/** Makes the sound of a cue. One that has no sound yet is silent. */
export const playCue = (synth: Synth, cue: Cue) => {
  const play = { ...SOUNDS, ...MOMENTS }[cue.type] as
    ((synth: Synth, cue: Cue) => void) | undefined
  const often = OFTEN[cue.type]
  play?.(often ? softer(synth, vary(often, LOUD_VARIES)) : synth, cue)
}
