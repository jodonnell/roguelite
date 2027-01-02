import { type Camera, createCamera, zoomIn } from "@/src/draw/camera"
import { CELL, SCREEN_HEIGHT, SCREEN_WIDTH } from "@/src/sim/grid"
import type { Screen } from "@/src/sim/rooms/template"
import { isInFullSight } from "@/src/sim/sight"
import type { Foe } from "@/src/sim/foes/foe"
import { COMING_STEPS } from "@/src/sim/siege"
import { createFoe } from "@/src/sim/stepFoes"
import type { Run } from "@/src/sim/state"
import { createTraps } from "@/src/sim/stepTraps"
import { newRun } from "../sim/play"
import { PLANS } from "../sim/traps/plans"

/** A room of these screens: `O` is there, and a space isn't. */
const runIn = (picture: readonly string[]): Run => {
  const run = newRun()
  const screens = picture.flatMap((line, row) =>
    [...line].flatMap((mark, column) =>
      mark === "O" ? [{ column, row }] : [],
    ),
  )
  run.rooms[run.at] = { ...run.rooms[run.at], screens, foes: [] }
  Object.assign(run.hero, { vx: 0, vy: 0, isGrounded: true })
  return run
}

const seesOnly = (
  screens: readonly Screen[],
  { x, y, width, height }: ReturnType<typeof boxOf>,
) =>
  [1, width - 1].every((aside) =>
    [1, height - 1].every((down) =>
      screens.some(
        ({ column, row }) =>
          column === Math.floor((x + aside) / SCREEN_WIDTH) &&
          row === Math.floor((y + down) / SCREEN_HEIGHT),
      ),
    ),
  )

/** The box of the room that is seen. */
const boxOf = ({ x, y, scale }: Camera) => {
  const width = SCREEN_WIDTH / scale
  const height = SCREEN_HEIGHT / scale
  return { x: x - width / 2, y: y - height / 2, width, height }
}

type Place = readonly [number, number]
/** Leads the hero along these places, given in screens, this far in a step. */
const lead = (run: Run, places: readonly Place[], speed: number) => {
  const camera = createCamera()
  const { hero } = run
  const { screens } = run.rooms[run.at]
  const seen: { x: number; y: number }[] = []
  ;[hero.x, hero.y] = [
    places[0][0] * SCREEN_WIDTH,
    places[0][1] * SCREEN_HEIGHT,
  ]
  for (const [column, row] of places) {
    const to = { x: column * SCREEN_WIDTH, y: row * SCREEN_HEIGHT }
    for (;;) {
      const far = Math.hypot(to.x - hero.x, to.y - hero.y)
      const fast = to.y < hero.y ? Math.min(speed, FASTEST_UP) : speed
      const part = far > fast ? fast / far : 1
      hero.vy = (to.y - hero.y) * part
      hero.isGrounded = hero.vy === 0
      if (to.x !== hero.x) hero.facing = to.x > hero.x ? 1 : -1
      hero.x += (to.x - hero.x) * part
      hero.y += (to.y - hero.y) * part
      camera.step(run)
      const box = boxOf(camera.at(1))
      const { x, y, width, height } = box
      seen.push({ x, y })
      expect(seesOnly(screens, box), `${x}, ${y}`).toBe(true)
      expect(hero.x - x).toBeGreaterThan(0)
      expect(hero.x - x).toBeLessThan(width)
      expect(
        hero.y - hero.height - y,
        `near ${run.near} speed ${speed}`,
      ).toBeGreaterThanOrEqual(0)
      expect(hero.y - y, `near ${run.near} speed ${speed}`).toBeLessThanOrEqual(
        height,
      )
      if (part === 1) break
    }
  }
  return seen
}

const FASTEST = 27
/** Nobody jumps or is thrown up faster than about this, as one falls. */
const FASTEST_UP = 23
/** As it is, and nearer. */
const NEARS = [0, 1, 2, 3] as const

beforeEach(() => zoomIn(1.2))

test("a small room with a trap is always seen whole", () => {
  const run = runIn(["O"])
  run.rooms[run.at].traps = createTraps(
    [PLANS.overboil],
    run.rooms[run.at].grid,
  )
  const seen = lead(
    run,
    [
      [0.1, 0.9],
      [0.9, 0.9],
    ],
    FASTEST,
  )
  for (const place of seen) expect(place).toEqual({ x: 0, y: 0 })
})

test("a room of one screen never moves, if it is seen whole", () => {
  zoomIn(1)
  const seen = lead(
    runIn(["O"]),
    [
      [0.1, 0.9],
      [0.9, 0.9],
      [0.5, 0.2],
    ],
    FASTEST,
  )
  for (const place of seen) expect(place).toEqual({ x: 0, y: 0 })
})

test.each([
  [
    "a wide room",
    ["OO"],
    [
      [0.1, 0.9],
      [1.9, 0.9],
      [0.1, 0.4],
    ],
  ],
  [
    "a high room",
    ["O", "O"],
    [
      [0.5, 1.9],
      [0.5, 0.2],
      [0.5, 1.9],
    ],
  ],
  [
    "a square",
    ["OO", "OO"],
    [
      [0.1, 0.9],
      [1.9, 0.9],
      [1.5, 1.9],
      [0.1, 0.3],
    ],
  ],
  [
    "an L",
    ["O ", "OO"],
    [
      [0.8, 0.3],
      [0.8, 1.9],
      [1.9, 1.9],
      [0.7, 1.5],
      [0.2, 0.2],
    ],
  ],
  [
    "a ring",
    ["OOO", "O O", "OOO"],
    [
      [0.5, 0.9],
      [2.9, 0.9],
      [2.1, 1.5],
      [2.5, 2.9],
      [0.1, 2.9],
      [0.9, 1.5],
      [0.5, 0.2],
    ],
  ],
] as [string, string[], Place[]][])(
  "in %s, the hero is seen, and nothing outside",
  (_, picture, places) => {
    for (const [speed, near] of [3, 10, FASTEST].flatMap((one) =>
      // Very near is only on trial, and nobody flies up as fast as that.
      NEARS.filter((how) => how < 3 || one < FASTEST).map(
        (how) => [one, how] as const,
      ),
    )) {
      const seen = lead({ ...runIn(picture), near }, places, speed)
      const moves = seen
        .slice(1)
        .map(({ x, y }, i) => ({ x: x - seen[i].x, y: y - seen[i].y }))
      const jumps = moves.map(({ x, y }) => Math.hypot(x, y))
      expect(Math.max(...jumps)).toBeLessThan(120)
      // It neither sets out nor stops with a jolt, also round a corner.
      const jolts = moves
        .slice(1)
        .map(({ x, y }, i) => Math.hypot(x - moves[i].x, y - moves[i].y))
      expect(Math.max(...jolts)).toBeLessThan(50)
    }
  },
)

test("it looks ahead of a hero that stands", () => {
  const run = runIn(["OOO"])
  const camera = createCamera()
  Object.assign(run.hero, { x: 1.5 * SCREEN_WIDTH, y: 0.9 * SCREEN_HEIGHT })
  for (const facing of [1, -1] as const) {
    run.hero.facing = facing
    for (let i = 0; i < 300; i += 1) camera.step(run)
    expect((camera.at(1).x - run.hero.x) * facing).toBeGreaterThan(60)
  }
})

test("a jump doesn't shake the picture", () => {
  const run = runIn(["O", "O"])
  const camera = createCamera()
  Object.assign(run.hero, { x: 900, y: SCREEN_HEIGHT })
  for (let i = 0; i < 200; i += 1) camera.step(run)
  const before = camera.at(1).y
  run.hero.isGrounded = false
  for (let i = 0; i < 40; i += 1) {
    run.hero.y = SCREEN_HEIGHT - 200 * Math.sin((i / 40) * Math.PI)
    camera.step(run)
    expect(camera.at(1).y).toBeCloseTo(before, 0)
  }
})

test("it follows a quick fall softly, and doesn't come up again", () => {
  const run = runIn(["OO", " O", " O"])
  const camera = createCamera()
  const { grid } = run.rooms[run.at]
  const open = grid[0].map(() => "empty" as const)
  const ground = 35 * CELL
  run.rooms[run.at].grid = Array.from({ length: 54 }, (_, row) =>
    ground === row * CELL ? open.map(() => "solid" as const) : [...open],
  )
  const { hero } = run
  Object.assign(hero, { x: 1.5 * SCREEN_WIDTH, y: 0.8 * SCREEN_HEIGHT })
  const seen: number[] = []
  const go = (steps: number) => {
    for (let i = 0; i < steps; i += 1) {
      camera.step(run)
      seen.push(camera.at(1).y)
    }
  }
  go(200)
  hero.isGrounded = false
  while (hero.y < ground) {
    hero.vy = Math.min(23, hero.vy + 1.35)
    hero.y = Math.min(ground, hero.y + hero.vy)
    go(1)
  }
  Object.assign(hero, { vy: 0, isGrounded: true })
  go(120)
  const speeds = seen.slice(1).map((y, i) => y - seen[i])
  for (const [i, speed] of speeds.slice(1).entries()) {
    expect(Math.abs(speed - speeds[i])).toBeLessThan(10)
  }
  expect(Math.max(...seen) - seen[seen.length - 1]).toBeLessThan(CELL / 2)
})

test("it doesn't stop dead at the end of a room after a long fall", () => {
  for (const picture of [
    ["O", "O"],
    ["O ", "OO"],
    ["OO", "O "],
  ]) {
    for (const column of [0.05, 0.3, 0.9]) {
      for (const from of [0.3, 0.5, 0.8]) {
        const run = runIn(picture)
        const camera = createCamera()
        const { hero } = run
        const { grid } = run.rooms[run.at]
        const open = grid[0].map(() => "empty" as const)
        const floor = 34 * CELL
        run.rooms[run.at].grid = Array.from({ length: 36 }, (_, row) =>
          row * CELL < floor ? [...open] : open.map(() => "solid" as const),
        )
        const y = from * SCREEN_HEIGHT
        Object.assign(hero, { x: column * SCREEN_WIDTH, y, facing: -1 })
        for (let i = 0; i < 200; i += 1) camera.step(run)
        const seen = [camera.at(1).y]
        for (let i = 0; i < 160; i += 1) {
          hero.vy = hero.y < floor ? Math.min(23, hero.vy + 1.35) : 0
          hero.y = Math.min(floor, hero.y + hero.vy)
          hero.isGrounded = hero.y === floor
          camera.step(run)
          seen.push(camera.at(1).y)
        }
        const speeds = seen.slice(1).map((y, i) => y - seen[i])
        const jolts = speeds.slice(1).map((v, i) => Math.abs(v - speeds[i]))
        expect(Math.max(...jolts)).toBeLessThan(15)
      }
    }
  }
})

test("it stands still in a fight, and shows all who are in it", () => {
  const run = runIn(["OO"])
  const camera = createCamera()
  const { hero } = run
  Object.assign(hero, { x: SCREEN_WIDTH, y: 0.9 * SCREEN_HEIGHT })
  const foe = createFoe("candleback", 1, hero.x + 500, hero.y)
  run.rooms[run.at].foes = [foe]
  for (let i = 0; i < 300; i += 1) camera.step(run)
  const before = camera.at(1)
  for (let i = 0; i < 200; i += 1) {
    hero.x = SCREEN_WIDTH + 150 * Math.sin(i / 15)
    hero.facing = i % 60 < 30 ? 1 : -1
    camera.step(run)
    expect(Math.abs(camera.at(1).x - before.x)).toBeLessThan(5)
  }
  const { x, width } = boxOf(camera.at(1))
  expect(foe.x).toBeGreaterThan(x)
  expect(foe.x).toBeLessThan(x + width)
})

/** Whether all of it is in the picture. */
const isShown = ({ x, y, width, height }: Foe, camera: Camera) => {
  const box = boxOf(camera)
  return (
    x - width / 2 > box.x &&
    x + width / 2 < box.x + box.width &&
    y - height > box.y &&
    y < box.y + box.height
  )
}

/** Runs in which the hero is anywhere in a square of four screens, with these foes. */
const heldRuns = (foesAt: readonly Place[]) =>
  [0.1, 0.6, 1, 1.5, 1.9].flatMap((column) =>
    [0.4, 0.8, 1.1, 1.5, 1.95].map((row) => {
      const run = runIn(["OO", "OO"])
      const { grid } = run.rooms[run.at]
      const wide = [...grid[0], ...grid[0]]
      run.rooms[run.at].grid = [...grid, ...grid].map(() => wide)
      const x = column * SCREEN_WIDTH
      const y = row * SCREEN_HEIGHT
      Object.assign(run.hero, { x, y })
      const foes = foesAt
        .map(([aside, down], i) =>
          createFoe("candleback", i, x + aside, y + down),
        )
        .filter((foe) => foe.x > 60 && foe.x < 2 * SCREEN_WIDTH - 60)
        .filter((foe) => foe.y > 150 && foe.y <= 2 * SCREEN_HEIGHT)
      return { run, foes }
    }),
  )

test.each(NEARS)(
  "near %i: all who the rules say are seen are in the picture",
  (near) => {
    const foesAt: Place[] = [
      [-770, -460],
      [770, 320],
      [-770, 320],
      [770, -460],
      [-580, -280],
      [580, 230],
      [-450, 170],
      [450, -280],
      [-1200, 0],
      [300, -1200],
    ]
    for (const some of [foesAt, [0, 2, 5, 6, 8].map((i) => foesAt[i])]) {
      for (const { run, foes } of heldRuns(some)) {
        run.near = near
        run.rooms[run.at].foes = foes
        const camera = createCamera()
        for (let i = 0; i < 200; i += 1) camera.step(run)
        for (const foe of foes.filter((one) => isInFullSight(one, run))) {
          expect(isShown(foe, camera.at(1)), `${foe.x}, ${foe.y}`).toBe(true)
        }
      }
    }
  },
)

test("a wave is in the picture before it arrives", () => {
  for (const place of [
    [770, 320],
    [-770, -460],
  ] as const) {
    for (const { run, foes } of heldRuns([place])) {
      const camera = createCamera()
      const room = run.rooms[run.at]
      room.siege = {
        state: "shut",
        gates: [],
        doors: [],
        count: 2,
        waves: [["candleback"]],
        hasLord: false,
        homes: [],
        coming: [],
        steps: 0,
        bars: [],
      }
      for (let i = 0; i < 200; i += 1) camera.step(run)
      room.siege.waves = []
      room.siege.coming = foes
      for (let i = 0; i < COMING_STEPS * 0.7; i += 1) camera.step(run)
      for (const foe of foes) {
        expect(isShown(foe, camera.at(1)), `${foe.x}, ${foe.y}`).toBe(true)
      }
    }
  }
})

test("a nearer picture shows the same foe larger, and doesn't go in and out as it comes and goes", () => {
  const run = runIn(["OO"])
  const { hero } = run
  Object.assign(hero, { x: SCREEN_WIDTH, y: 0.9 * SCREEN_HEIGHT })
  const foe = createFoe("candleback", 1, hero.x + 500, hero.y)
  const scales = NEARS.map((near) => {
    run.near = near
    const camera = createCamera()
    for (let i = 0; i < 300; i += 1) {
      run.rooms[run.at].foes = i % 60 < 30 ? [foe] : []
      camera.step(run)
    }
    const before = camera.at(1).scale
    for (let i = 0; i < 120 && near > 0; i += 1) {
      run.rooms[run.at].foes = i % 60 < 30 ? [foe] : []
      camera.step(run)
      expect(camera.at(1).scale).toBeCloseTo(before, 2)
    }
    return before
  })
  // As it was at first, each room was seen from a distance of its own.
  const [, ...steps] = scales
  expect(steps).toEqual(steps.toSorted((a, b) => a - b))
  expect(new Set(steps).size).toBe(steps.length)
})

test.each([1, 2, 3] as const)(
  "near %i: all of a lord is in the picture, wherever both are in the hall",
  (near) => {
    for (const [at, lordAt] of [
      [0.1, 0.9],
      [0.9, 0.3],
      [0.5, 0.6],
    ]) {
      const run = newRun()
      run.near = near
      run.at = run.castle.boss
      const room = run.rooms[run.at]
      const [lord] = room.foes
      Object.assign(run.hero, { x: at * SCREEN_WIDTH, y: 900 })
      Object.assign(lord, { x: lordAt * SCREEN_WIDTH, y: 900 })
      room.foes = [lord]
      const camera = createCamera()
      for (let i = 0; i < 300; i += 1) camera.step(run)
      expect(isShown(lord, camera.at(1)), `${at}, ${lordAt}`).toBe(true)
    }
  },
)
