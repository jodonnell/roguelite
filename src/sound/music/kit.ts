import { pitchOf } from "../scale"
import { bar, bell, noise, type Synth, tone } from "../synth"

/*
 * All that the music is played on. Each of these is made once, as the game starts, from
 * the same tones and noises as every other sound, and is then only played back: a
 * break has a dozen hits in a second, and each may be as rich as it likes.
 */

type Recipe = Readonly<{
  seconds: number
  /** The pitch that it has, if it can be played at others. */
  root?: number
  make: (synth: Synth) => void
}>

/** Bends what gets loud, which gives it overtones, and so a growl. */
const driven = (synth: Synth, drive: number, loud = 1): Synth => {
  const { context, out } = synth
  const shaper = context.createWaveShaper()
  const curve = new Float32Array(1025)
  for (let i = 0; i < curve.length; i += 1) {
    curve[i] = Math.tanh(drive * ((i / (curve.length - 1)) * 2 - 1))
  }
  shaper.curve = curve
  const gain = context.createGain()
  gain.gain.value = loud
  shaper.connect(gain).connect(out)
  return { ...synth, out: shaper }
}

type Filter = Readonly<{
  type?: BiquadFilterType
  q?: number
  /** Where it is, and by when, in seconds. */
  way: readonly (readonly [number, number])[]
}>

const filtered = (
  synth: Synth,
  { type = "lowpass", q = 0.7, way }: Filter,
): Synth => {
  const { context, out, at } = synth
  const filter = context.createBiquadFilter()
  filter.type = type
  filter.Q.value = q
  way.forEach(([seconds, hertz], i) => {
    if (i === 0) filter.frequency.setValueAtTime(hertz, at + seconds)
    else filter.frequency.exponentialRampToValueAtTime(hertz, at + seconds)
  })
  filter.connect(out)
  return { ...synth, out: filter }
}

const A1 = pitchOf("A1")

/** A drum in the undercroft: short, so that it leaves the floor to the bass. */
const kick = (synth: Synth, high: number) => {
  const at = driven(synth, 2.4, 0.85)
  tone(at, { from: high, to: 48, attack: 0.001, length: 0.2, loud: 0.85 })
  tone(at, { from: high * 4, to: 95, attack: 0.001, length: 0.028, loud: 0.6 })
  noise(at, { from: 3600, q: 0.6, attack: 0.001, length: 0.011, loud: 0.42 })
}

/**
 * It is high for a snare, as the blows of the hero are low and have that place for
 * themselves. A pane breaks in it.
 */
const snare = (synth: Synth, high: number) => {
  const at = driven(synth, 2.1, 0.8)
  const skin = { attack: 0.001, loud: 0.6 }
  tone(at, { from: high * 1.4, to: high, length: 0.12, ...skin })
  tone(at, { from: high * 1.63, length: 0.06, attack: 0.001, loud: 0.2 })
  const wires = { filter: "highpass", attack: 0.001 } as const
  noise(at, { ...wires, from: 1900, length: 0.16, loud: 0.5 })
  noise(at, { ...wires, from: 5200, length: 0.08, loud: 0.42 })
  bar(at, { pitch: 3100 + high, length: 0.05, loud: 0.1 })
  // The room that it is in.
  noise(synth, { from: 1700, q: 0.4, attack: 0.012, length: 0.28, loud: 0.06 })
}

/** The same drum, hardly touched: these make a break roll. */
const ghost = (synth: Synth, high: number) => {
  tone(synth, { from: high * 1.3, to: high, length: 0.05, loud: 0.36 })
  noise(synth, { from: 3300, q: 0.4, attack: 0.002, length: 0.06, loud: 0.42 })
}

/** Glass on glass, and a little sand. */
const hat = (synth: Synth, length: number, high: number) => {
  const sand = { filter: "highpass", attack: 0.001, length } as const
  noise(synth, { ...sand, from: 8200, loud: 0.5 })
  for (const part of [1, 1.342, 1.71]) {
    const from = high * part
    tone(synth, {
      type: "square",
      from,
      attack: 0.001,
      length: length * 0.8,
      loud: 0.05,
    })
  }
}

const ride = (synth: Synth) => {
  for (const [i, part] of [1, 1.48, 1.83, 2.41, 3.17].entries()) {
    const from = 2350 * part
    tone(synth, { from, attack: 0.001, length: 0.5 - i * 0.07, loud: 0.16 })
  }
  noise(synth, { filter: "highpass", from: 7000, length: 0.2, loud: 0.17 })
}

/** A window goes. */
const crash = (synth: Synth) => {
  noise(synth, { filter: "highpass", from: 3600, length: 1.4, loud: 0.42 })
  noise(synth, { from: 6200, q: 0.6, length: 0.5, loud: 0.2 })
  for (let i = 0; i < 16; i += 1) {
    const from = 2200 + ((i * 1733) % 4600)
    const shard = { after: 0.01 + (i / 16) ** 2 * 0.7, length: 0.3 }
    tone(synth, { from, attack: 0.001, loud: 0.07, ...shard })
  }
}

/** The floor gives way under a drop. */
const impact = (synth: Synth) => {
  const at = driven(synth, 1.8, 0.8)
  tone(at, { from: 112, to: 31, attack: 0.002, length: 0.9, loud: 0.9 })
  noise(synth, { filter: "lowpass", from: 900, to: 90, length: 0.6, loud: 0.5 })
}

export const CRASH_SECONDS = 1.9
export const RISE_SECONDS = 1.4
const rise = (synth: Synth) => {
  const all = { attack: RISE_SECONDS * 0.96, length: 0.03 }
  noise(synth, { from: 420, to: 7200, q: 1.7, loud: 0.34, ...all })
  const wobble = { rate: 11, depth: 14 }
  tone(synth, { from: 220, to: 880, wobble, loud: 0.13, ...all })
}

/** What is felt, with two overtones that small speakers can play as well. */
const sub = (synth: Synth) => {
  const at = driven(synth, 1.35, 0.9)
  const held = { attack: 0.006, hold: 1.7, length: 0.2 }
  tone(at, { from: A1, loud: 0.72, ...held })
  tone(at, { from: A1 * 2, loud: 0.3, ...held })
  tone(at, { from: A1 * 3, loud: 0.16, ...held })
  tone(at, { from: A1 * 4, loud: 0.06, ...held })
}

/** Leaves the lowest to the sub, so that the two never fight. */
const overSub = (synth: Synth) =>
  filtered(synth, { type: "highpass", way: [[0, 125]] })

const saws = (
  synth: Synth,
  parts: readonly (readonly [number, number])[],
  seconds: number,
  loud: number,
) => {
  for (const [part, share] of parts) {
    const held = { attack: 0.006, hold: seconds, length: 0.05 }
    tone(synth, {
      type: "sawtooth",
      from: A1 * part,
      loud: loud * share,
      ...held,
    })
  }
}
const REESE = [
  [0.993, 1],
  [1.007, 1],
  [2.011, 0.6],
  [1.988, 0.6],
] as const

/** Two saws that drift apart and together again. */
const reese = (synth: Synth) => {
  const at = filtered(driven(overSub(synth), 2.4, 0.42), {
    q: 2.5,
    way: [
      [0, 600],
      [0.6, 1900],
      [1.2, 800],
      [1.9, 2200],
    ],
  })
  saws(at, REESE, 1.85, 0.32)
}

/** A mouth that opens and shuts around the same saws. */
const growl = (
  synth: Synth,
  way: Filter["way"],
  { q = 7, drive = 5, seconds = 0.5 } = {},
) => {
  const out = driven(overSub(synth), drive, 0.4)
  saws(filtered(out, { q, way }), REESE, seconds, 0.3)
  // And a second hollow of that mouth, higher up. It goes past the bending, and bites.
  const high = way.map(([at, hertz]) => [at, hertz * 2.4] as const)
  const teeth = driven(overSub(synth), drive * 2, 0.32)
  const hollow = { type: "bandpass", q: 4, way: high } as const
  saws(filtered(teeth, hollow), REESE, seconds, 0.5)
}

/** A string of brass that is shaken by another one. */
const rip = (synth: Synth) => {
  const out = driven(overSub(synth), 3, 0.4)
  for (const [part, depth] of [
    [2, 420],
    [3, 260],
  ]) {
    const wobble = { rate: A1 * part, depth }
    const down = { attack: 0.004, hold: 0.12, length: 0.3 }
    tone(out, {
      type: "triangle",
      from: A1 * 4,
      to: A1 * 2,
      wobble,
      loud: 0.42,
      ...down,
    })
  }
}

/** A wet finger goes round the rim of a glass. */
const harmonica = (synth: Synth, pitch: number) => {
  const sung = { attack: 0.035, hold: 0.75, length: 1 }
  const wobble = { rate: 5.4, depth: pitch * 0.004 }
  tone(synth, { from: pitch, wobble, loud: 0.5, ...sung })
  tone(synth, { from: pitch * 1.004, loud: 0.17, ...sung })
  tone(synth, { from: pitch * 2, wobble, loud: 0.13, ...sung })
  tone(synth, { from: pitch * 3.01, loud: 0.07, ...sung, hold: 0.3 })
  bar(synth, { pitch: pitch * 2, length: 0.12, loud: 0.13 })
  noise(synth, {
    from: pitch * 4,
    q: 5,
    attack: 0.02,
    length: 0.09,
    loud: 0.06,
  })
}

const musicBox = (synth: Synth, pitch: number) => {
  tone(synth, { from: pitch, attack: 0.001, length: 1, loud: 0.5 })
  tone(synth, { from: pitch * 3, attack: 0.001, length: 0.35, loud: 0.13 })
  tone(synth, { from: pitch * 5.4, attack: 0.001, length: 0.05, loud: 0.13 })
}

/** Quills pluck two strings, one of them an octave up. */
const harpsichord = (synth: Synth, pitch: number) => {
  const at = filtered(synth, {
    q: 0.9,
    way: [
      [0, 7500],
      [0.25, 2600],
      [0.9, 1300],
    ],
  })
  for (const [part, loud] of [
    [1, 0.3],
    [1.002, 0.2],
    [2, 0.2],
  ]) {
    const string = { attack: 0.001, length: 0.8 / part, loud }
    tone(at, { type: "sawtooth", from: pitch * part, ...string })
  }
  noise(synth, { from: 4200, attack: 0.001, length: 0.012, loud: 0.17 })
}

/** Pipes, from the wide ones up. */
const organ = (synth: Synth, pitch: number) => {
  for (const [part, loud] of [
    [0.5, 0.2],
    [1, 0.34],
    [1.498, 0.1],
    [2, 0.2],
    [3, 0.13],
    [4, 0.12],
    [6, 0.05],
  ]) {
    const held = { attack: 0.012, hold: 1.3, length: 0.18 }
    tone(synth, { from: pitch * part, loud, ...held })
  }
  noise(synth, { from: pitch * 5, q: 3, length: 0.04, loud: 0.13 })
}

/** Many panes hum along: it opens slowly, and is as wide as the room. */
const choir = (synth: Synth, pitch: number) => {
  const at = filtered(synth, {
    way: [
      [0, 500],
      [0.9, 1900],
      [2.4, 700],
    ],
  })
  for (const off of [0.994, 1, 1.007]) {
    const held = { attack: 0.3, hold: 1.5, length: 0.8, loud: 0.17 }
    tone(at, { type: "sawtooth", from: pitch * off, ...held })
  }
}

/** Dust in the groove of a thing that was played too often. */
const dust = (synth: Synth) => {
  noise(synth, {
    from: 2600,
    q: 0.3,
    attack: 0.05,
    hold: 1.8,
    length: 0.1,
    loud: 0.012,
  })
  for (let i = 0; i < 17; i += 1) {
    const after = ((i * 0.6180339) % 1) * 1.9
    const loud = 0.05 + ((i * 7) % 5) * 0.03
    noise(synth, { from: 3400, after, attack: 0.001, length: 0.004, loud })
  }
}

const at = (
  note: string,
  seconds: number,
  make: (synth: Synth, pitch: number) => void,
) => ({
  seconds,
  root: pitchOf(note),
  make: (synth: Synth) => make(synth, pitchOf(note)),
})

const RECIPES = {
  kick: { seconds: 0.3, make: (synth) => kick(synth, 128) },
  kickSoft: { seconds: 0.3, make: (synth) => kick(synth, 118) },
  snare: { seconds: 0.4, make: (synth) => snare(synth, 208) },
  snareLeft: { seconds: 0.4, make: (synth) => snare(synth, 214) },
  ghost: { seconds: 0.1, make: (synth) => ghost(synth, 236) },
  ghostLeft: { seconds: 0.1, make: (synth) => ghost(synth, 251) },
  hat: { seconds: 0.06, make: (synth) => hat(synth, 0.032, 5900) },
  hatLeft: { seconds: 0.06, make: (synth) => hat(synth, 0.026, 6300) },
  hatOpen: { seconds: 0.25, make: (synth) => hat(synth, 0.15, 5900) },
  ride: { seconds: 0.7, make: ride },
  crash: { seconds: CRASH_SECONDS, make: crash },
  impact: { seconds: 1.2, make: impact },
  rise: { seconds: RISE_SECONDS, make: rise },
  tick: {
    seconds: 0.08,
    make: (synth) => bar(synth, { pitch: 1870, length: 0.05, loud: 0.5 }),
  },
  sub: { seconds: 1.95, root: A1, make: sub },
  reese: { seconds: 1.95, root: A1, make: reese },
  /** "Yoy." */
  growl: {
    seconds: 0.6,
    root: A1,
    make: (synth) =>
      growl(synth, [
        [0, 300],
        [0.13, 1500],
        [0.34, 420],
        [0.56, 300],
      ]),
  },
  /** "Wow", and it bites at the end. */
  snarl: {
    seconds: 0.6,
    root: A1,
    make: (synth) =>
      growl(synth, [
        [0, 1700],
        [0.1, 420],
        [0.3, 640],
        [0.5, 2300],
      ]),
  },
  /** Three quick bites. */
  chew: {
    seconds: 0.6,
    root: A1,
    make: (synth) =>
      growl(synth, [
        [0, 1300],
        [0.085, 260],
        [0.09, 1500],
        [0.17, 280],
        [0.175, 1750],
        [0.34, 240],
      ]),
  },
  bite: {
    seconds: 0.3,
    root: A1,
    make: (synth) =>
      growl(
        synth,
        [
          [0, 2300],
          [0.12, 300],
        ],
        { q: 6, drive: 5, seconds: 0.13 },
      ),
  },
  rip: { seconds: 0.55, root: A1, make: rip },
  harmonica: at("A4", 2, harmonica),
  harmonicaHigh: at("A5", 2, harmonica),
  musicBox: at("A5", 1.3, musicBox),
  harpsichord: at("A4", 1, harpsichord),
  organ: at("A3", 1.55, organ),
  church: at("A3", 3, (synth, pitch) =>
    bell(synth, { pitch, length: 2.2, loud: 0.5 }),
  ),
  cracked: at("A3", 2.4, (synth, pitch) =>
    bell(synth, { pitch, length: 1.8, loud: 0.5, bent: 0.012 }),
  ),
  choir: at("A3", 2.9, choir),
  dust: { seconds: 2, make: dust },
} satisfies Record<string, Recipe>

export type HitName = keyof typeof RECIPES
/** All of it, and the crash once more, which is played backwards. */
export type Kit = Readonly<Record<HitName, AudioBuffer>> &
  Readonly<{ crashBack: AudioBuffer }>

/** The pitch of a thing as it was made, or null for a drum. */
export const rootOf = (name: HitName): number | null =>
  (RECIPES[name] as Recipe).root ?? null

const GAP_SECONDS = 0.05

const backwards = (context: BaseAudioContext, buffer: AudioBuffer) => {
  const { length, sampleRate } = buffer
  const back = context.createBuffer(1, length, sampleRate)
  back.copyToChannel(buffer.getChannelData(0).slice().reverse(), 0)
  return back
}

/** Makes them all in one go, away from where the game runs, and cuts them apart. */
export const makeKit = async (context: BaseAudioContext): Promise<Kit> => {
  const { sampleRate } = context
  const names = Object.keys(RECIPES) as HitName[]
  const starts = new Map<HitName, number>()
  let end = 0
  for (const name of names) {
    starts.set(name, end)
    end += RECIPES[name].seconds + GAP_SECONDS
  }
  const offline = new OfflineAudioContext(
    1,
    Math.ceil(end * sampleRate),
    sampleRate,
  )
  for (const name of names) {
    const { make }: Recipe = RECIPES[name]
    make({
      context: offline,
      out: offline.destination,
      at: starts.get(name) ?? 0,
    })
  }
  const all = (await offline.startRendering()).getChannelData(0)
  const cut = (name: HitName) => {
    const from = Math.round((starts.get(name) ?? 0) * sampleRate)
    const length = Math.round(RECIPES[name].seconds * sampleRate)
    const buffer = context.createBuffer(1, length, sampleRate)
    buffer.copyToChannel(all.subarray(from, from + length), 0)
    return buffer
  }
  const kit = Object.fromEntries(
    names.map((name) => [name, cut(name)]),
  ) as Record<HitName, AudioBuffer>
  return { ...kit, crashBack: backwards(context, kit.crash) }
}
