import { pitchOf } from "./scale"
import { later, noise, type Synth, tone, vary } from "./synth"

/*
 * What the things of this castle are made of: wood, cloth, paper, brass and wax. All
 * that knocks, creaks or flaps is made of these few, so that it is all one family.
 */

type Small = Readonly<{ after?: number; length?: number; loud: number }>
type Pitched = Small & Readonly<{ pitch: number }>
type Sliding = Small & Readonly<{ from: number; to: number; attack?: number }>

/**
 * When each of so many small sounds comes, within these seconds. The more they
 * `quicken`, the closer together are the last of them. Below 1 they run down.
 */
export const beats = (count: number, seconds: number, quicken = 1): number[] =>
  Array.from(
    { length: count },
    (_, i) => seconds * (1 - (1 - i / count) ** quicken),
  )

/** Knuckles on wood: a round body, and a dry start. */
export const knock = (
  synth: Synth,
  { pitch, loud, after, length = 0.08 }: Pitched,
) => {
  const from = vary(pitch, 0.03)
  const shape = { after, attack: 0.002 }
  tone(synth, { from, to: from * 0.72, length, loud, ...shape })
  tone(synth, { from: from * 2.7, length: 0.03, loud: loud * 0.35, ...shape })
  const dry = { from: vary(1500, 0.15), q: 0.8, length: 0.02 }
  noise(synth, { ...dry, loud: loud * 0.4, ...shape })
}

/** A small catch of brass or wood falls into place. */
export const click = (
  synth: Synth,
  { pitch, loud, after, length = 0.03 }: Pitched,
) => {
  const from = vary(pitch, 0.02)
  const shape = { after, attack: 0.001, length, loud }
  tone(synth, { type: "square", from, to: from * 0.7, cutoff: 2600, ...shape })
}

/** Wood or leather gives way a little, and doesn't like to. */
export const creak = (
  synth: Synth,
  { from, to, loud, after, attack = 0.1, length = 0.12 }: Sliding,
) => {
  const shape = { after, attack, length }
  noise(synth, { from: from * 3, to: to * 3, q: 12, loud, ...shape })
  const strain = { wobble: { rate: 36, depth: from / 9 }, cutoff: 1100 }
  const body = { from, to, loud: loud * 0.3, ...strain, ...shape }
  tone(synth, { type: "sawtooth", ...body })
}

/** Air that is drawn in or let out. */
export const breath = (
  synth: Synth,
  { from, to, loud, after, attack = 0.1, length = 0.15 }: Sliding,
) => noise(synth, { from, to, loud, after, attack, length, q: 1.8 })

/** Cloth, or a wing: it takes the air along. */
export const flap = (
  synth: Synth,
  { pitch, loud, after, length = 0.09 }: Pitched,
) => {
  const from = vary(pitch, 0.12)
  const shape = { after, attack: 0.018, length, q: 0.8 }
  noise(synth, { from, to: from * 0.45, loud, ...shape })
}

/** A page, or a card: hardly more than an edge. */
export const flick = (synth: Synth, { pitch, loud, after }: Pitched) =>
  noise(synth, {
    from: vary(pitch, 0.1),
    after,
    attack: 0.002,
    length: 0.035,
    loud,
    q: 1.6,
  })

/** A round drop of a sound, as something is swallowed, or a bubble comes up. */
export const gulp = (
  synth: Synth,
  { from, to, loud, after, attack = 0.012, length = 0.08 }: Sliding,
) => tone(synth, { from: vary(from, 0.04), to, loud, after, attack, length })

/** A cork, or a mouth. */
export const pop = (synth: Synth, { pitch, loud, after }: Pitched) => {
  const from = vary(pitch, 0.06)
  const shape = { after, attack: 0.001 }
  tone(synth, { from, to: from * 2.3, length: 0.06, loud, ...shape })
  noise(synth, { from: from * 4, length: 0.02, loud: loud * 0.5, ...shape })
}

/** A spring that is let go, or a ruler at the edge of a desk. */
export const boing = (
  synth: Synth,
  {
    from,
    to,
    loud,
    after,
    attack = 0.004,
    length = 0.3,
    rate = 19,
  }: Sliding & Readonly<{ rate?: number }>,
) => {
  const wobble = { rate, depth: Math.min(from, to) * 0.12 }
  const shape = { after, attack, length, loud, wobble }
  tone(synth, { type: "triangle", from, to, ...shape })
}

/** Rubber or a wet cork on glass: high, but not sharp. */
export const squeak = (
  synth: Synth,
  { from, to, loud, after, attack = 0.02, length = 0.09 }: Sliding,
) => {
  const wobble = { rate: 27, depth: Math.min(from, to) * 0.05 }
  const shape = { after, attack, length, loud, wobble, cutoff: 2400 }
  tone(synth, { type: "triangle", from, to, ...shape })
}

/** Somebody says something, and nobody can tell what: so many syllables of it. */
export const mumble = (
  synth: Synth,
  {
    pitch,
    syllables,
    loud,
    after = 0,
    apart = 0.095,
    bends = 0.88,
    cutoff = 1300,
  }: Pitched &
    Readonly<{
      syllables: number
      apart?: number
      /** Where the voice goes in each of them: down, or up for a question. */
      bends?: number
      cutoff?: number
    }>,
) => {
  for (let i = 0; i < syllables; i += 1) {
    const from = vary(pitch, 0.11)
    const at = after + i * vary(apart, 0.12)
    const shape = { after: at, attack: 0.018, length: apart * 0.62, loud }
    const to = from * bends
    tone(synth, { type: "sawtooth", from, to, cutoff, ...shape })
    // The mouth is open wider for some than for others.
    const vowel = { from: vary(pitch * 4, 0.3), q: 4, loud: loud * 0.35 }
    noise(synth, { ...vowel, ...shape, loud: loud * 0.35 })
  }
}

/** So many coins that knock against each other. */
export const jingle = (
  synth: Synth,
  coins: number,
  loud: number,
  apart = 0.045,
) => {
  for (let i = 0; i < coins; i += 1) {
    const from = vary(1870, 0.16)
    const after = i * vary(apart, 0.3)
    const shape = { type: "triangle", after, attack: 0.002 } as const
    tone(synth, { ...shape, from, length: 0.09, loud })
    tone(synth, { ...shape, from: from * 1.48, length: 0.05, loud: loud / 2 })
  }
}

/** The body of a blow: a thump that drops, and a crack on top of it. */
export const thump = (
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

/** Small, round tones, as of a music box. */
export const chime = (
  synth: Synth,
  pitch: number,
  loud: number,
  length = 0.5,
) => {
  tone(synth, { from: pitch, length, loud })
  tone(synth, { from: pitch * 3, length: length * 0.3, loud: loud * 0.22 })
}

export const chimes = (
  synth: Synth,
  notes: readonly string[],
  apart: number,
  loud: number,
  length?: number,
) =>
  notes.forEach((note, i) =>
    chime(later(synth, i * apart), pitchOf(note), loud, length),
  )
