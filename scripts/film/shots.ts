import { CELL } from "@/src/sim/grid"
import { launch, type Shot, type ShotLook } from "@/src/sim/shots"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { fightIn, fullest, runIn } from "./fights"
import { alone, inRoom, put, type Scene } from "./stage"
import { butlerflyFilms } from "./butlerfly"
import { dowagerFilms } from "./eiderdowager"
import { hundredwightFilms } from "./hundredwight"
import { tollcrabFilms } from "./tollcrabAgain"
import { duetFilms } from "./duet"
import { bridegoneFilms } from "./bridegone"
import { insomniarchFilms } from "./insomniarch"
import { NO_BUTTONS } from "@/src/session/buttons"
import { crown } from "@/src/sim/champions/crown"
import type { FoeName } from "@/src/sim/foes"

/*
 * All that enemies throw: laid out as on a sheet, and flying through the fullest fight of
 * each area. What happens is the same each time, to lay two versions side by side.
 */

/** How large they are in the rules. */
const SIZES: Partial<Readonly<Record<ShotLook, number>>> = {
  alarm: 46,
  ball: 64,
  bell: 110,
  blot: 26,
  boot: 46,
  slipper: 46,
  broth: 46,
  candle: 32,
  chick: 38,
  chip: 30,
  clapper: 46,
  drop: 40,
  ember: 32,
  florin: 36,
  groan: 52,
  gust: 52,
  heirloom: 52,
  honk: 64,
  hoop: 90,
  hoot: 46,
  masonry: 70,
  note: 34,
  ounce: 36,
  pillow: 64,
  pin: 44,
  pip: 26,
  plate: 48,
  plumb: 70,
  pudding: 80,
  puddle: 40,
  puff: 52,
  quaver: 34,
  seed: 24,
  sheep: 76,
  slate: 38,
  splash: 44,
  squeal: 40,
  star: 34,
  tray: 76,
  wave: 52,
  knell: 200,
}
const COLUMNS = 7
const ROWS = 3
const ON_PAGE = COLUMNS * ROWS
const PAGES = Math.ceil(Object.keys(SIZES).length / ON_PAGE)
/** They have flown for so long, and go on as if they flew. */
const FLOWN = 20
const SPEED = { vx: 9, vy: 3 }

/** Nothing moves: each is put back where it was, and only looks as if it flew. */
const sheet = (page: number) => () => {
  const shown: Shot[] = []
  const looks = Object.entries(SIZES).slice(
    page * ON_PAGE,
    (page + 1) * ON_PAGE,
  )
  return inRoom({
    steps: 60,
    stage(run) {
      run.rooms[run.at].foes = []
      run.rooms[run.at].props = []
    },
    after(at, run) {
      const { hero } = run
      hero.safeSteps = 99
      run.events = []
      if (shown.length === 0) {
        run.shots = []
        for (const [i, [look, size]] of looks.entries())
          launch(run, {
            look: look as ShotLook,
            size,
            damage: 1,
            gravity: 0,
            x: hero.x + ((i % COLUMNS) - 2.2) * 2.9 * CELL,
            y:
              hero.y +
              (size - 60) / 2 -
              (0.9 + Math.floor(i / COLUMNS) * 3.2) * CELL,
            ...SPEED,
            lasts: 300,
          })
        shown.push(...run.shots)
      }
      for (const shot of shown)
        Object.assign(shot, {
          age: FLOWN + at,
          wasX: shot.x - SPEED.vx,
          wasY: shot.y - SPEED.vy,
        })
      run.shots = [...shown]
    },
  })
}

type Flight = Readonly<{
  look: ShotLook
  size: number
  /** From the hero, in cells. */
  x: number
  y: number
  vx: number
  vy?: number
  gravity?: number
  waits?: number
}>
/** What is thrown in each area, all at once. */
const THROWN: readonly (readonly Flight[])[] = [
  [
    { look: "ball", size: 64, x: -6, y: 4, vx: 6, vy: -5, gravity: 0.3 },
    { look: "drop", size: 40, x: 3, y: 5, vx: -2, vy: -4, gravity: 0.3 },
    { look: "ember", size: 32, x: 9, y: 2, vx: -5 },
    { look: "chip", size: 30, x: 7, y: 5, vx: -3, vy: -5, gravity: 0.3 },
  ],
  [
    { look: "hoot", size: 46, x: -7, y: 3, vx: 5 },
    { look: "blot", size: 26, x: 8, y: 4, vx: -5, vy: -5, gravity: 0.3 },
    { look: "quaver", size: 34, x: 3, y: 5, vx: 0, gravity: 0.3, waits: 30 },
    { look: "puff", size: 52, x: 9, y: 3, vx: -4 },
  ],
  [
    { look: "chick", size: 38, x: -6, y: 4, vx: 5, vy: -3, gravity: 0.15 },
    { look: "seed", size: 24, x: 6, y: 4, vx: -3, vy: 1 },
    { look: "alarm", size: 46, x: 5, y: 4, vx: -3, vy: -4, gravity: 0.2 },
    { look: "pillow", size: 64, x: -3, y: 5, vx: 0, vy: 1, gravity: 0.1 },
  ],
  [
    { look: "slate", size: 38, x: -6, y: 4, vx: 4, vy: -4, gravity: 0.25 },
    { look: "star", size: 34, x: 6, y: 5, vx: -3, vy: 2 },
    { look: "boot", size: 46, x: 7, y: 3, vx: -4, vy: -6, gravity: 0.25 },
    { look: "ounce", size: 36, x: 3, y: 5, vx: 0, vy: 0, gravity: 0.2 },
  ],
  [
    { look: "blot", size: 26, x: -7, y: 4, vx: 5, vy: -4, gravity: 0.2 },
    { look: "gust", size: 52, x: 7, y: 0, vx: -5 },
    { look: "plate", size: 48, x: 8, y: 4, vx: -5, vy: 0 },
    { look: "masonry", size: 70, x: 3, y: 5, vx: 0, gravity: 0.2, waits: 20 },
  ],
]

const THROWN_AFTER = 36
const throwAll = (run: Run, part: number) => {
  for (const { x, y, ...flight } of THROWN[part])
    launch(run, {
      damage: 1,
      vy: 0,
      gravity: 0,
      ...flight,
      x: run.hero.x + x * CELL,
      y: run.hero.y - y * CELL,
    })
}

/** The fullest fight of an area, with all that is thrown there in the air at once. */
const roomOf = (part: number) => (): Scene => {
  const run = runIn(part, 0)
  const scene = fightIn(run, fullest(run)[0].room)
  let gone = 0
  return {
    ...scene,
    steps: 46,
    paints: 5000,
    step(buttons, at) {
      gone += 1
      if (gone === THROWN_AFTER) throwAll(run, part)
      run.hero.safeSteps = 99
      // It fights its way in, and then it only stands there.
      if (gone < THROWN_AFTER) scene.step(buttons, at)
      else stepRun(run, buttons)
    },
  }
}

const BEFORE = 6
/** Just before and after something is let go of: does it leave the hand, and when? */
const lettingGo = (make: () => Scene) => (): Scene => {
  const first = make()
  const { screen } = first.game
  if (screen.name !== "run") throw new Error("Nobody throws anything here")
  let steps = 0
  const isOut = () => screen.run.shots.some((shot) => !shot.isFriendly)
  for (; !isOut() && steps < 900; steps += 1) first.step(NO_BUTTONS, steps)
  const skips = Math.max(0, steps - BEFORE)
  return { ...make(), before: undefined, skips, steps: 16, paints: 2500 }
}
const thrower = (kind: FoeName, { up = 0, isCrowned = false } = {}) =>
  lettingGo(() =>
    inRoom({
      stage(run) {
        alone(run)
        run.hero.safeSteps = 999
        const foe = put(run, kind, { away: 5, up, health: 99 })
        Object.assign(foe, { stunSteps: 0, facing: -1 })
        if (isCrowned) crown(foe)
      },
      after: (_, run) => Object.assign(run.hero, { safeSteps: 99 }),
    }),
  )
const CROWNED = { isCrowned: true }

/** Some come down all around, and burst on the floor. */
const burstHere = () =>
  inRoom({
    steps: 60,
    stage: alone,
    after(at, run) {
      run.hero.safeSteps = 99
      if (at > 0 || run.shots.length > 0) return
      const looks = ["ball", "boot", "plate", "slate", "pillow"] as const
      for (const [i, look] of looks.entries())
        launch(run, {
          look,
          size: 46,
          damage: 1,
          gravity: 0.3,
          x: run.hero.x + (i - 1.5) * 2.6 * CELL,
          y: run.hero.y - 4 * CELL,
          vx: 2,
          vy: -3,
        })
    },
  })

/** The thorns of a rose, which hurt and never move. */
const spikes = () =>
  inRoom({ room: "spikeWell", column: 17, floor: 26, steps: 12, stage: alone })

const numbered = (
  count: number,
  name: string,
  of: (i: number) => () => Scene,
) =>
  Array.from({ length: count }, (_, i) => [`${name}-${i + 1}`, of(i)] as const)

export const shotFilms: Readonly<Record<string, () => Scene>> =
  Object.fromEntries([
    ...numbered(PAGES, "shots-sheet", sheet),
    ...numbered(THROWN.length, "shots-room", roomOf),
    ["shots-burst", burstHere],
    ["shots-spikes", spikes],
    ...Object.entries({
      sloshpot: thrower("sloshpot", { up: 3.4 }),
      dandelord: thrower("dandelord", { up: 2 }),
      eavesdropper: thrower("eavesdropper", { up: 3 }),
      battledore: thrower("battledore"),
      puddlewick: thrower("puddlewick"),
      candleback: thrower("candleback", CROWNED),
      wicks: thrower("puddlewick", CROWNED),
      moonbob: thrower("moonbob", { ...CROWNED, up: 3 }),
      omnibus: thrower("omnibus", CROWNED),
      earl: thrower("dandelord", { ...CROWNED, up: 2 }),
      china: lettingGo(butlerflyFilms["butlerfly-does-china"]),
      tray: lettingGo(butlerflyFilms["butlerfly-does-tray"]),
      soup: lettingGo(butlerflyFilms["butlerfly-does-soup"]),
      pillows: lettingGo(dowagerFilms["goose-pillows"]),
      honk: lettingGo(dowagerFilms["goose-honk"]),
      ounces: lettingGo(hundredwightFilms["hundredwight-does-ounces"]),
      bowl: lettingGo(hundredwightFilms["hundredwight-does-bowl"]),
      crab: lettingGo(tollcrabFilms["tollcrab-claps"]),
      notes: lettingGo(duetFilms["duet-notes"]),
      boots: lettingGo(bridegoneFilms["bridegone-acts"]),
      sheep: lettingGo(insomniarchFilms["insomniarch-sheep"]),
    }).map(([name, film]) => [`shots-from-${name}`, film] as const),
  ])
