/** What can be told of a sound without ears. */
export type Heard = Readonly<{
  /** How loud its loudest eighth of a second is, in dB as an ear hears it. */
  loud: number
  /** The highest it gets. At 1, a speaker crackles. */
  peak: number
  /** Until it is 30 dB softer than at its loudest. */
  length: number
  /** The middle of its pitches in hertz, as an ear hears them. */
  pitch: number
  /** What part of it is above 3500 Hz, where it gets shrill. */
  shrill: number
  /** What part of it is below 350 Hz, where many together get muddy. */
  mud: number
}>

export const WINDOW = 2048
const STEP = 1024

/** How well an ear hears a pitch: the A of dB(A), as a factor. */
export const earAt = (hertz: number) => {
  const f = hertz ** 2
  const top = 12_194 ** 2 * f ** 2
  const below =
    (f + 20.6 ** 2) *
    Math.sqrt((f + 107.7 ** 2) * (f + 737.9 ** 2)) *
    (f + 12_194 ** 2)
  return (top / below) * 1.2589
}

/** The energy at each pitch in one window. */
export const energiesAt = (
  samples: Float32Array,
  from: number,
): Float64Array => {
  const re = new Float64Array(WINDOW)
  const im = new Float64Array(WINDOW)
  for (let i = 0; i < WINDOW; i += 1) {
    const bell = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / WINDOW)
    re[i] = (samples[from + i] ?? 0) * bell
  }
  // A fast Fourier transform, turned round in place first.
  for (let i = 1, j = 0; i < WINDOW; i += 1) {
    let bit = WINDOW >> 1
    for (; j & bit; bit >>= 1) j ^= bit
    j ^= bit
    if (i < j) [re[i], re[j]] = [re[j], re[i]]
  }
  for (let size = 2; size <= WINDOW; size *= 2) {
    const turn = (-2 * Math.PI) / size
    for (let i = 0; i < WINDOW; i += size) {
      for (let k = 0; k < size / 2; k += 1) {
        const [cos, sin] = [Math.cos(turn * k), Math.sin(turn * k)]
        const [a, b] = [i + k, i + k + size / 2]
        const x = re[b] * cos - im[b] * sin
        const y = re[b] * sin + im[b] * cos
        re[b] = re[a] - x
        im[b] = im[a] - y
        re[a] += x
        im[a] += y
      }
    }
  }
  return Float64Array.from(
    { length: WINDOW / 2 },
    (_, i) => (re[i] ** 2 + im[i] ** 2) / WINDOW ** 2,
  )
}

const dB = (energy: number) => 10 * Math.log10(energy + 1e-12)

export const measure = (
  sides: readonly Float32Array[],
  rate: number,
  lead: number,
): Heard => {
  const [left, right] = sides
  const both = left.map((sample, i) => (sample + right[i]) / 2)
  let peak = 0
  for (const side of sides)
    for (const sample of side) peak = Math.max(peak, Math.abs(sample))
  const ears = Float64Array.from(
    { length: WINDOW / 2 },
    (_, i) => earAt((i * rate) / WINDOW) ** 2,
  )
  const louds: number[] = []
  let [all, pitches, high, low] = [0, 0, 0, 0]
  const first = Math.floor(lead * rate)
  for (let from = first; from + WINDOW < both.length; from += STEP) {
    let now = 0
    energiesAt(both, from).forEach((energy, i) => {
      const heard = energy * ears[i]
      const hertz = (i * rate) / WINDOW
      now += heard
      if (heard > 0 && hertz > 0) pitches += heard * Math.log2(hertz)
      if (hertz > 3500) high += heard
      if (hertz < 350) low += heard
    })
    louds.push(now)
    all += now
  }
  const width = Math.round((rate * 0.125) / STEP)
  const eighths = louds.map(
    (_, i) =>
      louds.slice(i, i + width).reduce((sum, now) => sum + now, 0) / width,
  )
  const most = Math.max(...eighths)
  const last = eighths.findLastIndex((now) => now > most / 1000)
  return {
    loud: dB(most),
    peak,
    length: ((last + width) * STEP) / rate,
    pitch: all > 0 ? 2 ** (pitches / all) : 0,
    shrill: high / (all || 1),
    mud: low / (all || 1),
  }
}

const BANDS = 18
const SLICES = 14
const SLICE_SECONDS = 0.07

/**
 * A small picture of a sound, by pitch and time, however loud it is. Two that are alike
 * have nearly the same.
 */
export const soundPrint = (
  samples: Float32Array,
  rate: number,
  lead: number,
  /** How finely it is cut in time. */
  sliceSeconds = SLICE_SECONDS,
): number[] => {
  const print: number[] = []
  for (let slice = 0; slice < SLICES; slice += 1) {
    const bands = Array.from({ length: BANDS }, () => 0)
    for (let part = 0; part < 3; part += 1) {
      const at = lead + (slice + part / 3) * sliceSeconds
      energiesAt(samples, Math.floor(at * rate)).forEach((energy, i) => {
        const hertz = (i * rate) / WINDOW
        // Three of them to an octave, from 100 Hz on.
        const band = Math.floor(Math.log2(hertz / 100) * 3)
        if (band >= 0 && band < BANDS) bands[band] += energy * earAt(hertz) ** 2
      })
    }
    print.push(...bands.map((energy) => energy ** 0.3))
  }
  const long = Math.hypot(...print) || 1
  return print.map((one) => one / long)
}
