import { CELL } from "@/src/sim/grid"
import { launch, type Shot, type ShotLook } from "@/src/sim/shots"
import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { inRoom, type Scene } from "./scenes"

/*
 * All that flies and hurts, side by side, as large as it is in the game. Nothing moves:
 * each is put back where it was, and only looks as if it flew.
 */

/** How large they are in the rules. Those that aren't here are the hero's. */
const SIZES: Partial<Readonly<Record<ShotLook, number>>> = {
  ball: 64,
  bell: 110,
  blot: 26,
  boot: 46,
  slipper: 46,
  candle: 32,
  button: 34,
  chick: 38,
  chip: 30,
  clapper: 46,
  crown: 46,
  down: 30,
  drop: 40,
  ember: 32,
  florin: 36,
  groan: 52,
  heirloom: 52,
  gust: 52,
  honk: 64,
  hoop: 90,
  hoot: 46,
  knell: 200,
  masonry: 70,
  mothball: 58,
  note: 34,
  ounce: 36,
  pillow: 64,
  pip: 26,
  plumb: 70,
  puddle: 40,
  puff: 52,
  quaver: 34,
  quill: 34,
  rubble: 60,
  seed: 24,
  shard: 40,
  slate: 38,
  sprout: 70,
  squeal: 40,
  star: 34,
  tome: 90,
  wave: 52,
}
const IN_ROW = 11

const layOut = (run: Run) => {
  const { hero } = run
  Object.entries(SIZES).forEach(([look, size], i) => {
    const column = i % IN_ROW
    launch(run, {
      look: look as ShotLook,
      size,
      damage: 1,
      gravity: 0,
      x: hero.x + (column - 5) * 2.8 * CELL,
      y: hero.y - 40 - Math.floor(i / IN_ROW) * 4.4 * CELL,
      vx: 9,
      vy: 3,
    })
  })
}

const inTrap = (room: RoomName, column: number, floor: number) =>
  inRoom({
    room,
    column,
    floor,
    steps: 200,
    stage(run) {
      run.rooms[run.at].foes = []
    },
    after(_, run) {
      run.hero.health = run.stats.health
    },
  })

export const dangerFilms: Readonly<Record<string, () => Scene>> = {
  "dangers-all": () => {
    let all: readonly Shot[] = []
    const shown: Shot[] = []
    return inRoom({
      steps: 60,
      stage(run) {
        run.rooms[run.at].foes = []
        layOut(run)
        all = structuredClone(run.shots)
        run.shots = []
      },
      after(at, run) {
        run.hero.safeSteps = 99
        run.events = []
        run.shots = []
        all.forEach((one, i) => {
          shown[i] = Object.assign(shown[i] ?? {}, one, {
            age: 20 + at,
            wasX: one.x - 9,
            wasY: one.y - 3,
            lasts: 300,
          })
          run.shots.push(shown[i])
        })
      },
    })
  },
  /** What the castle does to whoever stands there. */
  "dangers-toast": () => inTrap("lateBreakfast", 14, 16),
  "dangers-clock": () => inTrap("quarterPast", 26, 29),
  /** From out of the picture, from the side and from above. */
  "dangers-edge": () =>
    inRoom({
      steps: 70,
      stage(run) {
        run.rooms[run.at].foes = []
      },
      after(at, run) {
        if (at !== 20) return
        const { x, y } = run.hero
        const one = { look: "blot", size: 26, damage: 5, gravity: 0 } as const
        launch(run, { ...one, x: x + 1500, y: y - 60, vx: -16, vy: 0 })
        launch(run, { ...one, x: x - 90, y: y - 1300, vx: 1, vy: 13 })
      },
    }),
  /** What the player was hit by most: blots from behind, wax, and a foe that idles. */
  "dangers-behind": () =>
    inRoom({
      hero: "foxglove",
      steps: 200,
      stage(run) {
        const { x, y } = run.hero
        const room = run.rooms[run.at]
        room.foes = (["sloshpot", "puddlewick", "dingle"] as const).map(
          (kind, i) => createFoe(kind, 50 + i, x + [-260, 900, 1150][i], y),
        )
        Object.assign(room.foes[0], { mood: "windup", moodSteps: 0 })
        room.foes[0].wary = "run"
      },
      press: (at) => ({ right: at > 30 }),
    }),
}
