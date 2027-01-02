import { enterRoom } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import { farthestFrom } from "@/src/sim/hunter/flight"
import { isOpen } from "@/src/sim/foes/vespergilt"
import { isOpenTo } from "@/src/sim/hunter/roads"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { chased as runFrom, huntOf } from "../../test/sim/hunter/hunts"
import { createFoe } from "@/src/sim/stepFoes"
import { walkIn } from "../../test/bot/unhurt"
import { gameOf, type Press, type Scene } from "./stage"

/* The hunter: how it nears, fights, and is got rid of. */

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
  const run = runFrom({ seed })
  run.gold = 900
  run.hasMap = true
  for (const { to } of run.castle.rooms[run.at].exits) {
    run.rooms[to].isVisited = true
  }
  stage?.(run)
  const waitsFor = () => isIn && huntOf(run).room !== run.at
  return {
    game: gameOf(run),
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

export const hunterFilms: Readonly<Record<string, () => Scene>> = {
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
  /** The hero walks into the room in which it waits. */
  "hunter-notices": () =>
    hunted({
      seed: 10,
      steps: 110,
      stage(run) {
        const hunter = huntOf(run)
        const { room, foe } = hunter
        const [{ door }] = run.castle.rooms[room].exits
        enterRoom(run, room, door)
        bringNear(run, 400)
        // As if nobody had been here before.
        Object.assign(hunter, { mood: "prowls", appetite: 0.9 })
        foe.y -= 60
      },
    }),
  "hunter-fights": () =>
    hunted({ isIn: true, steps: 900, before: (run) => bringNear(run, 560) }),
  /** Each hit does it good, and it has a longer breath once it is hurt. */
  "hunter-feeds": () =>
    hunted({
      isIn: true,
      steps: 420,
      before(run) {
        bringNear(run, 300)
        huntOf(run).foe.health = 560
        // No blow throws it out by the door that it stands at.
        Object.assign(run.stats, { health: 400, weight: 1e6 })
        Object.assign(run.hero, { health: 400, safeSteps: 0 })
      },
    }),
  /** Somebody strikes it in its open purse, and steps back to see what comes of that. */
  "hunter-bursts": () => {
    const run = walkIn("tollcrab", "bellguard", 3)
    run.hunter = null
    const { hero } = run
    const foe = createFoe("vespergilt", 9999, hero.x + 420, hero.y - 60)
    run.rooms[run.at].foes = [foe]
    return {
      game: gameOf(run),
      steps: 420,
      skips: 20,
      step(buttons) {
        hero.safeSteps = 1e6
        // It opens its purse, whatever it would rather do.
        if (foe.mood === "windup" && ["rush", "drop"].includes(foe.attack))
          foe.attack = "purse"
        const isOff = foe.attack === "stung"
        const isNow = isOpen(foe) && foe.moodSteps > 30
        stepRun(run, {
          ...buttons,
          attack: isNow && foe.moodSteps % 24 < 3,
          left: isOff && hero.x < foe.x && foe.x - hero.x < 420,
          right: isOff && hero.x > foe.x && hero.x - foe.x < 420,
        })
      },
    }
  },
  /** It comes as a bat, and then shows all that it can do, one thing after the other. */
  "hunter-acts": () => {
    const run = walkIn("tollcrab", "bellguard", 3)
    run.hunter = null
    const { hero } = run
    const { grid } = run.rooms[run.at]
    hero.x = (grid[0].length * CELL) / 2
    const foe = createFoe("vespergilt", 9999, hero.x + 700, hero.y - 240)
    const kept = [{ hero: "miller", name: "Wren", gold: 50 } as const]
    Object.assign(foe, { hoard: { gold: 400, kept, cunning: 2 } })
    run.rooms[run.at].foes = [foe]
    const shows = ["rush", "purse", "drop", "throw", "baits", "rain"]
    let shown = 0
    return {
      game: gameOf(run),
      steps: 1260,
      skips: 20,
      step(buttons) {
        Object.assign(hero, { safeSteps: 1e6, health: run.stats.health })
        // Somebody keeps off as it stands there, to where there is more room.
        const isNear = foe.attack === "stands" && Math.abs(hero.x - foe.x) < 300
        const isLeft = hero.x < (grid[0].length * CELL) / 2
        stepRun(run, {
          ...buttons,
          left: isNear && !isLeft,
          right: isNear && isLeft,
        })
        if (foe.mood !== "windup" || foe.moodSteps > 0) return
        if (!["rush", "purse", "drop", "throw"].includes(foe.attack)) return
        const attack = shows[shown]
        if (!attack) return
        shown += 1
        // One of them is a go of its own, so it is seen to be worn out.
        Object.assign(foe, { attack, solo: attack, cracks: 1 })
      },
    }
  },
  /** Somebody has got out of its room, and its eyes close. */
  "hunter-eyes": () => {
    let held = { x: 0, y: 0 }
    return hunted({
      steps: 420,
      stage(run) {
        const hunter = huntOf(run)
        const { exits } = run.castle.rooms[run.at]
        const { door } = exits.find(({ to }) => to === hunter.room) ?? exits[0]
        enterRoom(run, run.at, door)
        held = farthestFrom(run.rooms[hunter.room].grid, hunter.foe)
        Object.assign(hunter.foe, held)
      },
      // It is held up there.
      after(_, run) {
        Object.assign(huntOf(run).foe, held)
      },
      press: (at, run) => {
        const { grid } = run.rooms[run.at]
        const isLeft = run.hero.x < (grid[0].length * CELL) / 2
        return at < 60 ? { right: isLeft, left: !isLeft } : {}
      },
    })
  },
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
    const run = runFrom({ seed: 6 })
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
      },
      press: (at, run) => {
        const { foe } = huntOf(run)
        if (at < 60) run.hero.facing = foe.x > run.hero.x ? 1 : -1
        return { attack: at % 24 < 3 && at < 200 }
      },
    }),
}
