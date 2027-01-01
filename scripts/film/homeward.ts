import { createGame } from "@/src/session/game"
import { enterRoom } from "@/src/sim/doors"
import { createPiece } from "@/src/sim/furniture/piece"
import { hurtHero } from "@/src/sim/hurt"
import { goTo, pressed } from "./realGame"
import { alone, inRoom, put, type Scene, type Take } from "./stage"

/* The ways home by the washing. */

/** Somebody gets into the washing. What happens then is up to `after`. */
const basket = (take: Partial<Take>): Scene =>
  inRoom({
    stage(run) {
      alone(run)
      const { hero, rooms, at } = run
      const piece = createPiece("washBasket", 9, hero.x + 120, hero.y)
      rooms[at].pieces.push(piece)
      run.ringer = { ...run.ringer, quirk: "storyteller" }
      run.homeward = { ways: [{ room: at, piece: 9 }], ride: null }
      run.gold = 412
    },
    press: (at) => ({ right: at < 12, up: at > 30 && at < 34 }),
    ...take,
  })

/** The first ringer of all, who finds some gold and then a way home. */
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

export const homewardFilms: Readonly<Record<string, () => Scene>> = {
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
}
