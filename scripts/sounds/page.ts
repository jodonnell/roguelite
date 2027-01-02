import type { Cue } from "@/src/sound/cues"
import { createConductor } from "@/src/sound/music/conductor"
import { draw, seedRandom } from "@/src/sim/random"
import { rankOf } from "@/src/sound/first"
import { createOutput, makeWay, synthAt, turnTo } from "@/src/sound/output"
import { playCue } from "@/src/sound/play"
import { createStrings } from "@/src/sound/strings"
import { apart, measureArea, tellArea } from "./areas"
import { readBook } from "./book"
import { type Heard, measure, soundPrint } from "./measure"
import { pieceNames, renderPiece } from "./pieces"
import { findDrowned } from "./drowned"
import { PARTS_GAIN, renderTold, TOLD_LEAD } from "./played"
import type { Told } from "./playing"
import { renderTale, taleNames } from "./tales"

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
    const place = { rank: rankOf(cue) }
    const synth = synthAt(context, output, cue.side, place)
    playCue({ ...synth, at: at + LEAD }, cue)
    if (cue.type === "heroHurt") makeWay(output, at + LEAD)
  }
  if (hasMusic) {
    const strings = await createStrings(context)
    const conductor = createConductor(context, strings, output.music)
    for (let at = 0; at < seconds; at += TURN_SECONDS) {
      void context.suspend(at).then(() => {
        conductor.play({ piece: "castle", part: 0, weight: 1, color: 1 })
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

/** As the samples of a file, 16 bits each. */
const toText = (samples: Float32Array): string => {
  const view = new DataView(new ArrayBuffer(samples.length * 2))
  samples.forEach((sample, i) => {
    view.setInt16(i * 2, Math.max(-1, Math.min(1, sample)) * 32_767, true)
  })
  const bytes = new Uint8Array(view.buffer)
  let text = ""
  for (let i = 0; i < bytes.length; i += 32_768) {
    text += String.fromCharCode(...bytes.subarray(i, i + 32_768))
  }
  return btoa(text)
}

/** The same chances each time, so that two ways to mix a fight can be compared. */
let random: number | null = null
const byChance = Math.random
Math.random = () => {
  if (random === null) return byChance()
  const keeper = { random }
  const drawn = draw(keeper, 2 ** 20) / 2 ** 20
  random = keeper.random
  return drawn
}

const book = readBook()
const LONGEST = 4
const SHORT = 1.6
/** Hits are over sooner than all else, and differ in how they begin. */
const HIT_SLICE_SECONDS = 0.025

/** One sound by itself, up to its end. */
const alone = async (cue: Cue) => {
  const samples = toSamples(await render([{ at: 0, cue }], SHORT))
  const heard = measure(samples, RATE, LEAD)
  if (heard.length < SHORT - LEAD - 0.2) return { samples, ...heard }
  // Few are so long that they have to be made again.
  const all = toSamples(await render([{ at: 0, cue }], LONGEST))
  return { samples: all, ...measure(all, RATE, LEAD) }
}

const api = {
  tales: taleNames,
  /** A minute of the game, for the left and the right ear. */
  renderTale: async (...tale: Parameters<typeof renderTale>) =>
    (await renderTale(...tale)).map(toText),
  pieces: pieceNames,
  /** A piece of music as it is written, from start to end. */
  renderPiece: async (name: string) => (await renderPiece(name)).map(toText),
  /** What one hears while somebody plays. */
  renderTold: async (...told: Parameters<typeof renderTold>) =>
    (await renderTold(...told)).map(toText),
  /** An area while nobody fights: what is heard of it, and what can be told of that. */
  async renderArea(...area: Parameters<typeof tellArea>) {
    random = seedRandom(area[0] + 1)
    const sides = await renderTold(tellArea(...area))
    return { sides: sides.map(toText), ...measureArea(sides, RATE) }
  },
  apart,
  /** A fight for both ears, and what was drowned in it. */
  async measureFight(told: readonly Told[]) {
    random = seedRandom(1)
    const [left, right, ...parts] = await renderTold(told, "apart")
    const both = new Float32Array(left.length * 2)
    left.forEach((sample, i) => both.set([sample, right[i]], i * 2))
    const mix = left.map((sample, i) => (sample + right[i]) / 2)
    const all = [mix, ...parts]
    const heard = findDrowned(told, all, RATE, TOLD_LEAD, PARTS_GAIN)
    return { both: toText(both), ...heard }
  },
  async measureCue(cue: Cue) {
    random = seedRandom(1)
    const { samples, ...heard } = await alone(cue)
    const until = Math.ceil((LEAD + heard.length + 0.1) * RATE)
    const cut = samples[0].slice(LEAD * RATE * 0.9, until)
    return { data: toText(cut), ...heard }
  },
  groups: () =>
    Object.entries(book).map(([group, entries]) => ({
      group,
      names: entries.map(({ name }) => name),
    })),
  /** Measures every sound of a group by itself, a few times over. */
  async measureGroup(group: string, times: number, share: number, of: number) {
    const heard: (Heard & { name: string; print: number[]; spread: number })[] =
      []
    const slices = group === "hits" ? HIT_SLICE_SECONDS : undefined
    for (const { name, cue } of book[group].filter(
      (_, i) => i % of === share,
    )) {
      const all: Heard[] = []
      let print: number[] = []
      for (let i = 0; i < times; i += 1) {
        const { samples, ...one } = await alone(cue)
        all.push(one)
        if (i === 0) print = soundPrint(samples[0], RATE, LEAD, slices)
      }
      const louds = all.map(({ loud }) => loud).sort((a, b) => a - b)
      const middle =
        all.find(({ loud }) => loud === louds[times >> 1]) ?? all[0]
      const spread = louds[louds.length - 1] - louds[0]
      heard.push({ name, ...middle, spread, print })
    }
    return heard
  },
  /** All of a group, one after the other, and when each begins. */
  async renderGroup(group: string, gap = 0.35) {
    let at = 0
    const starts: { name: string; at: number }[] = []
    const parts: Float32Array[] = []
    for (const { name, cue } of book[group]) {
      const { samples, length } = await alone(cue)
      starts.push({ name, at: at + LEAD })
      const count = Math.round((LEAD + length + gap) * RATE)
      const part = new Float32Array(count)
      // Both sides are the same, as each of them is in the middle.
      part.set(samples[0].subarray(0, count))
      parts.push(part)
      at += count / RATE
    }
    return { data: parts.map(toText), starts, seconds: at }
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
    const samples = toSamples(buffer)
    return { data: [toText(samples[0])], ...measure(samples, RATE, LEAD) }
  },
}
export type SoundPage = typeof api
Object.assign(globalThis, { sounds: api })
