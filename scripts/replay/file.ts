import {
  FORM,
  type Replay,
  type ReplayFile,
} from "../../src/session/replay/replay.ts"

/** Longer than a day of playing without a break. */
const MOST_STEPS = 60 * 60 * 60 * 24

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)
const isCount = (value: unknown, most: number): value is number =>
  Number.isInteger(value) && Number(value) >= 0 && Number(value) <= most

const isReplay = (value: unknown): value is Replay =>
  isObject(value) &&
  value.form === FORM &&
  isCount(value.at, Number.MAX_SAFE_INTEGER) &&
  isCount(value.length, MOST_STEPS) &&
  typeof value.version === "string" &&
  typeof value.tape === "string" &&
  typeof value.lastSum === "string" &&
  isCount(value.sumEvery, MOST_STEPS) &&
  [value.keys, value.changes, value.sums, value.pauses].every(Array.isArray) &&
  [value.before, value.after].every(Array.isArray) &&
  isObject(value.start) &&
  isObject(value.result)

/** The runs in a file, or null if it is another kind of file. */
export const readRuns = (text: string): readonly Replay[] | null => {
  try {
    const file: unknown = JSON.parse(text)
    if (!isObject(file) || file.form !== FORM) return null
    const { runs } = file as Partial<ReplayFile>
    return Array.isArray(runs) && runs.every(isReplay) ? runs : null
  } catch {
    return null
  }
}
