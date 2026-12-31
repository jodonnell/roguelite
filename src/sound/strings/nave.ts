/*
 * The hall that the music is played in: a long nave of stone at night. The walls give
 * back a few echoes that are nearly to be told apart, and then all of it swims. What is low
 * swims on for seconds, and what is high is soon gone.
 */

const SECONDS = 4.4
/** Up to so many hertz it takes so many seconds until all is quiet. */
const FADES = [
  [180, 3.9],
  [600, 3.7],
  [1700, 3],
  [4200, 1.9],
  [20000, 0.9],
] as const
/** The first wall is some 6 meters off, and the stones around it still further. */
const FIRST_WALL = 0.018
const WALLS = 9
const WALLS_UNTIL = 0.095
/** All that it gives back of a clap, whatever the rate of the samples is. */
const GIVES_BACK = 0.303
const SWIMS_FROM = 0.03
const SWIMS_FULLY = 0.13

const swim = (samples: Float32Array, sampleRate: number) => {
  const lows = FADES.map(() => 0)
  const keeps = FADES.map(([, seconds]) => 10 ** (-3 / (seconds * sampleRate)))
  const pulls = FADES.map(
    ([hertz]) => 1 - Math.exp((-2 * Math.PI * hertz) / sampleRate),
  )
  const loud = FADES.map(() => 1)
  const from = Math.floor(SWIMS_FROM * sampleRate)
  for (let i = from; i < samples.length; i += 1) {
    const clap = Math.random() * 2 - 1
    const since = (i - from) / ((SWIMS_FULLY - SWIMS_FROM) * sampleRate)
    const opens = Math.min(1, since) ** 1.5
    let below = 0
    let sum = 0
    for (let band = 0; band < FADES.length; band += 1) {
      const isLast = band === FADES.length - 1
      lows[band] += pulls[band] * (clap - lows[band])
      const here = isLast ? clap : lows[band]
      sum += (here - below) * loud[band]
      below = here
      loud[band] *= keeps[band]
    }
    // Low noise is rare in white noise, and the hall is to be warm.
    samples[i] = sum * opens * Math.min(1, (samples.length - i) / 4000)
  }
}

/** One echo of a wall, which is a little dull. */
const wall = (samples: Float32Array, at: number, loud: number) => {
  let left = loud
  for (let i = at; i < at + 40 && i < samples.length; i += 1) {
    samples[i] += left * 0.3
    left *= 0.7
  }
}

export const naveOf = (context: BaseAudioContext): AudioBuffer => {
  const { sampleRate } = context
  const length = Math.floor(SECONDS * sampleRate)
  const buffer = context.createBuffer(2, length, sampleRate)
  for (let side = 0; side < 2; side += 1) {
    const samples = buffer.getChannelData(side)
    swim(samples, sampleRate)
    for (let i = 0; i < WALLS; i += 1) {
      const part = (i + Math.random() * 0.7) / WALLS
      const at = FIRST_WALL + (WALLS_UNTIL - FIRST_WALL) * part ** 1.3
      const turned = Math.random() < 0.5 ? -1 : 1
      wall(samples, Math.floor(at * sampleRate), turned * 5 * (1 - part * 0.6))
    }
    const sum = samples.reduce((all, one) => all + one * one, 0)
    const share = Math.sqrt(GIVES_BACK / sum)
    for (let i = 0; i < length; i += 1) samples[i] *= share
  }
  return buffer
}
