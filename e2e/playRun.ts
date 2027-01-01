import { expect, type Page } from "@playwright/test"
import type { Buttons } from "../src/session/buttons"
import type { Game } from "../src/session/game"
import { CELL, SCREEN_HEIGHT, SCREEN_WIDTH } from "../src/sim/grid"
import { rooms } from "../src/sim/rooms"
import { readPicture } from "../src/sim/rooms/template"
import type { Run } from "../src/sim/state"
import { hurry } from "./hurry"
import { bringOldFamily } from "./oldFamily"
import { pressUntil } from "./press"

/** Says what is held in the next step, or that all of it is done. */
type Hands = (run: Run) => Partial<Buttons> | "done"

declare const game: Game
/** Plays with these hands until they are done, or it takes them too long. */
declare const playOn: (
  what: string,
  hands: Hands,
  isFight?: boolean,
) => Promise<void>

/** So many colors make up a room. If nothing of it is drawn, there are a few. */
const LEAST_COLORS = 20
/** Far more than there are on any way to the boss. */
const MOST_DOORS = 25
const BIG = { width: SCREEN_WIDTH, height: SCREEN_HEIGHT }
/** Small, as drawing is slow without a graphics card. */
const VIEW = { width: BIG.width / 6, height: BIG.height / 6 }

const doors = Object.fromEntries(
  Object.entries(rooms).map(([name, room]) => [name, readPicture(room).doors]),
)

/** Takes the place of the keys in a run, step by step: it goes the same each time. */
const takeHands = () => {
  const MOST_STEPS = 1500
  /** A page waits before it hears a key. Nothing is to be seen meanwhile. */
  const STEPS_ON_PAGES = 5
  const step = game.step.bind(game)
  let hands: Hands = () => ({})
  let isFighting = false
  Object.assign(game, {
    step(buttons: Buttons) {
      const { screen } = game
      if (screen.name !== "run") {
        for (let i = 0; i < STEPS_ON_PAGES && game.screen === screen; i += 1) {
          step(buttons)
        }
        return
      }
      const { hero, stats } = screen.run
      // It is hurt as any hero is, but doesn't fall. And only in a fight: at a door,
      // a blow would throw it out again.
      hero.health = stats.health
      if (!isFighting) hero.safeSteps = 2
      const held = hands(screen.run)
      step(held === "done" ? buttons : { ...buttons, ...held })
    },
  })
  Object.assign(window, {
    playOn: (what: string, next: Hands, isFight = false) =>
      new Promise<void>((resolve, reject) => {
        isFighting = isFight
        let steps = 0
        const stop = (end: () => void) => {
          hands = () => ({})
          isFighting = false
          end()
          return "done" as const
        }
        hands = (run) => {
          const held = next(run)
          if (held === "done") return stop(resolve)
          steps += 1
          if (steps < MOST_STEPS) return held
          const foes = run.rooms[run.at].foes.map(({ kind }) => kind)
          const who = foes.join(", ") || "no foe"
          return stop(() => reject(new Error(`Can't ${what}: ${who} is here`)))
        }
      }),
  })
}

/** Lets the foes do what they do for a while. */
const lookOn = (page: Page) =>
  page.evaluate(() => {
    let steps = 0
    return playOn("look on", () => ((steps += 1) > 30 ? "done" : {}))
  })

/**
 * Goes to one foe after another and hits it, now from this side, now from that, and now
 * from above, as some let nothing through from the side.
 */
export const winRoom = (page: Page) =>
  page.evaluate((cell) => {
    const SWING = 20
    let steps = 0
    let isAbove = false
    return playOn(
      "win the room",
      (run) => {
        const { hero } = run
        const { foes, grid, siege } = run.rooms[run.at]
        steps += 1
        if (foes.length === 0) {
          // More of them may be on their way.
          return siege?.state === "shut" ? {} : "done"
        }
        const [foe] = foes
        foe.health = Math.min(foe.health, 1)
        if (steps % SWING === 0) {
          const side = steps % (2 * SWING) === 0 ? 1 : -1
          const x = foe.x - side * (foe.width / 2 + hero.width / 2)
          const isWall =
            grid[Math.floor((foe.y - 1) / cell)]?.[Math.floor(x / cell)] ===
            "solid"
          isAbove = steps % (3 * SWING) === 0
          const top = foe.y - foe.height - cell / 2
          const place = isAbove
            ? { x: foe.x, y: top }
            : { x: isWall ? foe.x : x, y: foe.y }
          Object.assign(hero, { ...place, vx: 0, vy: 0, isGrounded: false })
          hero.facing = side
        }
        return { attack: steps % SWING < 4, down: isAbove }
      },
      true,
    )
  }, CELL)

/** Goes out by the door on the shortest way to the boss. */
const goOn = (page: Page) =>
  page.evaluate((doors) => {
    let from = -1
    let held: Partial<Buttons> = {}
    return playOn("get out by the door", (run) => {
      const { castle, hero, at } = run
      const isShut = run.lordDoors.some(
        ({ room, state }) => room === at && state === "shut",
      )
      if (from >= 0) {
        if (at !== from) return "done"
        // The great door of a lord is opened by the key that takes things up.
        return { ...held, up: isShut && run.step % 12 < 3 }
      }
      from = at
      const away = new Map([[castle.boss, 0]])
      for (const [room, doorsAway] of away) {
        for (const { to } of castle.rooms[room].exits) {
          if (!away.has(to)) away.set(to, doorsAway + 1)
        }
      }
      const { exits, template } = castle.rooms[at]
      const awayBy = ({ to }: (typeof exits)[number]) =>
        away.get(to) ?? Infinity
      const [exit] = exits.toSorted((a, b) => awayBy(a) - awayBy(b))
      const { side, box: door } = doors[template][exit.door]
      hero.x = (door.left + door.right) / 2
      hero.y = side === "bottom" ? door.top + hero.height : door.bottom
      hero.vy = side === "top" ? -20 : 0
      const lords = run.lordDoors.find(
        ({ room, to }) => room === at && to === exit.to,
      )
      if (lords && lords.state === "shut") {
        // It stands before it, and runs against it in vain.
        hero.x = side === "left" ? door.right + 120 : door.left - 120
      }
      held = { [side === "top" ? "jump" : side]: true }
      return held
    })
  }, doors)

/** Out of the hall of a lord who has fallen, into the next part of the castle. */
export const goDeeper = async (page: Page) => {
  await page.evaluate(() => {
    let part = -1
    let isAtWay = false
    return playOn("go deeper", (run) => {
      const { way, hero } = run
      if (part < 0) part = run.part
      if (run.part > part) return "done"
      if (!way?.isOpen) return {}
      if (!isAtWay) {
        hero.x = (way.box.left + way.box.right) / 2
        hero.y = way.box.bottom
      }
      isAtWay = true
      return { [way.side]: true }
    })
  })
  // The page between them stays until the first room behind it is painted.
  await page.waitForFunction(
    () =>
      game.screen.name === "run" &&
      game.screen.run.step > game.screen.run.began + 1,
  )
}

/** Where the hero is, and whether the boss is there. */
const roomNow = (page: Page) =>
  page.evaluate(() => {
    if (game.screen.name !== "run") throw new Error("There is no run")
    const { castle, at } = game.screen.run
    return { name: castle.rooms[at].template, isLast: at === castle.boss }
  })

/** Whether the gates have come down, or will before the door of a lord has opened. */
const isShutIn = (page: Page) =>
  page.evaluate(() => {
    if (game.screen.name !== "run") return false
    const { rooms, at, lordDoors } = game.screen.run
    const { siege } = rooms[at]
    const isBeforeLord = lordDoors.some(({ room }) => room === at)
    return siege?.state === "shut" || (siege?.state === "open" && isBeforeLord)
  })

/**
 * Only those who are there already, and no wave after them: a slow computer takes a minute
 * for all of a hall. `castle.spec.ts` fights through the waves of one of the first rooms.
 */
const sendFewer = (page: Page) =>
  page.evaluate(() => {
    if (game.screen.name !== "run") return
    const { rooms, at } = game.screen.run
    rooms[at].siege?.waves.splice(0)
  })

/** How many colors the room has, if those that are nearly the same are one. */
const colorsOf = async (page: Page) => {
  // What is shown over the room, at its top and its bottom, isn't the room.
  const clip = {
    x: 0,
    y: VIEW.height / 4,
    width: VIEW.width,
    height: VIEW.height / 2,
  }
  const picture = (await page.screenshot({ clip })).toString("base64")
  return page.evaluate(async (data) => {
    const image = new Image()
    image.src = `data:image/png;base64,${data}`
    await image.decode()
    const { width, height } = image
    const context = new OffscreenCanvas(width, height).getContext("2d")!
    context.drawImage(image, 0, 0)
    const { buffer } = context.getImageData(0, 0, width, height).data
    return new Set(new Uint32Array(buffer).map((color) => color & 0xf0f0f0))
      .size
  }, picture)
}

/** Waits until the room is drawn. */
export const seeRoom = (page: Page, name: string) =>
  expect
    .poll(() => colorsOf(page), {
      message: name,
      intervals: [100],
    })
    .toBeGreaterThan(LEAST_COLORS)

/** Begins a run whose hero does what the test says. */
export const beginRun = async (page: Page) => {
  await page.setViewportSize(VIEW)
  await hurry(page)
  await bringOldFamily(page, 5)
  await page.goto("/?debug&seed=5")
  await expect(page.locator("html[data-started]")).toBeAttached()
  await page.evaluate(takeHands)
  await pressUntil(page, "run")
}

/**
 * Goes through one door after another to the boss, and does this in each room before.
 * In all of them the foes do what they do for a while. Tells the name of the last.
 */
export const goToBoss = async (
  page: Page,
  visit: (name: string, doorsPassed: number) => Promise<void>,
) => {
  for (let i = 0; ; i += 1) {
    expect(i, "how often it went through a door").toBeLessThan(MOST_DOORS)
    const { name, isLast } = await roomNow(page)
    await lookOn(page)
    if (isLast) return name
    await visit(name, i)
    // The gates stay down until all are gone.
    if (await isShutIn(page)) {
      await sendFewer(page)
      await winRoom(page)
    }
    await goOn(page)
  }
}
