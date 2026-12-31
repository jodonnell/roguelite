import { afterEach, beforeEach } from "vitest"
import { mayTakeLong } from "./longFiles"

/*
 * Holds each unit test to so much time, so that all of them stay quick. Only the time
 * of the processor counts: a busy computer makes no test fail.
 */

const MOST_SECONDS = 5
/** For those in `longFiles.ts`. */
const MOST_IF_LONG = 60

/** The time that this file has had a processor for. */
const secondsNow = () => {
  const { user, system } = process.threadCpuUsage()
  return (user + system) / 1e6
}

let began = 0
beforeEach(() => {
  began = secondsNow()
})

afterEach(({ task }) => {
  // Then somebody asked for more than usual.
  if (process.env.SOAK) return
  const took = secondsNow() - began
  const isLong = mayTakeLong(task.file.filepath)
  const most = isLong ? MOST_IF_LONG : MOST_SECONDS
  if (took <= most) return
  throw new Error(
    `This test took ${took.toFixed(1)} seconds of a processor, and may take ${most}. ` +
      "Let it do less: fewer steps, seeds or rooms, or begin right before what it is about." +
      (isLong
        ? ""
        : " If it can't, and finds what no quick test does, add its file to test/setup/longFiles.ts."),
  )
})
