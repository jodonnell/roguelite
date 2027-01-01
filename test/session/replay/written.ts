import { expect } from "vitest"
import { NO_BUTTONS } from "@/src/session/buttons"
import type { Screen } from "@/src/session/game"
import { checksumOf } from "@/src/session/replay/checksum"
import { createPlayer } from "@/src/session/replay/play"
import { createRecorder } from "@/src/session/replay/recorder"
import type { Replay } from "@/src/session/replay/replay"
import { onward } from "@/src/sim/descent"
import type { Input } from "@/src/sim/input"
import { createLegacy } from "@/src/sim/legacy"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"

type Options = Parameters<typeof startRun>[0]
type Hands = (run: Run) => Partial<Input>

/** A recorder that keeps what it was given last of each run. */
export const record = (onKeep?: () => void) => {
  const kept = new Map<number, Replay>()
  let time = 1000
  const recorder = createRecorder({
    version: "abc",
    now: () => (time += 1),
    keep(replay) {
      onKeep?.()
      kept.set(replay.at, replay)
    },
  })
  return { recorder, all: () => [...kept.values()] }
}

/** Plays and writes down a run as the game does, with these hands. */
export const playWritten = (
  begun: Options | Run,
  handsOf: (run: Run) => Hands,
  steps: number,
) => {
  const { recorder, all } = record()
  let run = "hero" in begun ? begun : recorder.starts(begun, startRun)
  const screen: Screen = { name: "run", run, isPaused: false, bought: [] }
  const legacy = createLegacy(1)
  recorder.sees(screen, legacy)
  let hands = handsOf(run)
  const sums: string[] = []
  for (let i = 0; i < steps; i += 1) {
    const buttons = { ...NO_BUTTONS, ...hands(run) }
    recorder.steps(run, buttons, 0)
    stepRun(run, buttons, 0)
    recorder.stepped(run)
    sums.push(checksumOf(run))
    const next = onward(run)
    if (next !== run) {
      run = next
      screen.run = next
      hands = handsOf(run)
    }
  }
  recorder.flush()
  const [replay] = all()
  return { run, sums, replay }
}

/** What a file makes of it. */
export const throughFile = (replay: Replay): Replay =>
  JSON.parse(JSON.stringify(replay))

/** Plays it again, and compares it with the first time after every step. */
export const expectSame = ({
  run,
  sums,
  replay,
}: ReturnType<typeof playWritten>) => {
  const player = createPlayer(throughFile(replay))
  let astray: number | null = null
  while (
    player.play((now) => {
      if (checksumOf(now) !== sums[player.step - 1]) astray ??= player.step
    })
  );
  expect(astray).toBe(null)
  expect(player.step).toBe(sums.length)
  expect(player.strayed).toBe(null)
  // A JSON leaves out what is missing, on both sides.
  expect(JSON.stringify(player.run) === JSON.stringify(run)).toBe(true)
}
