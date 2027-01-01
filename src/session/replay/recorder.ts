import { roomsSeen } from "@/src/sim/entrance"
import type { Hero } from "@/src/sim/hero"
import { type Help, NO_HELP } from "@/src/sim/help"
import { type Input, NO_INPUT } from "@/src/sim/input"
import type { Legacy } from "@/src/sim/legacy"
import type { startRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { writeDown } from "@/src/sim/writeDown"
import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import type { Screen } from "@/src/session/game"
import { checksumOf } from "./checksum"
import { createTape, packStep } from "./pack"
import { createPageNotes } from "./pageNotes"
import { toPlain } from "./plain"
import { FORM, type PageNote, type Replay } from "./replay"

/*
 * Writes down each run as it is played. The game tells it what it does, and it changes
 * nothing. Whatever goes wrong in here, the game goes on.
 */

type Options = Parameters<typeof startRun>[0]

export type Recorder = Readonly<{
  /** Called with all that a run is made from, before it is made, and with the run. */
  starts: (options: Options, start: (options: Options) => Run) => Run
  /** Called right before each step of a run, and right after it. */
  steps: (run: Run, buttons: Buttons, aim: Hero["aim"]) => void
  stepped: (run: Run) => void
  /** Called after each step of the game, whatever is shown. */
  sees: (screen: Screen, legacy: Legacy) => void
  /** Hands over what there is by now, as the page may be closed. */
  flush: () => void
}>

type RecorderOptions = Readonly<{
  version: string
  now: () => number
  /** Gets a run again and again while it is played, and once more at its end. */
  keep: (replay: Replay) => void
}>

const KEYS = Object.keys(NO_BUTTONS)
/** In steps. */
const SUM_EVERY = 300
const KEEP_EVERY = 1200

type Seen = {
  help: Help
  held: Input
  offer: Run["finds"]["offer"]
  card: number | undefined
  talk: Run["folk"]["talk"]
  answer: number | undefined
}

const isSameHelp = (a: Help, b: Help) => a.harm === b.harm && a.pace === b.pace
const isAnyHeld = (held: Input) => Object.values(held).some(Boolean)

const resultOf = (run: Run): Replay["result"] => {
  const { felledBy, heir } = run
  return {
    ending: run.ending,
    hero: heir.hero,
    quirk: heir.quirk,
    part: run.part,
    rooms: run.seenBefore + roomsSeen(run),
    gold: run.gold,
    felledBy: felledBy && ("kind" in felledBy ? felledBy.kind : felledBy.type),
  }
}

/** The writing of one run. */
const createRecord = (
  start: Replay["start"],
  about: Pick<Replay, "at" | "version" | "day" | "debug" | "before">,
  first: Run,
) => {
  const tape = createTape()
  const changes: Replay["changes"][number][] = []
  const sums: string[] = []
  const pauses: [number, number][] = []
  let run = first
  let length = 0
  let isPaused = false
  /**
   * The checksum after the last step of all. It is asked for right after that, as the
   * family then takes what the run has on it, and may change it.
   */
  let endSum: string | null = null
  /** How all was that may be changed from outside between two steps. */
  const seen: Seen = {
    // One that was kept has these in it. Otherwise it began without any.
    help: "run" in start ? first.help : NO_HELP,
    held: "run" in start ? first.hero.held : NO_INPUT,
    offer: null,
    card: undefined,
    talk: null,
    answer: undefined,
  }

  return {
    get length() {
      return length
    },
    steps(now: Run, buttons: Buttons, aim: Hero["aim"]) {
      const { offer } = now.finds
      const { talk } = now.folk
      const isNewHelp = !isSameHelp(now.help, seen.help)
      const isHeld =
        length === 0 && now.hero.held !== seen.held && isAnyHeld(now.hero.held)
      const isOtherCard = offer === seen.offer && offer?.chosen !== seen.card
      const isOtherAnswer = talk === seen.talk && talk?.chosen !== seen.answer
      if (isNewHelp || isHeld || isOtherCard || isOtherAnswer) {
        changes.push([
          length,
          {
            ...(isNewHelp && { help: { ...now.help } }),
            ...(isHeld && { held: { ...now.hero.held } }),
            ...(isOtherCard && { card: offer?.chosen }),
            ...(isOtherAnswer && { answer: talk?.chosen }),
          },
        ])
      }
      tape.add(packStep(KEYS, buttons, aim))
      length += 1
    },
    stepped(now: Run) {
      run = now
      seen.help = now.help
      seen.offer = now.finds.offer
      seen.card = now.finds.offer?.chosen
      seen.talk = now.folk.talk
      seen.answer = now.folk.talk?.chosen
      if (length % SUM_EVERY === 0) sums.push(checksumOf(now))
      endSum = now.ending ? checksumOf(now) : null
    },
    pause(isNow: boolean) {
      if (isNow && !isPaused) pauses.push([length, 0])
      if (isNow) pauses[pauses.length - 1][1] += 1
      isPaused = isNow
    },
    write: (after: readonly PageNote[]): Replay => ({
      form: FORM,
      ...about,
      start,
      keys: KEYS,
      tape: tape.text(),
      length,
      changes: [...changes],
      sumEvery: SUM_EVERY,
      sums: [...sums],
      lastSum: endSum ?? checksumOf(run),
      pauses: pauses.map(([step, steps]) => [step, steps] as const),
      after,
      result: resultOf(run),
    }),
  }
}

export const createRecorder = ({
  version,
  now,
  keep,
}: RecorderOptions): Recorder => {
  const starts = new WeakMap<Run, unknown>()
  const pages = createPageNotes()
  let record: ReturnType<typeof createRecord> | null = null
  /** The screen that the run is on. It stays the same from part to part. */
  let onScreen: Screen | null = null
  /** The run that was over last, as the pages after it belong to it. */
  let over: Replay | null = null
  let isBroken = false

  const begin = (screen: Extract<Screen, { name: "run" }>) => {
    const { run, day, debug } = screen
    const options = starts.get(run)
    const start = options ? { options } : { run: writeDown(run) }
    record = createRecord(
      start,
      {
        at: now(),
        version,
        ...(day && { day }),
        ...(debug && { debug }),
        before: pages.take(),
      },
      run,
    )
    over = null
    onScreen = screen
  }
  const handOver = () => {
    if (record && record.length > 0) keep(record.write([]))
    else if (over) keep({ ...over, after: pages.soFar() })
  }
  const finish = () => {
    if (record && record.length > 0) {
      over = record.write([])
      keep(over)
    }
    record = null
    onScreen = null
  }
  /** Nobody should lose a run because it could not be written down. */
  const attempt = (write: () => void) => {
    if (isBroken) return
    try {
      write()
    } catch (error) {
      isBroken = true
      console.warn("This run isn't written down any more:", error)
    }
  }

  return {
    starts(options, start) {
      let plain: unknown = null
      // Before, as some of it may change while the run goes on.
      attempt(() => {
        plain = toPlain(options)
      })
      const run = start(options)
      if (plain) starts.set(run, plain)
      return run
    },
    steps: (run, buttons, aim) =>
      attempt(() => record?.steps(run, buttons, aim)),
    stepped: (run) =>
      attempt(() => {
        record?.stepped(run)
        if (record && record.length % KEEP_EVERY === 0) handOver()
      }),
    sees(screen, legacy) {
      if (screen.name === "run") {
        if (screen !== onScreen) {
          isBroken = false
          attempt(() => {
            finish()
            pages.leave(legacy)
            begin(screen)
          })
        }
        attempt(() => record?.pause(screen.isPaused))
        return
      }
      attempt(() => {
        if (record) finish()
        if (pages.sees(screen, legacy) && over) handOver()
      })
    },
    flush: () => attempt(handOver),
  }
}
