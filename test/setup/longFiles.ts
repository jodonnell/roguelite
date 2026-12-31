/**
 * The files that may take long, and about how many seconds of a processor each takes.
 * They are begun first, and dealt out evenly between the machines at GitHub. In all
 * others `limit.ts` holds each test to a few seconds.
 *
 * Add one only for tests that find what no quick one does.
 */
const LONG_FILES: Readonly<Record<string, number>> = {
  "test/sim/foes/duetBot.test.ts": 11,
  "test/sim/foes/duetHarder1.test.ts": 22,
  "test/sim/foes/duetHarder2.test.ts": 18,
  "test/sim/foes/hundredwightBot1.test.ts": 12,
  "test/sim/foes/hundredwightBot2.test.ts": 8,
  "test/sim/foes/stenotaphBot.test.ts": 20,
  "test/sim/hidden/leave.test.ts": 14,
  "test/sim/knacks/siege.test.ts": 25,
  "test/sim/quirks/castle/first.test.ts": 27,
  "test/sim/quirks/castle/fourth.test.ts": 18,
  "test/sim/quirks/castle/second.test.ts": 21,
  "test/sim/quirks/castle/third.test.ts": 22,
  "test/sim/rooms/rooms1.test.ts": 9,
  "test/sim/rooms/rooms2.test.ts": 8,
  "test/sim/rooms/rooms3.test.ts": 9,
  "test/sim/rooms/rooms4.test.ts": 11,
  "test/sim/rooms/unhurt1.test.ts": 13,
  "test/sim/rooms/unhurt2.test.ts": 14,
  "test/sim/rooms/unhurt3.test.ts": 14,
  "test/sim/rooms/unhurt4.test.ts": 11,
  "test/draw/glass/room.test.ts": 8,
  "test/tester/everyDoor1.test.ts": 9,
  "test/tester/everyDoor2.test.ts": 11,
  "test/tester/everyDoor3.test.ts": 10,
  "test/tester/furnished.test.ts": 10,
  "test/tester/soak1.test.ts": 13,
  "test/tester/soak2.test.ts": 13,
  "test/tester/soak3.test.ts": 13,
}

/** These have many tests, or much to get ready, but each test has to be quick there. */
const FULL_FILES: Readonly<Record<string, number>> = {
  "test/draw/pages/plates.test.ts": 6,
  "test/draw/reach.test.ts": 10,
  "test/sim/everySlant.test.ts": 9,
  "test/sim/finds/absurd.test.ts": 9,
  "test/sim/secrets/lay.test.ts": 4,
}

/** What one of the others takes. */
const PLAIN_SECONDS = 0.4

const secondsIn = (files: Readonly<Record<string, number>>, file: string) =>
  Object.entries(files).find(([name]) => file.endsWith(`/${name}`))?.[1]

export const mayTakeLong = (file: string) =>
  secondsIn(LONG_FILES, file) !== undefined
export const secondsOf = (file: string) =>
  secondsIn(LONG_FILES, file) ?? secondsIn(FULL_FILES, file) ?? PLAIN_SECONDS
