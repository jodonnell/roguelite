import { type Alight, createAlight } from "@/src/draw/glass/alight"
import {
  AIR_COLUMNS,
  AIR_ROWS,
  CLEAR_AIR,
  type Painted,
  STONE,
} from "@/src/draw/glass/paint"

const NEAR = 1
const FAR = 2
const MIDDLE = Math.floor(AIR_COLUMNS / 2)
const ROW = 20

/** A dark room with two panes: light can only come in through the near one. */
const createRoom = (): Painted => {
  const blocks = AIR_COLUMNS * AIR_ROWS
  const shine = new Float32Array(blocks * 3)
  const shinePane = new Uint16Array(blocks)
  for (let column = MIDDLE - 5; column < MIDDLE + 5; column += 1) {
    const block = ROW * AIR_COLUMNS + column
    shine[block * 3] = 1
    shinePane[block] = NEAR
  }
  return {
    glass: new Uint8Array(),
    detail: new Uint8Array(),
    count: 3,
    paneX: Float32Array.of(0, 100, 900),
    paneY: Float32Array.of(0, 100, 100),
    unlit: Float32Array.of(1, 0.5, 0.5),
    chance: Float32Array.of(0.99, 0.5, 0.6),
    shine,
    shinePane,
    clear: new Float32Array(blocks).fill(CLEAR_AIR),
    sun: { x: MIDDLE * 12, y: -4000 },
    window: { x: 100, y: 100 },
    small: new Uint8Array(),
    lamps: [],
    chains: [],
  }
}

const litOf = ({ panes }: Alight, pane: number) => panes[pane * 4]
/** How much light there is in the air, some way below the near pane. */
const airBelow = ({ air }: Alight) =>
  air[((ROW + 20) * AIR_COLUMNS + MIDDLE) * 4]
const stepAll = (alight: Alight) => {
  let steps = 0
  while (alight.step(true)) steps += 1
  return steps
}

test("panes catch light one by one, only as far as it reaches", () => {
  const alight = createAlight(createRoom(), 0)
  expect(litOf(alight, NEAR)).toBe(0)
  alight.spread(100, 100, 400)
  expect(stepAll(alight)).toBeGreaterThan(0)
  expect(litOf(alight, NEAR)).toBe(255)
  expect(litOf(alight, FAR)).toBe(0)

  alight.spread(100, 100, Infinity)
  while (litOf(alight, FAR) === 0) expect(alight.step(true)).toBe(true)
  stepAll(alight)
  expect(litOf(alight, FAR)).toBe(255)
})

test("a lit pane throws its light into the room below it", () => {
  const alight = createAlight(createRoom(), 0)
  expect(airBelow(alight)).toBe(0)
  alight.settle(100, 100, 400)
  expect(airBelow(alight)).toBeGreaterThan(0)
})

test("light falls on stone, and only hangs in the empty air", () => {
  const room = createRoom()
  room.clear[0] = STONE
  const { air } = createAlight(room, 0)
  expect(air[3]).toBe(255)
  expect(air[4 + 3]).toBe(0)
})

test("the panes go out one by one, the nearest last", () => {
  const alight = createAlight(createRoom(), 0)
  alight.settle(100, 100, Infinity)
  alight.quench(100, 100, 60, 2000)
  while (litOf(alight, FAR) > 0) expect(alight.step(true)).toBe(true)
  expect(litOf(alight, NEAR)).toBeGreaterThan(0)
  stepAll(alight)
  expect(litOf(alight, NEAR)).toBe(0)
  expect(airBelow(alight)).toBe(0)
})

test("a flare is over in time, and leaves only what glimmered before", () => {
  const alight = createAlight(createRoom(), 0)
  alight.spread(100, 100, 50, 0.4)
  stepAll(alight)
  const glimmer = litOf(alight, NEAR)
  expect(glimmer).toBeGreaterThan(0)
  expect(glimmer).toBeLessThan(255)

  const STEPS = 50
  let most = 0
  alight.flare(100, 100, 2000, STEPS)
  for (let step = 0; step < STEPS; step += 1) {
    alight.step(true)
    most = Math.max(most, litOf(alight, FAR))
  }
  expect(most).toBeGreaterThan(200)
  expect(litOf(alight, FAR)).toBe(0)
  expect(litOf(alight, NEAR)).toBe(glimmer)

  alight.spread(100, 100, Infinity)
  stepAll(alight)
  expect(litOf(alight, NEAR)).toBe(255)
})

test("beams turn with the sun", () => {
  const alight = createAlight(createRoom(), 0)
  alight.settle(100, 100, 400)
  const before = airBelow(alight)
  alight.turn(3000)
  expect(alight.step(true)).toBe(true)
  expect(airBelow(alight)).toBeLessThan(before)
  alight.turn(3000)
  expect(alight.step(true)).toBe(false)
})

test("nothing is worked out again while nothing changes", () => {
  const alight = createAlight(createRoom(), 0)
  expect(alight.step(true)).toBe(false)
  alight.settle(100, 100, 400)
  expect(alight.step(true)).toBe(false)
})

test("what lasted from the castle before glimmers from the start", () => {
  const alight = createAlight(createRoom(), 0.55)
  expect(litOf(alight, NEAR)).toBeGreaterThan(0)
  expect(litOf(alight, NEAR)).toBeLessThan(255)
  expect(litOf(alight, FAR)).toBe(0)
})
