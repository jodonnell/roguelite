import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import type { Lesson } from "./lesson"

const has = (run: Run, type: string) =>
  run.events.some((event) => event.type === type)
const told = (run: Run, piece: string, what: string) =>
  run.events.some(
    (event) =>
      event.type === "furniture" &&
      event.piece === piece &&
      event.what === what,
  )

/** The hole that the boards of the last dance leave, in cells. */
const HOLE = { from: 29, to: 37 }

/** A room with nothing but a floor in it, and this on that. */
const hall = (row: string) => `${".........\n".repeat(6)}${row}\n#########`

/** What only the first hero can do. */
const bell = {
  keys: ["spell"],
  picture: hall(".@....c.."),
  beats: [[46], [14, "spell"], [16], [6, "attack"], [70]],
  isDone: (run: Run) =>
    run.events.some(({ type, ...event }) =>
      type === "knack" && "what" in event ? event.what === "ring" : false,
    ),
} as const

/** All windows that teach something, in the order in which one comes by them. */
export const lessons: readonly Lesson[] = [
  {
    room: "frontHall",
    x: 21.2,
    y: 11.6,
    keys: ["left", "right"],
    picture: hall(".@......."),
    beats: [[24], [22, "right"], [22], [20, "left"], [22]],
    isDone: ({ hero }) => hero.x > 15 * CELL,
  },
  {
    room: "cloakroom",
    x: 9.8,
    y: 9.4,
    keys: ["jump"],
    picture: `
.........
.........
.........
.........
.........
...######
@..######
#########
`,
    beats: [[26], [7, "right"], [16, "right", "jump"], [12, "right"], [50]],
    isDone: ({ hero }) => hero.isGrounded && hero.y < 14 * CELL,
  },
  {
    room: "cloakroom",
    x: 20.6,
    y: 10.4,
    keys: ["attack"],
    picture: hall(".@.o....."),
    beats: [[30], [6, "right"], [12], [6, "attack"], [80]],
    isDone: (run) => has(run, "propHit") || told(run, "hatStack", "knocks"),
  },
  {
    room: "longWelcome",
    x: 7,
    y: 10.4,
    keys: ["jump"],
    picture: hall("..@....c."),
    beats: [[45], [18, "jump"], [60]],
    isDone: ({ rooms, at }) => rooms[at].foes.length === 0,
  },
  {
    room: "longWelcome",
    // Over the one foe there is, as it charges. In the guard room there are many.
    x: 16.6,
    y: 10.4,
    ...bell,
  },
  {
    room: "pantryDrop",
    // The first Sloshpot dozes right beside it.
    x: 18.8,
    y: 8.5,
    keys: ["down", "+", "jump"],
    picture: `
.........
.........
..@......
#-------#
.........
.........
.........
#########
`,
    beats: [[44], [8, "down", "jump"], [66]],
    isDone: ({ hero }) => hero.y > 6 * CELL,
  },
  {
    room: "pantryDrop",
    x: 27,
    y: 8.5,
    keys: ["jump", "down", "+", "attack"],
    picture: `
.........
.........
.........
.........
.1111....
#....####
#....####
#....####
`,
    furniture: { 1: "waxLid" },
    beats: [[30], [18, "jump"], [8, "down", "attack"], [50]],
    isDone: (run) => told(run, "waxLid", "breaks"),
  },
  {
    room: "bandRoom",
    // Everybody lands beside it, with two that charge. The spare room can be passed by.
    x: 8.4,
    y: 10.4,
    keys: ["dash"],
    picture: hall("@........"),
    beats: [[30], [10, "right"], [6, "right", "dash"], [16, "right"], [30]],
    isDone: (run) => has(run, "dash"),
  },
  {
    room: "bandRoom",
    // Its keys are clear of the map on the wall.
    x: 20.2,
    y: 10.4,
    keys: ["jump", "down", "+", "attack"],
    picture: hall("..11....."),
    furniture: { 1: "drum" },
    beats: [[30], [18, "jump"], [8, "down", "attack"], [100]],
    isDone: (run) => told(run, "drum", "booms"),
  },
  {
    room: "bandRoom",
    // Over the one cake that is always there, on the way out.
    x: 28,
    y: 7,
    keys: [],
    picture: hall(".@......."),
    cake: { health: 0.4, column: 4 },
    beats: [[40], [18, "right"], [90]],
    isDone: (run) => has(run, "cake"),
  },
  {
    room: "spareRoom",
    x: 25.8,
    y: 10.4,
    keys: ["jump", "attack"],
    picture: `
.........
.........
.........
...b.....
.........
.........
.@.......
#########
`,
    beats: [[20], [8, "right"], [9, "jump"], [6, "jump", "attack"], [80]],
    isDone: (run) => has(run, "foeHit") && !run.hero.isGrounded,
  },
  {
    room: "guardRoom",
    // On the way in, before the shelf that a Sloshpot stands on.
    x: 4.6,
    y: 9.2,
    keys: ["up", "+", "attack"],
    picture: `
.........
.........
.........
...s.....
..----...
.........
@........
#########
`,
    beats: [[30], [14, "right"], [16], [8, "up", "attack"], [70]],
    isDone: (run) =>
      run.hero.move === "swing" && run.hero.isHigh && has(run, "foeHit"),
  },
  {
    room: "guardRoom",
    // The Biter of this room waits right beside it.
    x: 17.4,
    y: 9.2,
    ...bell,
    isAgain: true,
  },
  // In a mirror over the hole, somebody dances to the other side of it.
  {
    room: "danceFloor",
    x: 32,
    y: 19,
    keys: ["jump", "dash"],
    picture: `
${"..........\n".repeat(8)}##........
##........
##.....@..
##....####
##....####
`,
    size: 0.46,
    comes: ({ rooms, at }) =>
      rooms[at].pieces.some(({ state }) => state === "broken"),
    beats: [
      [4, "left"],
      [34],
      [15, "left", "jump"],
      [18, "left", "jump", "dash"],
      [12],
      [40],
    ],
    isDone: (run) =>
      has(run, "dash") &&
      run.hero.x > HOLE.from * CELL &&
      run.hero.x < HOLE.to * CELL,
  },
]
