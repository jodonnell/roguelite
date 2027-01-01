/**
 * The files that may take long, and about how many seconds of a processor each takes.
 * They are begun first, and dealt out evenly between the machines at GitHub. In all
 * others `limit.ts` holds each test to a few seconds.
 *
 * Add one only for tests that find what no quick one does.
 */
const LONG_FILES: Readonly<Record<string, number>> = {
  "test/sim/foes/duetBot.test.ts": 11,
  "test/sim/foes/duetHarder1.test.ts": 14,
  "test/sim/foes/duetHarder2.test.ts": 12,
  "test/sim/foes/hundredwightBot1.test.ts": 26,
  "test/sim/foes/hundredwightBot2.test.ts": 17,
  "test/sim/foes/stenotaphBot1.test.ts": 35,
  "test/sim/foes/stenotaphBot2.test.ts": 29,
  "test/sim/hidden/leave.test.ts": 7,
  "test/sim/quirks/castle/first.test.ts": 39,
  "test/sim/quirks/castle/fourth.test.ts": 27,
  "test/sim/quirks/castle/second.test.ts": 44,
  "test/sim/quirks/castle/third.test.ts": 22,
  "test/sim/rooms/rooms1.test.ts": 8,
  "test/sim/rooms/rooms2.test.ts": 6,
  "test/sim/rooms/rooms3.test.ts": 7,
  "test/sim/rooms/rooms4.test.ts": 7,
  "test/sim/rooms/unhurt1.test.ts": 23,
  "test/sim/rooms/unhurt2.test.ts": 31,
  "test/sim/rooms/unhurt3.test.ts": 28,
  "test/sim/rooms/unhurt4.test.ts": 17,
  "test/draw/glass/room.test.ts": 10,
  "test/tester/everyDoor1.test.ts": 8,
  "test/tester/everyDoor2.test.ts": 9,
  "test/tester/everyDoor3.test.ts": 12,
  "test/tester/furnished.test.ts": 12,
  "test/tester/soak1.test.ts": 17,
  "test/tester/soak2.test.ts": 14,
  "test/tester/soak3.test.ts": 13,
}

/** These have many tests, or much to get ready, but each test has to be quick there. */
const FULL_FILES: Readonly<Record<string, number>> = {
  "test/draw/pages/plates.test.ts": 5,
  "test/draw/reach.test.ts": 15,
  "test/sim/everySlant.test.ts": 12,
  "test/sim/finds/absurd.test.ts": 13,
  "test/sim/knacks/siege.test.ts": 8,
  "test/sim/secrets/lay.test.ts": 10,
}

/** What one of the others takes. */
const PLAIN_SECONDS = 0.4

const secondsIn = (files: Readonly<Record<string, number>>, file: string) =>
  Object.entries(files).find(([name]) => file.endsWith(`/${name}`))?.[1]

export const longFiles = Object.keys(LONG_FILES)
export const mayTakeLong = (file: string) =>
  secondsIn(LONG_FILES, file) !== undefined
export const secondsOf = (file: string) =>
  secondsIn(LONG_FILES, file) ?? secondsIn(FULL_FILES, file) ?? PLAIN_SECONDS
