/**
 * The files that may take long, and about how many seconds each takes at GitHub.
 * They are begun first, and dealt out evenly between the machines at GitHub. In all
 * others `limit.ts` holds each test to a few seconds.
 *
 * Add one only for tests that find what no quick one does.
 */
const LONG_FILES: Readonly<Record<string, number>> = {
  "test/bot/me.test.ts": 52,
  "test/bot/meWhenNew.test.ts": 58,
  "test/sim/foes/duetBot.test.ts": 16,
  "test/sim/foes/duetHarder1.test.ts": 35,
  "test/sim/foes/duetHarder2.test.ts": 23,
  "test/sim/foes/hundredwightBot1.test.ts": 38,
  "test/sim/foes/hundredwightBot2.test.ts": 32,
  "test/sim/foes/stenotaphBot1.test.ts": 72,
  "test/sim/foes/stenotaphBot2.test.ts": 78,
  "test/sim/hidden/leave.test.ts": 17,
  "test/sim/quirks/castle/first.test.ts": 63,
  "test/sim/quirks/castle/fourth.test.ts": 59,
  "test/sim/quirks/castle/second.test.ts": 67,
  "test/sim/quirks/castle/third.test.ts": 47,
  "test/sim/rooms/rooms1.test.ts": 20,
  "test/sim/rooms/rooms2.test.ts": 30,
  "test/sim/rooms/rooms3.test.ts": 16,
  "test/sim/rooms/rooms4.test.ts": 21,
  "test/sim/rooms/unhurt1.test.ts": 46,
  "test/sim/rooms/unhurt2.test.ts": 74,
  "test/sim/rooms/unhurt3.test.ts": 40,
  "test/sim/rooms/unhurt4.test.ts": 43,
  "test/draw/glass/room.test.ts": 21,
  "test/tester/everyDoor1.test.ts": 24,
  "test/tester/everyDoor2.test.ts": 27,
  "test/tester/everyDoor3.test.ts": 19,
  "test/tester/everyPlace.test.ts": 20,
  "test/tester/furnished.test.ts": 41,
  "test/tester/lords.test.ts": 30,
  "test/tester/soak1.test.ts": 69,
  "test/tester/soak2.test.ts": 58,
  "test/tester/soak3.test.ts": 39,
}

/** These have many tests, or much to get ready, but each test has to be quick there. */
const FULL_FILES: Readonly<Record<string, number>> = {
  "test/session/replay/again.test.ts": 20,
  "test/tester/twin.test.ts": 28,
  "test/sim/lucky/chase.test.ts": 6,
  "test/sim/foes/oneThing.test.ts": 18,
  "test/sim/foes/tallboyar.test.ts": 13,
  "test/draw/pages/plates.test.ts": 14,
  "test/draw/reach.test.ts": 39,
  "test/sim/finds/absurd.test.ts": 50,
  "test/sim/knacks/siege.test.ts": 15,
  "test/sim/secrets/lay.test.ts": 13,
}

/** What one of the others takes. */
const PLAIN_SECONDS = 0.5

const secondsIn = (files: Readonly<Record<string, number>>, file: string) =>
  Object.entries(files).find(([name]) => file.endsWith(`/${name}`))?.[1]

export const longFiles = Object.keys(LONG_FILES)
export const fullFiles = Object.keys(FULL_FILES)
export const mayTakeLong = (file: string) =>
  secondsIn(LONG_FILES, file) !== undefined
export const secondsOf = (file: string) =>
  secondsIn(LONG_FILES, file) ?? secondsIn(FULL_FILES, file) ?? PLAIN_SECONDS
