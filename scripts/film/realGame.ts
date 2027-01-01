import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import { createGame, type Game } from "@/src/session/game"
import { enterRoom } from "@/src/sim/doors"
import { createOldFamily } from "../../test/sim/family"
import type { Scene } from "./stage"

/* The real game with its pages, and not a run alone. */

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

export const pressed = (buttons: Buttons, more: Partial<Buttons>): Buttons => ({
  ...NO_BUTTONS,
  ...buttons,
  ...more,
})

export const goTo = (game: Game, name: string) => {
  for (let i = 0; i < 600 && game.screen.name !== name; i += 1) {
    game.step(pressed(NO_BUTTONS, { confirm: i % 20 === 0 }))
  }
}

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

export const realGameFilms: Readonly<Record<string, () => Scene>> = {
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
