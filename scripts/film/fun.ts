import { CELL } from "@/src/sim/grid"
import { enterRoom } from "@/src/sim/doors"
import { placeFun } from "@/src/sim/fun"
import { createFun } from "@/src/sim/fun/fun"
import { hunterOf } from "@/src/sim/hunter/hunter"
import { stepRun } from "@/src/sim/run"
import { heroes } from "@/src/sim/heroes"
import { newRun } from "../../test/sim/play"
import { placesIn } from "@/src/sim/stands"
import { chased } from "../../test/sim/hunter/hunts"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/*
 * The ideas that are only tried out: see docs/reports/fun.md.
 */

const PAINTS = 260

/** Somebody in the next castle has the hat of Odalys on. */
const avenger = (seed: number) => {
  const run = newRun({
    seed,
    heir: { name: "Tansy Pepperpot", hero: "magpie", quirk: "storyteller" },
    stats: { ...heroes.magpie.stats, health: 400, airJumps: 2 },
    left: {
      hasWon: false,
      last: {
        name: "Odalys Pepperpot",
        hero: "grandmother",
        lost: 420,
        felledBy: { type: "foe", kind: "candleback", isChampion: false },
      },
    },
  })
  run.fun = createFun("lucky")
  run.hasMap = true
  for (const room of run.rooms) room.traps = []
  placeFun(run)
  return run
}

export const funFilms = {
  /** It struts about, until it sees a face that it knows. */
  "fun-lucky": () => {
    const run = avenger(5)
    return {
      game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
      steps: PAINTS + 420,
      skips: 20,
      step(buttons, shown) {
        // All stands still until the room is painted.
        const at = shown - PAINTS
        if (at < 0) return
        const lucky = run.fun?.lucky
        const foe = run.rooms[run.at].foes.find(({ id }) => id === lucky?.id)
        const { hero } = run
        const door = lucky
          ? run.castle.rooms[run.at].exits.findIndex(
              ({ to }) => to === lucky.room,
            )
          : -1
        const box = run.rooms[run.at].doors[door]?.box
        const wide = run.rooms[run.at].grid[0].length * CELL
        const to =
          foe ??
          (box && {
            x:
              box.left === 0
                ? -200
                : box.right === wide
                  ? wide + 200
                  : (box.left + box.right) / 2,
            y: box.bottom,
          })
        const isOff = !!to && at > 20
        const way = to && to.x < hero.x ? -1 : 1
        const far = to ? Math.abs(to.x - hero.x) : 0
        const isHigher = !!to && to.y < hero.y - 50
        const isStuck = Math.abs(hero.vx) < 1 && at % 30 < 15
        stepRun(run, {
          ...buttons,
          left: isOff && way < 0,
          right: isOff && way > 0,
          down: !!to && to.y > hero.y + 60 && far < 300 && at % 20 < 8,
          jump: isOff && (isHigher || isStuck) && at % 34 < 22,
          attack: !!foe && far < 130 && at % 12 < 4,
        })
      },
      before() {
        const lucky = run.fun?.lucky
        const foe =
          lucky && run.rooms[lucky.room].foes.find(({ id }) => id === lucky.id)
        if (!foe) throw new Error("Nobody was lucky")
        const far = ({ x, y }: { x: number; y: number }) =>
          Math.abs(Math.abs(x - foe.x) - 380) + 9 * Math.abs(y - foe.y)
        const [place] = placesIn(run.rooms[lucky.room]).toSorted(
          (a, b) => far(a) - far(b),
        )
        enterRoom(run, lucky.room, place)
        run.hero.safeSteps = 1e9
      },
    }
  },
  /** One takes it up, and all who hear it come. */
  "fun-teapot": () => {
    const run = newRun({
      seed: 3,
      gone: 3,
      heir: { name: "Tansy Pepperpot", hero: "magpie", quirk: "storyteller" },
      stats: { ...heroes.magpie.stats, health: 400 },
    })
    run.fun = createFun("teapot")
    run.hasMap = true
    placeFun(run)
    return {
      game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
      steps: PAINTS + 640,
      skips: 20,
      step(buttons, shown) {
        const at = shown - PAINTS
        if (at < 0) return
        const { hero } = run
        const pot = run.fun?.pot
        const to = pot?.isCarried
          ? run.rooms[run.at].foes.toSorted(
              (a, b) => Math.abs(a.x - hero.x) - Math.abs(b.x - hero.x),
            )[0]
          : pot
        const far = to ? to.x - hero.x : 0
        const isFoe = !!pot?.isCarried
        const isOff = at > 30 && Math.abs(far) > (isFoe ? 90 : 20)
        stepRun(run, {
          ...buttons,
          up: !!pot && !isFoe && at > 60 && Math.abs(far) < 50,
          left: isOff && far < 0,
          right: isOff && far > 0,
          jump: isOff && Math.abs(hero.vx) < 1 && at % 30 < 15,
          attack: isFoe && !!to && Math.abs(far) < 130 && at % 14 < 4,
        })
      },
      before() {
        const pot = run.fun?.pot
        if (!pot) throw new Error("There is no teapot")
        const far = ({ x, y }: { x: number; y: number }) =>
          Math.abs(Math.abs(x - pot.x) - 300) + 9 * Math.abs(y - pot.y)
        const [place] = placesIn(run.rooms[pot.room]).toSorted(
          (a, b) => far(a) - far(b),
        )
        run.rooms[pot.room].foes = []
        enterRoom(run, pot.room, place)
      },
    }
  },
  /** Three handfuls, and two blows while it counts. */
  "fun-bait": () => {
    const run = chased({ seed: 5 })
    run.fun = createFun("bait")
    run.gold = 640
    run.hasMap = true
    const hunter = hunterOf(run)
    if (!hunter) throw new Error("Nobody hunts here")
    let struck = 0
    return {
      game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
      steps: PAINTS + 620,
      skips: 20,
      step(buttons, shown) {
        const at = shown - PAINTS
        if (at < 0) return
        for (let i = 0; i < 900 && hunter.room !== run.at; i += 1) {
          stepRun(run, buttons)
        }
        const { hero } = run
        const isCounting = hunter.foe.attack === "counts"
        const counted = run.fun?.bait?.counted ?? 0
        const way = hunter.foe.x < hero.x ? -1 : 1
        const far = Math.abs(hunter.foe.x - hero.x)
        const isNear = far < 110
        const strikes = isCounting && isNear && counted > 70
        if (strikes) struck += 1
        const isOff = at >= 90 && !isCounting && far < 260
        const goes = isCounting && !isNear && counted > 40
        stepRun(run, {
          ...buttons,
          down: at >= 8 && at < 86,
          left: (isOff && way > 0) || (goes && way < 0),
          right: (isOff && way < 0) || (goes && way > 0),
          attack: strikes && struck % 8 < 4,
        })
      },
      before() {
        const wide = run.rooms[run.at].grid[0].length * CELL
        run.hero.x += run.hero.x > wide / 2 ? -560 : 560
        const { foe } = hunter
        const x = run.hero.x + (run.hero.x > wide / 2 ? -620 : 620)
        const y = run.hero.y - 200
        Object.assign(foe, { x, y, wasX: x, wasY: y })
      },
    }
  },
} satisfies Record<string, () => Scene>
