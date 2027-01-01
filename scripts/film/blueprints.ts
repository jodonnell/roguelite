import { createGame } from "@/src/session/game"
import { NO_BUTTONS } from "@/src/session/buttons"
import type { Item } from "@/src/sim/gear"
import { createWardrobe, PRICES } from "@/src/sim/gear/wardrobe"
import { createLegacy } from "@/src/sim/legacy"
import { createOldFamily } from "@/test/sim/family"
import { hurtHero } from "@/src/sim/hurt"
import { put } from "@/src/sim/secrets/secret"
import { inRoom, type Scene } from "./scenes"

/* A blueprint from where it is found to where it is made. */

const FOUND: readonly Item[] = [
  { piece: "knockerCap", tier: 0 },
  { piece: "puddleSkippers", tier: 1 },
]

/** It comes down a few steps away, and the hero walks there. */
const lies = (item: Item) => () =>
  inRoom({
    stage(run) {
      run.rooms[run.at].foes = []
      run.rooms[run.at].props = []
      run.hunter = null
      run.gold = 64
      const { x, y } = run.hero
      run.gear.lying = [{ room: run.at, x: x + 330, y, item, age: 0 }]
      run.events.push({ type: "printLeft", ...item, x: x + 330, y })
    },
    press: (at) => ({ right: at > 90 && at < 122 }),
    steps: 260,
  })

/** It is carried past a way home, by somebody who has little health left. */
const carried =
  (part: number, press: (at: number) => object, falls = false) =>
  () =>
    inRoom({
      stage(run) {
        run.rooms[run.at].foes = []
        run.rooms[run.at].props = []
        run.hunter = null
        run.gold = 412
        run.gear.prints = [...FOUND]
        run.hero.health = Math.ceil(run.stats.health * part)
        const { x, y } = run.hero
        const piece = put({ run }, run.at, "washBasket", { x: x + 560, y })
        run.homeward = { ways: [{ room: run.at, piece }], ride: null }
      },
      after(at, run) {
        if (falls && at === 40) hurtHero(run, 999, run.hero.x + 50)
      },
      press,
      steps: falls ? 110 : 230,
    })

const familyWith = (gear: Partial<ReturnType<typeof createWardrobe>>) => {
  const legacy = {
    ...createLegacy(5),
    ...createOldFamily(),
    gold: PRICES[0] + 60,
    levels: { whetstone: 1 },
  }
  legacy.gear = { ...createWardrobe(), ...gear }
  const saved = new Map([["legacy", JSON.stringify(legacy)]])
  return createGame({
    seed: 5,
    storage: {
      getItem: (key) => saved.get(key) ?? null,
      setItem: (key, value) => void saved.set(key, value),
    },
  })
}
const goTo = (game: ReturnType<typeof familyWith>, name: string) => {
  for (let i = 0; i < 900 && game.screen.name !== name; i += 1) {
    game.step({ ...NO_BUTTONS, confirm: i % 20 === 0 })
  }
}

const ends = (ending: "home" | "fallen") => (): Scene => {
  const game = familyWith({})
  goTo(game, "run")
  if (game.screen.name === "run") {
    const { run } = game.screen
    run.gear.prints = [...FOUND]
    Object.assign(run, { gold: 412, ending, endingSteps: 129 })
  }
  return { game, steps: 240, step: (buttons) => game.step(buttons) }
}

export const blueprintScenes = {
  /** The window in the spare room that shows how to hit what flies. */
  "blueprint-window": () =>
    inRoom({
      room: "spareRoom",
      column: 22,
      floor: 14,
      stage(run) {
        run.hunter = null
        run.gone = 0
      },
      steps: 200,
    }),
  "blueprint-lead": lies(FOUND[0]),
  "blueprint-starlight": lies({ piece: "paperCrown", tier: 4 }),
  /** On its back, and at the basket that would take it home. */
  "blueprint-carried": carried(1, (at) => ({
    right: at > 30 && at < 84,
    jump: at > 50 && at < 60,
  })),
  "blueprint-danger": carried(0.2, (at) => ({ right: at > 30 && at < 60 })),
  "blueprint-falls": carried(0.2, () => ({}), true),
  "blueprint-home": ends("home"),
  "blueprint-lost": ends("fallen"),
  /** The hen leads to the wardrobe, and there it is made. */
  "blueprint-made"(): Scene {
    const game = familyWith({
      prints: {
        knockerCap: [0],
        quoitCuff: [0],
        ropeGirdle: [0, 1],
        puddleSkippers: [1],
        jarOfDusk: [0],
        kiteJacket: [1],
      },
      has: { quoitCuff: 0, ropeGirdle: 0 },
      outfit: { hand: "quoitCuff", body: "ropeGirdle" },
    })
    goTo(game, "upgrades")
    return {
      game,
      steps: 300,
      step(buttons, at) {
        const confirm = at === 70 || at === 200
        game.step({ ...buttons, confirm })
      },
    }
  },
}
