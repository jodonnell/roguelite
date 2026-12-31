/**
 * The files that may take long, and about how many seconds of a processor each takes.
 * They are begun first, and dealt out evenly between the machines at GitHub. In all
 * others `limit.ts` holds each test to a few seconds.
 *
 * Add one only for tests that find what no quick one does.
 */
const LONG_FILES: Readonly<Record<string, number>> = {
  "test/sim/foes/duetBot.test.ts": 8,
  "test/sim/foes/duetHarder.test.ts": 18,
  "test/sim/foes/hundredwightBot.test.ts": 60,
  "test/sim/knacks/siege.test.ts": 9,
  "test/sim/quirks/castle/first.test.ts": 12,
  "test/sim/quirks/castle/fourth.test.ts": 12,
  "test/sim/quirks/castle/second.test.ts": 9,
  "test/sim/quirks/castle/third.test.ts": 16,
  "test/sim/rooms/rooms1.test.ts": 10,
  "test/sim/rooms/rooms2.test.ts": 13,
  "test/sim/rooms/rooms3.test.ts": 8,
  "test/sim/rooms/rooms4.test.ts": 14,
  "test/sim/rooms/unhurt1.test.ts": 8,
  "test/sim/rooms/unhurt2.test.ts": 11,
  "test/draw/glass/room.test.ts": 13,
  "test/tester/everyDoor.test.ts": 30,
  "test/tester/furnished.test.ts": 6,
  "test/tester/gates.test.ts": 8,
  "test/tester/soak1.test.ts": 16,
  "test/tester/soak2.test.ts": 14,
  "test/tester/soak3.test.ts": 15,
}

/** What one of the others takes. */
const PLAIN_SECONDS = 0.5

const known = (file: string) =>
  Object.entries(LONG_FILES).find(([name]) => file.endsWith(`/${name}`))

export const mayTakeLong = (file: string) => known(file) !== undefined
export const secondsOf = (file: string) => known(file)?.[1] ?? PLAIN_SECONDS
