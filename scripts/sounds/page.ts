import type { Cue } from "@/src/sound/cues"
import { createConductor } from "@/src/sound/music/conductor"
import { comesFirst } from "@/src/sound/first"
import { createOutput, makeWay, synthAt, turnTo } from "@/src/sound/output"
import { playCue } from "@/src/sound/play"
import { type Entry, readBook } from "./book"
import { type Heard, measure, soundPrint } from "./measure"

/*
 * Renders sounds without a speaker, as the game would let them out, and measures them.
 * It is driven by `scripts/sounds.mjs`.
 */

const RATE = 44_100
/** How it is turned up when the game is played for the first time. */
const FIRST_VOLUME = { all: 8, music: 8, sounds: 10 }
const TURN_SECONDS = 0.05

type Moment = Readonly<{ at: number; cue: Cue }>

/** What comes out of the game if these are heard at these times. */
const render = async (
  moments: readonly Moment[],
  seconds: number,
  hasMusic = false,
): Promise<AudioBuffer> => {
  const context = new OfflineAudioContext(2, seconds * RATE, RATE)
  const output = createOutput(context)
  turnTo(output, {
    levels: hasMusic ? FIRST_VOLUME : { ...FIRST_VOLUME, music: 0 },
    isMuted: false,
  })
  // It takes a moment to be turned up.
  for (const { at, cue } of moments) {
    const place = { isFirst: comesFirst(cue) }
    const synth = synthAt(context, output, cue.side, place)
    playCue({ ...synth, at: at + LEAD }, cue)
    if (cue.type === "heroHurt") makeWay(output, at + LEAD)
  }
  if (hasMusic) {
    const conductor = createConductor(context, output.music)
    for (let at = 0; at < seconds; at += TURN_SECONDS) {
      void context.suspend(at).then(() => {
        conductor.play({ piece: "castle", feeling: 1 })
        void context.resume()
      })
    }
  }
  return context.startRendering()
}
/** Silence before each sound. */
const LEAD = 0.25

const toSamples = (buffer: AudioBuffer) =>
  Array.from({ length: 2 }, (_, side) => buffer.getChannelData(side))

/** As the samples of a file, 16 bits each and both sides by turns. */
const toText = (buffer: AudioBuffer): string => {
  const [left, right] = toSamples(buffer)
  const bytes = new Uint8Array(left.length * 4)
  const view = new DataView(bytes.buffer)
  left.forEach((sample, i) => {
    view.setInt16(i * 4, Math.max(-1, Math.min(1, sample)) * 32_767, true)
    view.setInt16(i * 4 + 2, Math.max(-1, Math.min(1, right[i])) * 32_767, true)
  })
  let text = ""
  for (let i = 0; i < bytes.length; i += 32_768) {
    text += String.fromCharCode(...bytes.subarray(i, i + 32_768))
  }
  return btoa(text)
}

const book = readBook()
const LONGEST = 4
const SHORT = 1.6

const api = {
  groups: () =>
    Object.entries(book).map(([group, entries]) => ({
      group,
      names: entries.map(({ name }) => name),
    })),
  /** Measures every sound of a group by itself, a few times over. */
  async measureGroup(group: string, times: number, share: number, of: number) {
    const heard: (Heard & { name: string; print: number[]; spread: number })[] =
      []
    for (const { name, cue } of book[group].filter(
      (_, i) => i % of === share,
    )) {
      const all: Heard[] = []
      let print: number[] = []
      for (let i = 0; i < times; i += 1) {
        let samples = toSamples(await render([{ at: 0, cue }], SHORT))
        let one = measure(samples, RATE, LEAD)
        // Few are so long that they have to be made again, up to their end.
        if (one.length > SHORT - LEAD - 0.2) {
          samples = toSamples(await render([{ at: 0, cue }], LONGEST))
          one = measure(samples, RATE, LEAD)
        }
        all.push(one)
        if (i === 0) print = soundPrint(samples[0], RATE, LEAD)
      }
      const louds = all.map(({ loud }) => loud).sort((a, b) => a - b)
      const middle =
        all.find(({ loud }) => loud === louds[times >> 1]) ?? all[0]
      const spread = louds[louds.length - 1] - louds[0]
      heard.push({ name, ...middle, spread, print })
    }
    return heard
  },
  /** One after the other, and when each begins. */
  async renderRow(entries: readonly Entry[], gap: number) {
    let at = 0
    const moments: Moment[] = []
    const starts: { name: string; at: number }[] = []
    for (const { name, cue } of entries) {
      const alone = await render([{ at: 0, cue }], LONGEST)
      const { length } = measure(toSamples(alone), RATE, LEAD)
      moments.push({ at, cue })
      starts.push({ name, at: at + LEAD })
      at += Math.min(LONGEST, length) + gap
    }
    const buffer = await render(moments, at + 0.5)
    return { data: toText(buffer), starts, seconds: at + 0.5 }
  },
  renderGroup(group: string, gap = 0.35) {
    return this.renderRow(book[group], gap)
  },
  /** Any of the book, by group and name, at these times. */
  async renderScene(
    scene: readonly (readonly [number, string, string])[],
    seconds: number,
    hasMusic: boolean,
  ) {
    const moments = scene.map(([at, group, name]) => {
      const found = book[group].find((one) => one.name === name)
      if (!found) throw new Error(`There is no ${name} in ${group}`)
      return { at, cue: found.cue }
    })
    const buffer = await render(moments, seconds, hasMusic)
    return { data: toText(buffer), ...measure(toSamples(buffer), RATE, LEAD) }
  },
}
export type SoundPage = typeof api
Object.assign(globalThis, { sounds: api })
