import { fallOut } from "@/src/sim/foes/duet"
import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import { createGame, type Game } from "@/src/session/game"
import { crown } from "@/src/sim/champions/crown"
import { statsOf } from "@/src/sim/heirs"
import type { WeaponName } from "@/src/sim/weapons"
import { onward } from "@/src/sim/descent"
import { giveFind } from "@/src/sim/finds/bag"
import { enterRoom } from "@/src/sim/doors"
import { hurtFoe } from "@/src/sim/hurt"
import type { FindName } from "@/src/sim/finds"
import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import type { HeroName } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import type { PropName } from "@/src/sim/props"
import type { RoomName } from "@/src/sim/rooms"
import { createPiece } from "@/src/sim/furniture/piece"
import { startRun, stepRun } from "@/src/sim/run"
import { freshSpell } from "@/src/sim/conjure"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { parts } from "@/src/sim/parts"
import { sillOf } from "@/src/sim/lordDoors"
import { createOldFamily } from "../../test/sim/family"
import { farthestFrom } from "@/src/sim/hunter/flight"
import { isOpenTo } from "@/src/sim/hunter/roads"
import { chased, huntOf } from "../../test/sim/hunter/hunts"
import { newRun } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
import { filmsOfBell } from "./bellguard"
import { runInRoom } from "../sheets/runs"
import { millerScenes } from "./miller"
import { anglerFilms } from "./angler"
import { grandmotherFilms } from "./grandmother"
import { witchScenes } from "./foxglove"

/** Something that happens in the game, from a little before to a little after. */
export type Scene = Readonly<{
  game: Game
  step: (buttons: Buttons, at: number) => void
  steps: number
  /** So many steps go by before the film begins. */
  skips?: number
  /** It shows the first steps of an heir, that begin in the dark. */
  isFirst?: boolean
  /** Called as it begins. */
  before?: () => void
}>

type Press = (at: number, run: Run) => Partial<Input>

type Take = Readonly<{
  room?: RoomName
  /** The part of the castle that it is seen in, if not the first that has it. */
  part?: number
  hero?: HeroName
  /** The hero stands in this column, on this row. */
  column?: number
  floor?: number
  stage?: (run: Run) => void
  press?: Press
  steps?: number
  skips?: number
  before?: (run: Run) => void
  /** What is done to it after a step. */
  after?: (at: number, run: Run) => void
  /** It is told that the hero has just come in. */
  isEntry?: boolean
}>

/** Where there is much room on a flat floor. */
const HALL = { room: "bookStairs", floor: 34, column: 36 } as const
const OF_BOSS = { floor: 15 } as const

export const inRoom = ({
  room = HALL.room,
  part,
  hero = "bellguard",
  column = HALL.column,
  floor = HALL.floor,
  stage,
  press = () => ({}),
  steps = 100,
  skips = 0,
  before,
  after,
  isEntry = false,
}: Take): Scene => {
  const run = runInRoom(room, hero, 3, part)
  run.heir = { ...run.heir, quirk: "goodNapper" }
  const x = (column + 0.5) * CELL
  const y = floor * CELL
  Object.assign(run.hero, { x, wasX: x, y, wasY: y, facing: 1 })
  run.hero.isGrounded = true
  stage?.(run)
  const { foes: here } = run.rooms[run.at]
  run.rooms[run.at].lostFoes = here.length
  let isIn = false
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    step(buttons, at) {
      stepRun(run, { ...buttons, ...press(at, run) })
      after?.(at, run)
      if (isEntry && !isIn) {
        isIn = true
        run.events.push({ type: "room", x, y })
      }
    },
    steps,
    skips,
    before: () => before?.(run),
  }
}

/** It stands so near to the hero that the next blow fells it. */
export const put = (
  run: Run,
  kind: FoeName,
  { away = 2, health = 1, up = 0 } = {},
) => {
  const room = run.rooms[run.at]
  const y = run.hero.y - up * CELL
  const x = run.hero.x + away * CELL
  const foe = createFoe(kind, 50 + room.foes.length, x, y)
  // It looks away, as some have a shield.
  Object.assign(foe, { health, stunSteps: 30, wasY: y, facing: 1 })
  room.foes.push(foe)
  return foe
}
export const alone = (run: Run) => {
  run.rooms[run.at].foes = []
  run.rooms[run.at].props = []
  run.rooms[run.at].pieces = []
}
/** It doesn't stand so still that it falls asleep. */
const stirring = (at: number): Partial<Input> => ({
  left: at % 60 === 40,
  right: at % 60 === 41,
})
const strikeAt =
  (when: number): Press =>
  (at) => ({ attack: at >= when && at < when + 3 })

/** One that is new to the family begins in the entrance of a part further in. */
const entrance = (part: number, hero: HeroName) => (): Scene => {
  const heir = { name: "Wren", hero, quirk: "storyteller" } as const
  const stats = statsOf(heir, {})
  const run = startRun({ random: 5, heir, stats, color: 0, part, isNew: true })
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    step: (buttons, at) =>
      stepRun(run, { ...buttons, attack: at >= 60 && at < 63 }),
    skips: 90,
    steps: 120,
  }
}

/** A hall that only one part of the castle has, and the thing in it at work. */
const hall =
  (room: RoomName, column: number, floor: number, press: Press) => () =>
    inRoom({ room, column, floor, press, steps: 180, hero: "foxglove" })

/** One hall in several parts of the castle, won, to lay the pictures side by side. */
const same =
  (room: RoomName, part: number, column: number, floor: number) => () =>
    inRoom({
      room,
      part,
      column,
      floor,
      stage(run) {
        alone(run)
        run.rooms[run.at].color = 1
      },
      steps: 60,
    })

/** With a weapon that was found, among some who stand there. */
const fightWith = (
  weapon: WeaponName,
  {
    hero = "bellguard" as HeroName,
    stage,
    ...take
  }: Omit<Take, "room" | "floor" | "column">,
) =>
  inRoom({
    ...take,
    hero,
    column: HALL.column - 6,
    stage(run) {
      alone(run)
      run.weapon = weapon
      run.stats = statsOf(run.heir, {}, { weapon })
      stage?.(run)
    },
  })
/** A lord falls, and the hero walks on into the next part. */
const deeper = (): Scene => {
  const taken = inRoom({ room: "bellChamber", ...OF_BOSS, column: 13 })
  const { screen } = taken.game
  if (screen.name !== "run") throw new Error("There is no run")
  // One that naps would sleep through it.
  const heir = { ...screen.run.heir, quirk: "storyteller" } as const
  Object.assign(screen.run, { heir, last: 4, gold: 412 })
  const isAt = () => screen.run.way?.isOpen && screen.run.hero.isGrounded
  let since = 0
  return {
    ...taken,
    skips: 110,
    steps: 1000,
    before() {
      const [lord] = screen.run.rooms[screen.run.at].foes
      Object.assign(lord, { health: 1, cracks: 2, safeSteps: 0, stunSteps: 60 })
      Object.assign(screen.run.hero, {
        x: lord.x - lord.width / 2 - 50,
        facing: 1,
        safeSteps: 999,
        health: 38,
      })
    },
    step(buttons, at) {
      const { run } = screen
      if (isAt()) since += 1
      const side = run.way?.side ?? "right"
      const goes = since > 90 && run.began === 0 ? { [side]: true } : {}
      stepRun(run, {
        ...buttons,
        attack: at % 24 >= 4 && at % 24 < 7 && at < 90,
        ...goes,
      })
      screen.run = onward(run)
    },
  }
}

const kinds = (Object.keys(foes) as FoeName[]).filter(
  (kind) => !(foes[kind] as FoeKind).isBoss,
)
const bosses: readonly [FoeName, RoomName][] = [
  ["tollcrab", "bellChamber"],
  ["eiderdowager", "dryingLoft"],
  ["huffkin", "organLoft"],
  ["hundredwight", "weighHouse"],
  ["stenotaph", "recordHall"],
]

const fallOf = (kind: FoeName, isLast: boolean) =>
  inRoom({
    stage(run) {
      alone(run)
      put(run, kind, { up: (foes[kind] as FoeKind).flies ? 1 : 0 })
      if (!isLast) put(run, "candleback", { away: 12, health: 40 })
    },
    press: strikeAt(4),
    steps: isLast ? 170 : 75,
  })

/** A foe breaks as what it is made of, nothing guards it, and the blow may be a hard one. */
const breakOf = (kind: FoeName, damage: number) =>
  inRoom({
    stage(run) {
      alone(run)
      const foe = put(run, kind, { up: (foes[kind] as FoeKind).flies ? 1 : 0 })
      foe.heldSteps = 30
      foe.health = 99
      put(run, "candleback", { away: 14, health: 90 })
    },
    press: strikeAt(4),
    after(_, run) {
      const [foe] = run.rooms[run.at].foes
      if (foe.id !== 50 || foe.health === 99) return
      foe.health = 1
      run.events = []
      hurtFoe(run, foe, damage, 1)
    },
    steps: 150,
  })

/** One of each fall at once. */
const breakTen = () =>
  inRoom({
    stage(run) {
      alone(run)
      const ten = kinds.filter((_, i) => i % 2 === 0).slice(0, 10)
      ten.forEach((kind, i) => {
        const away = (i % 2 ? 1 : -1) * (2 + Math.floor(i / 2) * 1.6)
        put(run, kind, { away }).heldSteps = 60
      })
      put(run, "candleback", { away: 14, health: 90 })
    },
    after(at, run) {
      if (at !== 12) return
      for (const foe of run.rooms[run.at].foes.slice(0, -1)) {
        hurtFoe(run, foe, 18, foe.x < run.hero.x ? -1 : 1)
      }
    },
    steps: 150,
  })

const break_ = (kind: PropName, hits: number) =>
  inRoom({
    stage(run) {
      alone(run)
      run.rooms[run.at].props = [
        { kind, id: 9, x: run.hero.x + 2 * CELL, y: run.hero.y, hits },
      ]
    },
    press: (at) => ({
      attack: at % 34 >= 4 && at % 34 < 7 && at < 34 * hits + 34,
    }),
    steps: 34 * hits + 84,
  })

/** The doorward at each of his doors, among foes that take a lot. */
const atDoor = (
  find: FindName | null,
  aways: readonly number[],
  press: Press,
  steps = 230,
) =>
  inRoom({
    hero: "doorward",
    stage(run) {
      alone(run)
      if (find) giveFind(run, find)
      aways.forEach((away, i) => {
        const kind = i % 2 ? "puddlewick" : "candleback"
        put(run, kind, { away, health: 400 }).stunSteps = 9999
      })
      run.hero.safeSteps = 9999
    },
    press,
    steps,
  })
const isIn = (at: number, from: number, long = 3) =>
  at >= from && at < from + long
const doorwardFilms = {
  "doorward-plain": () =>
    atDoor(null, [2, -2, 9], (at) => ({
      spell: isIn(at, 8) || isIn(at, 120),
      right: isIn(at, 14, 34),
      attack: isIn(at, 54),
    })),
  "doorward-shove": () =>
    atDoor(null, [9], (at) => ({
      spell: isIn(at, 8),
      left: isIn(at, 14, 26),
      right: isIn(at, 44, 44),
      dash: isIn(at, 60),
      attack: isIn(at, 104),
    })),
  "doorward-hatch": () =>
    atDoor("cellarHatch", [1.6, -1.2, 9], (at) => ({
      spell: isIn(at, 8) || isIn(at, 100),
      right: isIn(at, 14, 34),
      attack: isIn(at, 48) || isIn(at, 118),
    })),
  "doorward-hatch-ride": () =>
    atDoor("cellarHatch", [1.6, 9], (at) => ({
      spell: isIn(at, 8),
      attack: isIn(at, 20),
    })),
  "doorward-revolving": () =>
    atDoor("revolvingDoor", [5, -5, 7, 13], (at) => ({
      spell: isIn(at, 8) || isIn(at, 180),
      right: isIn(at, 14, 40),
      attack: isIn(at, 50, 120),
    })),
  "doorward-spare-room": () =>
    atDoor("spareRoom", [2, -2, 9], (at) => ({
      spell: isIn(at, 8) || isIn(at, 160),
      right: isIn(at, 14, 34),
      attack: isIn(at, 54),
    })),
  "doorward-lean": () =>
    atDoor(
      null,
      [],
      (at) => ({ spell: isIn(at, 8), right: isIn(at, 14, 6) }),
      70,
    ),
  "doorward-break-out": () =>
    atDoor(
      "spareRoom",
      [2, -2],
      (at) => ({
        spell: isIn(at, 8),
        right: isIn(at, 14, 34),
        attack: isIn(at, 54),
      }),
      440,
    ),
}
/** What the finds do that change how one moves, each in one go. */
const moveFilms: Record<string, () => Scene> = {
  "move-carpet": () =>
    inRoom({
      hero: "magpie",
      stage(run) {
        alone(run)
        giveFind(run, "flightyCarpet")
        put(run, "sloshpot", { away: 7, health: 60 }).stunSteps = 400
        put(run, "candleback", { away: 9.5, health: 60 }).stunSteps = 400
      },
      press: (at) => ({
        right: at < 34,
        jump: (at > 6 && at < 24) || (at > 80 && at < 94),
        dash: at === 26,
        left: at > 80 && at < 130,
      }),
      steps: 175,
    }),
  "move-mat": () =>
    inRoom({
      hero: "bellguard",
      stage(run) {
        alone(run)
        giveFind(run, "welcomeMat")
        giveFind(run, "sockThunder")
        for (const away of [3.4, 8, 12.6])
          put(run, "sloshpot", { away, health: 60 }).stunSteps = 400
      },
      press(at, run) {
        const next = run.rooms[run.at].foes.find(({ x }) => x > run.hero.x + 60)
        const [foe] = run.rooms[run.at].foes
        const to = run.hero.vy > 0 || !next ? (next ?? foe) : next
        return { right: !!to && to.x > run.hero.x + 8, jump: at > 6 }
      },
      steps: 170,
    }),
  "move-mirror": () =>
    inRoom({
      hero: "bellguard",
      stage(run) {
        alone(run)
        giveFind(run, "answeringMirror")
        put(run, "biter", { away: 5, health: 90 }).stunSteps = 10
      },
      press(_, run) {
        const [foe] = run.rooms[run.at].foes
        const isNear = foe && Math.abs(foe.x - run.hero.x) < 3 * CELL
        const isDue = isNear && foe.mood === "strike"
        const way = foe && foe.x < run.hero.x ? "left" : "right"
        return isDue ? { dash: run.step % 2 === 0, [way]: true } : {}
      },
      steps: 200,
    }),
  "move-nail": () =>
    inRoom({
      hero: "bellguard",
      stage(run) {
        alone(run)
        giveFind(run, "skyNail")
        giveFind(run, "moonInABucket")
        put(run, "sloshpot", { away: 1.7, health: 120 }).stunSteps = 400
        put(run, "candleback", { away: 2.8, health: 120 }).stunSteps = 400
      },
      press: (at) => ({
        attack: at % 24 < 2 && at > 5,
        jump: at > 32 && at < 44,
      }),
      steps: 200,
    }),
}

/** The hero has these finds, and swings at a crowd. */
const crowdWith = (
  finds: readonly FindName[],
  foesAt: readonly (readonly [FoeName, number, number])[],
  press: Press,
  hero: HeroName = "bellguard",
  steps = 200,
) =>
  inRoom({
    hero,
    stage(run) {
      alone(run)
      for (const find of finds) giveFind(run, find)
      for (const [kind, away, health] of foesAt) {
        put(run, kind, { away, health }).stunSteps = steps
      }
      run.hero.safeSteps = steps
    },
    press,
    steps,
  })
const swingsAt =
  (...times: readonly number[]): Press =>
  (at) => ({ attack: times.some((time) => at >= time && at < time + 3) })

/** The real game, with a family that has this much gold. */
const realGame = (gold: number) => {
  const legacy = { ...createOldFamily(5), gold }
  legacy.family.forEach((one, i) => Object.assign(one, { gold: 40 + i * 9 }))
  const saved = new Map([["legacy", JSON.stringify(legacy)]])
  return createGame({
    seed: 5,
    storage: {
      getItem: (key) => saved.get(key) ?? null,
      setItem: (key, value) => void saved.set(key, value),
    },
  })
}
const pressed = (buttons: Buttons, more: Partial<Buttons>): Buttons => ({
  ...NO_BUTTONS,
  ...buttons,
  ...more,
})
const goTo = (game: Game, name: string) => {
  for (let i = 0; i < 600 && game.screen.name !== name; i += 1) {
    game.step(pressed(NO_BUTTONS, { confirm: i % 20 === 0 }))
  }
}

const bossesFilms = Object.fromEntries(
  bosses.flatMap(([kind, room]) => [
    [
      `boss-comes-${kind}`,
      () => inRoom({ room, ...OF_BOSS, column: 3, steps: 130, isEntry: true }),
    ],
    [
      `boss-turns-${kind}`,
      () =>
        inRoom({
          room,
          ...OF_BOSS,
          column: 13,
          skips: 110,
          steps: 110,
          before(run) {
            for (const foe of run.rooms[run.at].foes) {
              foe.health = foes[foe.kind].health * 0.68 + 1
            }
            const [first] = run.rooms[run.at].foes
            first.safeSteps = 0
            Object.assign(run.hero, {
              x: first.x - 130,
              facing: 1,
              safeSteps: 99,
            })
          },
          press: (at, run) => {
            const [first] = run.rooms[run.at].foes
            if (run.step > 110 && first?.cracks === 0) {
              run.hero.x = first.x - first.width / 2 - 50
              run.hero.facing = 1
            }
            return { attack: at % 24 < 3 }
          },
          after(at, run) {
            // The pair turns on each other instead, if one is lured to.
            if (at !== 30 || kind !== "huffkin") return
            fallOut(run.rooms[run.at].foes[0], run)
          },
        }),
    ],
    [
      `boss-ends-${kind}`,
      () =>
        inRoom({
          room,
          ...OF_BOSS,
          column: 13,
          skips: 110,
          steps: 250,
          before(run) {
            const room = run.rooms[run.at]
            room.foes = room.foes.slice(0, 1)
            const [first] = room.foes
            Object.assign(first, { health: 1, cracks: 2, safeSteps: 0 })
            first.stunSteps = 30
            Object.assign(run.hero, {
              x: first.x - first.width / 2 - 50,
              facing: 1,
              safeSteps: 99,
            })
          },
          press(at, run) {
            // One that flies is brought down to where it can be hit.
            for (const foe of run.rooms[run.at].foes) {
              if (at < 30) foe.y = Math.max(foe.y, run.hero.y - 20)
            }
            return { attack: at % 24 >= 4 && at % 24 < 7 && at < 90 }
          },
        }),
    ],
  ]),
)

/** Somebody comes to the great door of a lord, waits a little, and goes in. */
const atLordDoor = (
  hall: RoomName,
  {
    isKnown = false,
    isSmall = false,
    seed = 1,
    hero = "bellguard" as HeroName,
  },
): Scene => {
  const part = bosses.findIndex(([, name]) => name === hall)
  const at = parts.findIndex(({ boss }) => boss === hall)
  if (part < 0) throw new Error("Nobody lives there")
  // A lodger comes from another part.
  const of = isSmall ? (at + 1) % parts.length : at
  const doorIn = (one: Run) =>
    one.lordDoors.find((door) => door.isSmall === isSmall && door.lord === hall)
  let run: Run | null = null
  for (let i = seed; !run && i < seed + 200; i += 1) {
    const made = newRun({
      seed: i,
      part: of,
      heir: { name: "Wren", hero, quirk: "goodNapper" },
      candles: isSmall ? ["lodger"] : [],
      met: isKnown ? [hall] : [],
    })
    if (doorIn(made)) run = made
  }
  const door = run && doorIn(run)
  if (!run || !door) throw new Error("No castle has this door")
  const { hero: one, rooms: built } = run
  run.at = door.room
  const room = built[door.room]
  Object.assign(room, { foes: [], siege: null, isVisited: true, color: 1 })
  const way = door.side === "left" ? -1 : 1
  // It drops in, as there may be a slope.
  const y = door.box.bottom - 3 * CELL
  const x = sillOf(door) - way * 10 * CELL
  Object.assign(one, { x, wasX: x, y, wasY: y, facing: way })
  const go = { [door.side]: true }
  let since = 0
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps: isKnown ? 210 : 270,
    step(buttons, step) {
      if (!run) return
      const isThere = Math.abs(one.x - sillOf(door)) < 2.6 * CELL
      if (isThere && run.at === door.room) since += 1
      const isPressing = since >= 50 && since < 54
      const walks = step > 20 && !isThere && run.at === door.room
      stepRun(run, { ...buttons, ...(walks ? go : {}), up: isPressing })
    },
  }
}
const lordDoorFilms = Object.fromEntries(
  bosses.flatMap(([, hall]) => [
    [`lord-door-${hall}`, () => atLordDoor(hall, {})],
    [`lord-known-${hall}`, () => atLordDoor(hall, { isKnown: true, seed: 9 })],
    [`lord-lodger-${hall}`, () => atLordDoor(hall, { isSmall: true })],
  ]),
)

const enterRealRoom = (): Scene => {
  const game = realGame(0)
  goTo(game, "run")
  if (game.screen.name !== "run") throw new Error("It never began")
  const { run } = game.screen
  const [exit] = run.castle.rooms[run.at].exits
  let isIn = false
  return {
    game,
    steps: 90,
    step(buttons, at) {
      const side = run.rooms[run.at].doors[0].side
      if (at === 40 && !isIn) {
        isIn = true
        enterRoom(run, exit.to, exit.by)
        return
      }
      // It comes in, takes a few steps, and looks around.
      const isGoing = !isIn || at < 60
      game.step(
        pressed(buttons, {
          right: isGoing && side === (isIn ? "left" : "right"),
          left: isGoing && side === (isIn ? "right" : "left"),
        }),
      )
    },
  }
}

/** Somebody gets into the washing. What happens then is up to `after`. */
const basket = (take: Partial<Take>): Scene =>
  inRoom({
    stage(run) {
      alone(run)
      const { hero, rooms, at } = run
      const piece = createPiece("washBasket", 9, hero.x + 120, hero.y)
      rooms[at].pieces.push(piece)
      run.heir = { ...run.heir, quirk: "storyteller" }
      run.homeward = { ways: [{ room: at, piece: 9 }], ride: null }
      run.gold = 412
    },
    press: (at) => ({ right: at < 12, up: at > 30 && at < 34 }),
    ...take,
  })

/** The first heir of all, who finds some gold and then a way home. */
const firstWayHome = (): Scene => {
  const game = createGame({
    seed: 5,
    storage: { getItem: () => null, setItem: () => {} },
  })
  goTo(game, "run")
  if (game.screen.name !== "run") throw new Error("It never began")
  const { run } = game.screen
  const [{ room, piece }] = run.homeward.ways
  const basket = run.rooms[room].pieces.find(({ id }) => id === piece)
  const x = basket?.x ?? 0
  return {
    game,
    steps: 560,
    step(buttons, at) {
      if (at === 30) run.gold = 7
      if (at === 170) {
        enterRoom(run, room, 0)
        Object.assign(run.rooms[room], { foes: [], siege: null })
        Object.assign(run.hero, { x: x - 300, wasX: x - 300 })
      }
      const goes = at > 200 && run.hero.x < x - 30
      game.step(
        pressed(buttons, { right: goes, up: at === 330, left: at === 480 }),
      )
    },
  }
}

/** The page after a run that ends so. */
const endOf = (ending: "home" | "fallen"): Scene => {
  const game = realGame(230)
  goTo(game, "run")
  if (game.screen.name === "run") {
    const { run } = game.screen
    Object.assign(run, { gold: 412, ending, endingSteps: 129 })
  }
  return { game, steps: 220, step: (buttons) => game.step(buttons) }
}

/** The hunter is so far from the hero, on the side where there is more room. */
const bringNear = (run: Run, away: number) => {
  const { foe } = huntOf(run)
  const { x, y } = run.hero
  const way = x > (run.rooms[run.at].grid[0].length * CELL) / 2 ? -1 : 1
  Object.assign(foe, { x: x + way * away, y: y - 90 })
  Object.assign(foe, { wasX: foe.x, wasY: foe.y })
}

/** The hunter is next door, in a real castle, and this is what it does then. */
const hunted = ({
  seed = 3,
  press = () => ({}),
  stage,
  before,
  after,
  steps = 300,
  isIn = false,
}: Readonly<{
  seed?: number
  press?: Press
  /** What there is from the first step on, and what is changed as the film begins. */
  stage?: (run: Run) => void
  before?: (run: Run) => void
  after?: (at: number, run: Run) => void
  steps?: number
  /** It is there already, and has seen the hero. */
  isIn?: boolean
}>): Scene => {
  const run = chased({ seed })
  run.gold = 900
  run.hasMap = true
  for (const { to } of run.castle.rooms[run.at].exits) {
    run.rooms[to].isVisited = true
  }
  stage?.(run)
  const waitsFor = () => isIn && huntOf(run).room !== run.at
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    step(buttons, at) {
      for (let i = 0; i < 900 && waitsFor(); i += 1) stepRun(run, buttons)
      stepRun(run, { ...buttons, ...press(at, run) })
      after?.(at, run)
    },
    steps,
    skips: 20,
    before: () => before?.(run),
  }
}

/** The war horse with one of the finds that only it is offered. */
const horseWith = (find: FindName, jumpAt = Infinity) =>
  inRoom({
    room: "bellChamber",
    ...OF_BOSS,
    hero: "warhorse",
    column: 3,
    steps: 190,
    stage(run) {
      alone(run)
      giveFind(run, find)
      put(run, "sloshpot", { away: 9, health: 60 })
      put(run, "candleback", { away: 12, health: 70 })
      put(run, "sloshpot", { away: 15, health: 60 })
      for (const foe of run.rooms[run.at].foes) foe.stunSteps = 999
    },
    press: (at) => ({
      right: at > 8,
      spell: at === 8,
      jump: at >= jumpAt && at < jumpAt + 90,
    }),
  })

export const scenes: Readonly<Record<string, () => Scene>> = {
  "horse-waits": () =>
    inRoom({
      room: "bellChamber",
      ...OF_BOSS,
      hero: "warhorse",
      column: 10,
      stage(run) {
        alone(run)
        // One that naps would sleep.
        run.heir = { ...run.heir, quirk: "storyteller" }
      },
      skips: 430,
      steps: 180,
    }),
  "horse-stamp": () =>
    inRoom({
      room: "bellChamber",
      ...OF_BOSS,
      hero: "warhorse",
      column: 3,
      steps: 130,
      stage(run) {
        alone(run)
        for (const away of [11.5, 14.6]) {
          put(run, "sloshpot", { away, health: 90 })
        }
        for (const foe of run.rooms[run.at].foes) foe.stunSteps = 999
      },
      press: (at) => ({
        right: at < 84,
        spell: at === 56 || at === 84,
      }),
    }),
  "horse-carousel": () => horseWith("carouselTicket"),
  "horse-fork": () => horseWith("toastingFork"),
  "horse-air": () => horseWith("weathervaneShoe", 34),
  ...Object.fromEntries(
    kinds.map((kind) => [`fall-${kind}`, () => fallOf(kind, false)]),
  ),
  ...Object.fromEntries(
    kinds.flatMap((kind) => [
      [`breaks-${kind}`, () => breakOf(kind, 8)],
      [`breaks-hard-${kind}`, () => breakOf(kind, 24)],
    ]),
  ),
  "breaks-ten": breakTen,
  ...lordDoorFilms,
  ...doorwardFilms,
  ...millerScenes,
  ...moveFilms,
  ...filmsOfBell({ inRoom, alone, put }),
  ...grandmotherFilms,
  last: () => fallOf("candleback", true),
  deeper,
  homeward: () => basket({ steps: 400 }),
  "homeward-first": firstWayHome,
  "homeward-hit": () =>
    basket({
      steps: 220,
      after(at, run) {
        if (at !== 130) return
        put(run, "candleback", { away: 2, health: 40 })
        hurtHero(run, 6, run.hero.x + 60)
      },
    }),
  champion: () =>
    inRoom({
      stage(run) {
        alone(run)
        const foe = crown(put(run, "candleback"))
        foe.health = 1
      },
      press: strikeAt(4),
      steps: 150,
    }),
  ...bossesFilms,
  "crowd-skittle": () =>
    crowdWith(
      ["oneSkittle"],
      [
        ["sloshpot", 1.6, 60],
        ["candleback", 4.2, 60],
        ["sloshpot", 7, 60],
      ],
      swingsAt(16, 90, 130),
    ),
  "crowd-kill": () =>
    crowdWith(
      ["oneSkittle", "dragonsLeftovers"],
      [
        ["sloshpot", 1.6, 1],
        ["candleback", 5, 60],
        ["sloshpot", 7.5, 60],
      ],
      swingsAt(16),
      "foxglove",
      120,
    ),
  "crowd-fork": () =>
    crowdWith(
      ["tuningFork", "eggshellCrown"],
      [
        ["candleback", 1.7, 200],
        ["sloshpot", 5, 200],
        ["candleback", 8, 200],
        ["sloshpot", -5, 200],
      ],
      swingsAt(16, 80),
      "grandmother",
      150,
    ),
  "crowd-needle": () =>
    crowdWith(
      ["darningNeedle", "eggshellCrown"],
      [
        ["candleback", 1.7, 200],
        ["sloshpot", 6, 200],
        ["sloshpot", 11, 200],
      ],
      (at, run) => ({
        ...swingsAt(16, 84, 172, 214)(at, run),
        right: (at > 44 && at < 76) || (at > 128 && at < 160),
      }),
      "bellguard",
      260,
    ),
  "crowd-pumpkin": () =>
    crowdWith(
      ["prizePumpkin", "pickledBees"],
      [
        ["candleback", 1.7, 200],
        ["sloshpot", 4, 200],
        ["sloshpot", 7.6, 200],
      ],
      swingsAt(12, 160),
      "bellguard",
      280,
    ),
  ...anglerFilms,
  hurt: () =>
    inRoom({
      stage(run) {
        alone(run)
        put(run, "biter", { away: 1, health: 90 })
        put(run, "candleback", { away: 12, health: 90 })
      },
      steps: 70,
    }),
  /** It is still far off in the room next door, and gets closer. */
  "hunter-nears": () =>
    hunted({
      steps: 420,
      stage(run) {
        const hunter = huntOf(run)
        const { foe, room } = hunter
        // The hero has just come in by the door behind which it is.
        const { exits } = run.castle.rooms[run.at]
        const { door } = exits.find(({ to }) => to === room) ?? exits[0]
        enterRoom(run, run.at, door)
        const away = farthestFrom(run.rooms[room].grid, foe)
        const part = 0.3
        const x = foe.x + (away.x - foe.x) * part
        Object.assign(foe, { x, y: away.y + foe.height / 2 })
        hunter.hasSeen = false
      },
      // Whoever goes a few steps sees the door that one came by.
      press: (at, run) => {
        const isLeft =
          run.hero.x < (run.rooms[run.at].grid[0].length * CELL) / 2
        return at < 30 ? { right: isLeft, left: !isLeft } : {}
      },
    }),
  "hunter-fights": () =>
    hunted({ isIn: true, steps: 900, before: (run) => bringNear(run, 560) }),
  /** Whoever keeps going gets away. */
  "hunter-loses": () =>
    hunted({
      isIn: true,
      steps: 420,
      before: (run) => bringNear(run, 420),
      press: (at) => ({ right: at < 60, left: at >= 60, jump: at % 50 < 14 }),
    }),
  /** Somebody gets into the basket as it comes in, and is off just before it strikes. */
  "hunter-homeward": () => {
    const run = chased({ seed: 6 })
    const [{ room, piece }] = run.homeward.ways
    return hunted({
      seed: 6,
      steps: 520,
      stage(run) {
        const { exits } = run.castle.rooms[room]
        const hunter = huntOf(run)
        const exit = exits.find(({ to }) => isOpenTo(run, to)) ?? exits[0]
        enterRoom(run, room, exit.door)
        const its = run.castle.rooms[exit.to].exits
        const by = its.findIndex(({ to }) => to === room)
        const { box } = run.rooms[exit.to].doors[by]
        Object.assign(hunter, { room: exit.to, to: null, lost: 0 })
        const x = (box.left + box.right) / 2
        Object.assign(hunter.foe, { x, y: (box.top + box.bottom) / 2 + 27 })
        const basket = run.rooms[room].pieces.find(({ id }) => id === piece)
        Object.assign(run.hero, { x: basket?.x, y: basket?.y, safeSteps: 0 })
      },
      press: (at) => ({ up: at > 80 && at < 84, left: at > 320 && at < 420 }),
    })
  },
  "hunter-is-beaten": () =>
    hunted({
      isIn: true,
      steps: 260,
      before(run) {
        bringNear(run, 70)
        huntOf(run).foe.health = 1
        huntOf(run).fresh = 1
      },
      press: (at, run) => {
        const { foe } = huntOf(run)
        if (at < 60) run.hero.facing = foe.x > run.hero.x ? 1 : -1
        return { attack: at % 24 < 3 && at < 200 }
      },
    }),
  "hero-falls": () =>
    inRoom({
      stage(run) {
        alone(run)
        put(run, "biter", { away: 1, health: 90 })
        run.hero.health = 1
      },
      steps: 112,
    }),
  chest: () => break_("chest", 3),
  trove: () => break_("trove", 5),
  jar: () => break_("jar", 1),
  find: () =>
    inRoom({
      stage(run) {
        alone(run)
        const { x, y } = run.hero
        run.finds.bundles.push({ room: run.at, x, y, age: 40 })
      },
      press: (at) => ({ up: at > 4 && at < 8, attack: at > 60 && at < 63 }),
      steps: 150,
    }),
  weapon: () =>
    inRoom({
      stage(run) {
        alone(run)
        run.rooms[run.at].stands = [
          { weapon: "steeple", x: run.hero.x + 30, y: run.hero.y },
        ]
      },
      press: (at) => ({ up: at > 12 && at < 16 }),
      steps: 90,
    }),
  "windup-key": () =>
    fightWith("windupKey", {
      hero: "magpie",
      stage(run) {
        put(run, "candleback", { away: 1.6, health: 60 }).stunSteps = 999
        put(run, "biter", { away: 7, health: 12 }).stunSteps = 999
        put(run, "candleback", { away: 9, health: 34 }).stunSteps = 999
      },
      press(at, run) {
        const [first] = run.rooms[run.at].foes
        const isFar = !!first && first.x - run.hero.x > 1.4 * CELL
        if (at < 70) return { attack: at % 6 < 3, right: isFar }
        return { right: at < 78, dash: at > 74 && at < 78 }
      },
      steps: 170,
    }),
  gong: () =>
    fightWith("gong", {
      stage(run) {
        put(run, "biter", { away: 4, health: 70 }).stunSteps = 0
        put(run, "candleback", { away: -3, health: 14 }).stunSteps = 999
        put(run, "candleback", { away: 6, health: 20 }).stunSteps = 999
        Object.assign(run.hero, { safeSteps: 0 })
      },
      // It waits for the lunge, and is there. It was hit twice before.
      press(at, run) {
        const [foe] = run.rooms[run.at].foes
        const isComing = foe?.mood === "strike" && foe.moodSteps === 13
        return { attack: [18, 58].includes(at) || isComing }
      },
      after(at, run) {
        if (at === 22 || at === 62) hurtHero(run, 8, run.hero.x + 60)
      },
      steps: 200,
    }),
  spell: () =>
    inRoom({
      stage: alone,
      press(at, run) {
        if (at === 14) run.spell = freshSpell("springCabbage")
        return {}
      },
      steps: 90,
    }),
  spellStools: () =>
    inRoom({
      stage(run) {
        alone(run)
        put(run, "candleback", { away: 3, health: 300 })
        put(run, "slipsmith", { away: 6, health: 300 })
        for (const foe of run.rooms[run.at].foes) foe.stunSteps = 900
        run.spell = freshSpell("flightOfStools")
      },
      press: (at) => ({
        conjure: at === 12,
        right: at > 14 && at < 130,
        left: at >= 130 && at < 200,
        jump: at > 34 && at % 27 < 14,
      }),
      steps: 230,
    }),
  spellShadow: () =>
    inRoom({
      stage(run) {
        alone(run)
        put(run, "candleback", { away: 7, health: 300 })
        put(run, "buttress", { away: 10, health: 300 })
        for (const foe of run.rooms[run.at].foes) foe.facing = -1
        run.spell = freshSpell("afraidOfItsShadow")
      },
      press: (at) => ({ conjure: at === 26, ...stirring(at) }),
      after: (_, run) => {
        run.hero.safeSteps = 2
      },
      steps: 330,
    }),
  spellTeeth: () =>
    inRoom({
      stage(run) {
        alone(run)
        put(run, "candleback", { away: 5, health: 300 })
        put(run, "slipsmith", { away: 8, health: 300 })
        put(run, "biter", { away: 10, health: 300, up: 3 })
        for (const foe of run.rooms[run.at].foes) foe.stunSteps = 900
        run.spell = freshSpell("secondBestTeeth")
      },
      press: (at) => ({ conjure: at === 12, ...stirring(at) }),
      steps: 270,
    }),
  "hall-counting": hall("countingRoom", 2, 10, strikeAt(20)),
  "hall-writing": hall("writingMachine", 3, 16, (at) => ({
    right: at < 150,
    jump: at % 40 < 12,
  })),
  "hall-torn": hall("tornDays", 13, 7, (at) => ({ right: at > 40 })),
  "hall-ironing": hall("ironingDay", 14, 16, strikeAt(20)),
  "hall-dolls": hall("dollsHouse", 10, 33, strikeAt(20)),
  "hall-chimneys": hall("chimneyRow", 12, 12, strikeAt(20)),
  "hall-vane": hall("vaneRoof", 13, 14, strikeAt(20)),
  "same-dance-quiet": same("danceFloor", 1, 24, 24),
  "same-dance-attic": same("danceFloor", 2, 24, 24),
  "same-well-attic": same("spikeWell", 2, 5, 16),
  "same-well-roofs": same("spikeWell", 3, 5, 16),
  "entrance-quiet": entrance(1, "foxglove"),
  "entrance-attic": entrance(2, "beekeeper"),
  "entrance-roofs": entrance(3, "miller"),
  "entrance-written": entrance(4, "warhorse"),
  upgrade() {
    const game = realGame(5000)
    goTo(game, "upgrades")
    return {
      game,
      steps: 110,
      skips: 20,
      step: (buttons, at) =>
        game.step(
          pressed(buttons, {
            up: at === 1 || at === 4,
            confirm: at === 16,
          }),
        ),
    }
  },
  summary: () => endOf("fallen"),
  "summary-home": () => endOf("home"),
  /** A coin makes it more than anybody before had. */
  record: () => {
    const game = realGame(0)
    goTo(game, "run")
    if (game.screen.name === "run") {
      const { run } = game.screen
      run.step = 60
      run.gold = 80
    }
    return {
      game,
      steps: 110,
      step(buttons, at) {
        if (at === 10 && game.screen.name === "run") game.screen.run.gold = 1204
        game.step(buttons)
      },
    }
  },
  door: enterRealRoom,
  ...witchScenes,
  "first-step"() {
    const game = realGame(0)
    goTo(game, "run")
    return {
      game,
      isFirst: true,
      steps: 130,
      step: (buttons, at) => game.step(pressed(buttons, { right: at > 60 })),
    }
  },
}
