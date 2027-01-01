import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { type PieceName, type Piece, pieces } from "@/src/sound/music"
import { createConductor } from "@/src/sound/music/conductor"
import type { Line } from "@/src/sound/music/written"
import type { Strings } from "@/src/sound/strings"
import type { Told as Asked } from "@/src/sound/strings/orchestra"
import type { Note } from "@/src/sound/strings/player"
import type { Played } from "./runs"

/*
 * Plays the music of whole runs for nobody, and writes down what the strings are asked
 * for. So it takes seconds, and tells where a piece is cut, where the last notes of one
 * clash with the first of the next, and how far into each piece a run gets.
 */

const TURN_STEPS = STEPS_PER_SECOND / 20
/** So long the hall goes on with what was played, loud enough to rub. */
const RINGS = 1.6
/** What stops sooner than this is cut. */
const CUT_SECONDS = 0.7
/** In which beat each piece of a place is at its highest. */
const CRESTS: Partial<Record<PieceName, number>> = {
  castle: 209,
  quietFloor: 145,
  underRoof: 150,
  overRoofs: 110,
  whereWritten: 134,
}
/** Who goes on beside any piece. */
const BESIDE = /^(hunter|weight|revenge)/

type Heard = Note & Readonly<{ line: string; beat?: number }>
type Lift = Readonly<{ at: number; lifts: number }>

/** A context in which all can be set and nothing is heard. */
const nobody = (clock: { now: number }): BaseAudioContext => {
  const thing: unknown = new Proxy(() => {}, {
    get: (_, key) =>
      key === "currentTime"
        ? clock.now
        : key === "sampleRate"
          ? 1000
          : key === "length"
            ? 0
            : key === "getChannelData"
              ? () => new Float32Array(10)
              : key === Symbol.toPrimitive
                ? () => 0
                : thing,
    set: () => true,
    apply: () => thing,
  })
  return thing as BaseAudioContext
}

/** Where each written note is, which is known by its very list of loudnesses. */
const written = new Map<unknown, { music: unknown; beat: number }>()
for (const { music } of Object.values<Piece>(pieces)) {
  for (const { notes } of Object.values<Line>(music.lines)) {
    for (const [beat, , , loud] of notes) written.set(loud, { music, beat })
  }
}

export const listenTo = ({ told }: Played) => {
  const clock = { now: 0 }
  const notes: Heard[] = []
  const lifts: Lift[] = []
  const tell = (asked: Asked) => {
    if ("lifts" in asked) {
      lifts.push(asked)
      // What was still to come is dropped.
      const left = notes.filter(({ at }) => at < asked.at)
      notes.splice(0, notes.length, ...left)
      return
    }
    notes.push({
      ...asked.note,
      line: asked.line,
      ...written.get(asked.note.loud),
    })
  }
  const context = nobody(clock)
  const groups = new Proxy({}, { get: () => context }) as Strings["groups"]
  const conductor = createConductor(
    context,
    { tell, groups },
    context as unknown as AudioNode,
  )
  told.forEach(({ score }, i) => {
    if (i % TURN_STEPS !== 0) return
    clock.now = i / STEPS_PER_SECOND
    conductor.play(score)
  })
  return { notes, lifts }
}

const loudAt = ({ at, seconds, loud, level = 1 }: Note, now: number) => {
  const place =
    Math.max(0, Math.min(1, (now - at) / seconds)) * (loud.length - 1)
  const i = Math.min(loud.length - 2, Math.floor(place))
  return (loud[i] + (loud[i + 1] - loud[i]) * (place - i)) * level
}
const halfTones = (a: number, b: number) =>
  Math.abs(Math.round(12 * Math.log2(a / b)))
/** A half tone apart, in whichever octave up to two. */
const rubs = (a: Note, b: Note) =>
  [1, 11, 13, 23].includes(halfTones(a.pitch, b.pitch))

const time = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`

/** Each time that all bows are lifted: what is cut, for how long it is still, and what rubs. */
const changesOf = (played: Played) => {
  const { notes, lifts } = listenTo(played)
  return lifts.map(({ at, lifts: seconds }) => {
    const own = notes.filter(({ line }) => !BESIDE.test(line))
    const cut = own.filter(
      (one) => one.at < at - 0.01 && one.at + one.seconds > at + 0.25,
    )
    const before = notes.filter(
      (one) => one.at < at - 0.01 && one.at + one.seconds > at - 0.3,
    )
    const next = own.filter((one) => one.at >= at)
    const first = next[0]?.at ?? Infinity
    const fades = seconds + RINGS
    const clash = next.filter(
      (one) => one.at < at + fades && before.some((was) => rubs(was, one)),
    )
    const mark = played.marks.findLast(
      ([step]) => step / STEPS_PER_SECOND <= at + 0.5,
    )
    return {
      at,
      why: `${mark?.[1]} ${(at - (mark?.[0] ?? 0) / STEPS_PER_SECOND).toFixed(1)}`,
      seconds,
      cut: cut.length,
      loud: cut.reduce((sum, one) => sum + loudAt(one, at), 0),
      still: first - at,
      clash: clash.length,
    }
  })
}

/** Which beats of each piece were heard, as from and to. */
const reachOf = (played: Played) => {
  const { notes } = listenTo(played)
  const spans: { name: PieceName; from: number; to: number; at: number }[] = []
  const names = new Map<unknown, PieceName>()
  for (const name of Object.keys(pieces) as PieceName[])
    if (!names.has(pieces[name].music)) names.set(pieces[name].music, name)
  for (const one of notes) {
    const { beat, at } = one
    const known = written.get(one.loud)
    if (beat === undefined || !known) continue
    const name = names.get(known.music)!
    const last = spans.at(-1)
    if (last?.name === name && beat >= last.to - 1 && beat < last.to + 15)
      last.to = Math.max(last.to, beat)
    else spans.push({ name, from: beat, to: beat, at })
  }
  return spans
}

export const tell = (all: readonly (readonly [string, Played])[]): string => {
  const lines: string[] = []
  const sums = { changes: 0, cuts: 0, clashes: 0, hurried: 0 }
  let [doors, crests] = [0, 0]
  for (const [name, played] of all) {
    const { told, marks, ending } = played
    lines.push(
      `\n== ${name}, ${time(told.length / STEPS_PER_SECOND)}, ${ending}`,
      marks
        .filter(([, what]) => what !== "room")
        .map(([step, what]) => `${time(step / STEPS_PER_SECOND)} ${what}`)
        .join(", "),
      "  at    after                 fades cut loud still clash",
    )
    for (const one of changesOf(played)) {
      // Parts of one piece are written to follow each other without a gap.
      if (one.cut === 0 && one.still < 0.1 && one.seconds < 1) continue
      sums.changes += 1
      if (one.loud > 0.1 && one.seconds < CUT_SECONDS) sums.cuts += 1
      if (one.clash > 0) sums.clashes += 1
      if (one.still < one.seconds + 1) sums.hurried += 1
      lines.push(
        `${time(one.at).padStart(6)} ${one.why.padEnd(22)} ${one.seconds.toFixed(1)} ${String(one.cut).padStart(4)} ${one.loud.toFixed(2)} ${one.still.toFixed(1).padStart(5)} ${one.clash}`,
      )
    }
    const reached = reachOf(played)
    doors += marks.filter(([, what]) => what === "door").length
    crests += reached.filter(({ name: piece, from, to }) => {
      const crest = CRESTS[piece] ?? Infinity
      return from <= crest && to >= crest
    }).length
    lines.push(
      reached
        .map(
          ({ name: piece, from, to, at }) =>
            `${time(at)} ${piece} ${from}-${to}`,
        )
        .join(" | "),
    )
  }
  lines.push(
    `\n${sums.changes} changes: ${sums.cuts} cut what was sounding, ${sums.clashes} clash, in ${sums.hurried} the next begins while the last still fades`,
    `Before ${doors} doors of lords a piece was at its highest ${crests} times`,
  )
  return lines.join("\n")
}
