import { bar, noise, type Synth, tone, vary } from "../synth"

/*
 * What furniture is made of. Most of it is wood, and all of it is old.
 */

type Creak = Readonly<{
  after?: number
  length: number
  loud: number
  /** Where it creaks, and what that goes to. */
  from: number
  to: number
  /** How many times a second it slips at first, and at the end. */
  slips?: readonly [number, number]
}>

/** Something old that bends: it holds and slips, many times a second. */
export const creak = (synth: Synth, options: Creak) => {
  const { after = 0, length, loud, from, to, slips = [24, 46] } = options
  let part = 0
  while (part < 1) {
    // It is loudest in the middle.
    const swell = 0.35 + 0.65 * Math.sin(part * Math.PI)
    const pitch = vary(from * (to / from) ** part, 0.03)
    const slip = { after: after + part * length, attack: 0.001, length: 0.022 }
    noise(synth, { from: pitch, q: 9, loud: loud * swell, ...slip })
    tone(synth, { from: pitch / 2, loud: loud * swell * 0.5, ...slip })
    const rate = slips[0] + (slips[1] - slips[0]) * part
    part += vary(1 / rate, 0.25) / length
  }
}

type Knock = Readonly<{ after?: number; pitch: number; loud: number }>

/** Wood on wood. */
export const knock = (synth: Synth, { after, pitch, loud }: Knock) => {
  const body = { after, attack: 0.002, length: 0.08 }
  const from = vary(pitch, 0.04)
  tone(synth, { type: "triangle", from, to: from * 0.82, loud, ...body })
  const clap = { after, attack: 0.001, length: 0.025, loud: loud * 0.5 }
  noise(synth, { from: from * 4, q: 1.2, ...clap })
}

/** Something great and dull comes down. */
export const boom = (
  synth: Synth,
  { after, pitch, loud }: Knock,
  length = 0.4,
) => {
  const fall = { after, attack: 0.003, length, loud }
  tone(synth, { from: pitch * 2.6, to: pitch, ...fall })
  const dust = { after, attack: 0.004, length: length * 0.8, loud: loud * 0.6 }
  noise(synth, { filter: "lowpass", from: 700, to: 140, ...dust })
}

type Scatter = Readonly<{
  after?: number
  count: number
  /** The seconds in which most of them have come down. */
  over: number
  loud: number
}>

/** Many small things come down, thick at first and then one by one. */
const scatter = (
  { after = 0, count, over, loud }: Scatter,
  drop: (after: number, loud: number) => void,
) => {
  for (let i = 0; i < count; i += 1) {
    const part = i / count
    drop(
      after + vary(over * part ** 1.7 + 0.02, 0.3),
      vary(loud * (1 - part * 0.7), 0.4),
    )
  }
}

/** Splinters of wood. */
export const splinters = (synth: Synth, many: Scatter, pitch = 900) =>
  scatter(many, (after, loud) => {
    const from = vary(pitch, 0.45)
    const chip = { after, attack: 0.001, length: 0.035, loud }
    tone(synth, { type: "triangle", from, to: from * 0.8, ...chip })
    noise(synth, { from: from * 2.4, q: 2, ...chip })
  })

/** Small hard things that hop where they land, such as pearls. */
export const patter = (synth: Synth, many: Scatter, pitch: number) =>
  scatter(many, (after, loud) => {
    const from = vary(pitch, 0.2)
    let hop = 0
    for (const [part, wait] of [
      [1, 0.09],
      [0.5, 0.055],
      [0.25, 0.03],
    ]) {
      const tap = { after: after + hop, attack: 0.001, length: 0.03 }
      tone(synth, { from, to: from * 0.9, loud: loud * part, ...tap })
      hop += wait
    }
  })

/** Links of a chain that clink against each other. */
export const chain = (synth: Synth, many: Scatter, pitch = 1100) =>
  scatter(many, (after, loud) =>
    bar(synth, { pitch: vary(pitch, 0.16), after, length: 0.09, loud }),
  )
