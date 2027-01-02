import type { Cue } from "@/src/sound/cues"
import { rankOf } from "@/src/sound/first"
import { createConductor } from "@/src/sound/music/conductor"
import type { Hunted } from "@/src/sound/music/hunted"
import { type LordPiece, lordPieces } from "@/src/sound/music/lords"
import type { Score } from "@/src/sound/music/score"
import { createOutput, synthAt, turnTo } from "@/src/sound/output"
import { playCue } from "@/src/sound/play"
import { createStrings } from "@/src/sound/strings"

/*
 * A minute of the game each, as it is heard: what the music is told from second to second,
 * and what else sounds meanwhile. The first seconds of the piece can be left out.
 */

type Tale = Readonly<{
  seconds: number
  /** The music has gone on for so long before one begins to listen. */
  skips: number
  scoreAt: (second: number) => Score
  cues: readonly (readonly [second: number, cue: Cue])[]
}>

/** From these seconds on, what the hunter does, and how much a fight weighs. */
type Story = readonly (readonly [
  second: number,
  hunted: Hunted,
  weight: number,
])[]

const told =
  (piece: Score["piece"], story: Story) =>
  (second: number): Score => {
    const [, hunted, weight] =
      story.findLast(([from]) => from <= second) ?? story[0]
    return { piece, part: 0, weight, color: 0.6, hunted }
  }

const NOTHING: Hunted = { looms: 0, hunts: 0 }
const HUNT: Story = [
  [0, NOTHING, 0],
  [4, { looms: 0.7, hunts: 0 }, 0],
  [18, { looms: 1, hunts: 0.3 }, 0],
  [25, { looms: 1, hunts: 0.6 }, 0],
  [30, { looms: 1, hunts: 0.9 }, 0],
  [34, { looms: 1, hunts: 1 }, 1],
  [47, NOTHING, 0],
]
type What = Extract<Cue, { type: "hunter" }>["what"]
const does = (what: What): Cue => ({
  type: "hunter",
  what,
  x: 0,
  y: 0,
  side: 0,
})
const nears = (near: number, side: number): Cue => ({
  type: "hunterNears",
  near,
  side,
})
const HEARD: Tale["cues"] = [
  [8, nears(0.25, 0.8)],
  [14, nears(0.3, 0.8)],
  [18, does("calls")],
  [22, nears(0.4, 0.8)],
  [25, does("nears")],
  [27, nears(0.6, 0.8)],
  [29, nears(0.75, 0.8)],
  [30.6, nears(0.85, 0.8)],
  [32, nears(0.95, 0.8)],
  [34, does("comes")],
  [47, does("loses")],
]
const basket = (what: string): Cue => ({
  type: "furniture",
  piece: "washBasket",
  what,
  id: 0,
  x: 0,
  y: 0,
  side: 0,
})

const tells = (what: Extract<Cue, { type: "revenge" }>["what"]): Cue => ({
  type: "revenge",
  what,
  x: 0,
  y: 0,
  side: 0,
})

/** A whole fight to one of the two pieces: so long in each part, and then it is won. */
const PARTS = [44, 38, 52]
const WON_SECONDS = 17
const fightTo = (piece: LordPiece): Tale => ({
  seconds: PARTS.reduce((sum, one) => sum + one, WON_SECONDS),
  skips: 0,
  scoreAt(second) {
    const ends = PARTS.map((_, i) =>
      PARTS.slice(0, i + 1).reduce((sum, one) => sum + one),
    )
    const part = ends.findIndex((end) => second < end)
    const own = { weight: 0, color: 1 }
    if (part >= 0) return { ...own, piece, part }
    return { ...own, piece: "castle", part: 0, closes: true, isStill: true }
  },
  cues: [],
})
const EACH_SECONDS = 15
const allLords = Object.keys(lordPieces) as LordPiece[]

const TALES = {
  undertow: fightTo("bridegone"),
  pendulum: fightTo("tollcrab"),
  /** The first seconds of the fight with each lord, one after the other. */
  colors: {
    seconds: EACH_SECONDS * allLords.length,
    skips: 0,
    scoreAt: (second) => ({
      piece: allLords[Math.max(0, Math.floor(second / EACH_SECONDS))],
      part: 0,
      weight: 0,
      color: 1,
    }),
    cues: [],
  },
  /** A lord is there: somebody is avenged, and later somebody is hit again. */
  revenge: {
    seconds: 24,
    skips: 12,
    scoreAt: told("tollcrab", [[0, NOTHING, 0.65]]),
    cues: [
      [8, tells("avenged")],
      [16, tells("pleased")],
    ],
  },
  /** Three who play close by, and then the hunter. */
  hunted: {
    seconds: 62,
    skips: 54,
    scoreAt: told("castle", HUNT),
    cues: HEARD,
  },
  /** The same under the many who play nearer to the boss. */
  "hunted-deeper": {
    seconds: 62,
    skips: 88,
    scoreAt: told("deeper", HUNT),
    cues: HEARD,
  },
  /** The basket rings four times, and goes up. */
  "came-home": {
    seconds: 40,
    skips: 54,
    scoreAt: (second) =>
      second < 8
        ? told("castle", [[0, NOTHING, 0]])(second)
        : second < 11.6
          ? { piece: "cameHome", part: 0, weight: 0, color: 1, isStill: true }
          : { piece: "cameHome", part: 0, weight: 0, color: 1 },
    cues: [
      [8, basket("takes")],
      ...[0, 1, 2, 3].map(
        (ring) => [8.4 + (ring * 56) / 60, basket("rings")] as const,
      ),
      [11.6, basket("hoists")],
    ],
  },
} as const satisfies Readonly<Record<string, Tale>>

const RATE = 44_100
/** How it is turned up when the game is played for the first time. */
const levels = { all: 8, music: 8, sounds: 10 }
const TURN_SECONDS = 0.05
const ECHO_SECONDS = 5

export const taleNames = () => Object.keys(TALES)

/**
 * Makes one of them, for both ears. Of `only` the hunter's strings, or only the others,
 * nothing else is heard, so that they can be measured.
 */
export const renderTale = async (
  name: string,
  only?: "hunter" | "others",
): Promise<Float32Array[]> => {
  const { seconds, skips, scoreAt, cues }: Tale =
    TALES[name as keyof typeof TALES]
  const all = skips + seconds
  const context = new OfflineAudioContext(2, all * RATE, RATE)
  const output = createOutput(context)
  turnTo(output, { levels, isMuted: false })
  for (const [at, cue] of only ? [] : cues) {
    const synth = synthAt(context, output, cue.side, { rank: rankOf(cue) })
    playCue({ ...synth, at: skips + at }, cue)
  }
  const strings = await createStrings(context)
  const isTold = (line: string) =>
    !only || line.startsWith("hunter") === (only === "hunter")
  const tell: typeof strings.tell = (told) => {
    if (!("line" in told)) strings.tell(told)
    else {
      // What is over before anybody listens would only take its time.
      const { at, seconds: long } = told.note
      const isHeard = at + long > skips - ECHO_SECONDS
      if (isHeard && isTold(told.line)) strings.tell(told)
    }
  }
  const conductor = createConductor(context, { ...strings, tell }, output.music)
  for (let at = 0; at < all; at += TURN_SECONDS) {
    void context.suspend(at).then(() => {
      conductor.play(scoreAt(at - skips))
      for (const [second, cue] of only ? [] : cues) {
        const isNow = Math.abs(skips + second - at) < TURN_SECONDS / 2
        if (isNow && cue.type === "revenge") conductor.tell(cue.what)
      }
      void context.resume()
    })
  }
  const heard = await context.startRendering()
  return [0, 1].map((side) => heard.getChannelData(side).slice(skips * RATE))
}
