import { expect, type Page, test } from "@playwright/test"
import type { Buttons } from "../src/session/buttons"
import type { Game } from "../src/session/game"
import { CELL, ROOM_COLUMNS, ROOM_ROWS } from "../src/sim/grid"
import { rooms } from "../src/sim/rooms"
import { readPicture, SIDES } from "../src/sim/rooms/template"
import type { Run } from "../src/sim/state"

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
/** How many times as fast as usual the time goes by for the game. */
const PACE = 8
const BIG = { width: ROOM_COLUMNS * CELL, height: ROOM_ROWS * CELL }
/** Small, as drawing is slow without a graphics card. */
const VIEW = { width: BIG.width / 6, height: BIG.height / 6 }

const doors = Object.fromEntries(
  Object.entries(rooms).map(([name, { picture }]) => [
    name,
    readPicture(picture).doors,
  ]),
)

const hurry = (pace: number) => {
  const now = performance.now.bind(performance)
  performance.now = () => now() * pace
}

/** Takes the place of the keys in a run, step by step: it goes the same each time. */
const takeHands = () => {
  const MOST_STEPS = 1500
  const step = game.step.bind(game)
  let hands: Hands = () => ({})
  let isFighting = false
  Object.assign(game, {
    step(buttons: Buttons) {
      const { screen } = game
      if (screen.name !== "run") return step(buttons)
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
    return playOn("look on", () => ((steps += 1) > 60 ? "done" : {}))
  })

/** Goes to one foe after another, now on this side of it and now on that, and hits it. */
const winRoom = (page: Page) =>
  page.evaluate((cell) => {
    const SWING = 20
    let steps = 0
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
          Object.assign(hero, { x: isWall ? foe.x : x, y: foe.y, vx: 0, vy: 0 })
          hero.facing = side
        }
        return { attack: steps % SWING < 4 }
      },
      true,
    )
  }, CELL)

/** Goes out by the door on the shortest way to the boss. */
const goOn = (page: Page) =>
  page.evaluate(
    ({ doors, sides }) => {
      let from = -1
      let held: Partial<Buttons> = {}
      return playOn("get out by the door", (run) => {
        const { castle, hero, at } = run
        if (from >= 0) return at === from ? held : "done"
        from = at
        const away = new Map([[castle.boss, 0]])
        for (const [room, doorsAway] of away) {
          for (const next of Object.values(castle.rooms[room].exits)) {
            if (!away.has(next)) away.set(next, doorsAway + 1)
          }
        }
        const { exits, template } = castle.rooms[at]
        const awayBy = (side: (typeof sides)[number]) =>
          away.get(exits[side] ?? -1) ?? Infinity
        const [side] = sides.toSorted((a, b) => awayBy(a) - awayBy(b))
        const door = doors[template][side]
        if (!door) throw new Error(`${template} has no door at the ${side}`)
        hero.x = (door.left + door.right) / 2
        hero.y = side === "bottom" ? door.top + hero.height : door.bottom
        hero.vy = side === "top" ? -20 : 0
        held = { [side === "top" ? "jump" : side]: true }
        return held
      })
    },
    { doors, sides: SIDES },
  )

const roomNow = (page: Page) =>
  page.evaluate(() => {
    if (game.screen.name !== "run") throw new Error("There is no run")
    const { castle, at } = game.screen.run
    return { name: castle.rooms[at].template, isLast: at === castle.boss }
  })

/** Whether the gates have come down behind the hero. */
const isShutIn = (page: Page) =>
  page.evaluate(
    () =>
      game.screen.name === "run" &&
      game.screen.run.rooms[game.screen.run.at].siege?.state === "shut",
  )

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

/** Presses a key until this is shown, whatever pages there are before it. */
const pressUntil = (page: Page, screen: string) =>
  expect(async () => {
    await page.keyboard.press("Enter", { delay: 40 })
    expect(await page.evaluate(() => game.screen.name)).toBe(screen)
  }).toPass({ intervals: [50] })

test("a run goes from room to room, past the boss and on to the next heir", async ({
  page,
}) => {
  // It is long, and a busy computer draws it several times as slowly.
  test.setTimeout(90_000)
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  await page.setViewportSize(VIEW)
  await page.addInitScript(hurry, PACE)
  await page.goto("/?debug&seed=5")
  await expect(page.locator("html[data-started]")).toBeAttached()
  await page.evaluate(takeHands)
  await pressUntil(page, "run")

  for (let i = 0, isLast = false; !isLast; i += 1) {
    expect(i, "how often it went through a door").toBeLessThan(MOST_DOORS)
    const room = await roomNow(page)
    isLast = room.isLast
    await test.step(room.name, async () => {
      await lookOn(page)
      // To fight in all of them would take twice as long, and show little more.
      if (i % 2 === 1 || isLast || (await isShutIn(page))) await winRoom(page)
      await expect
        .poll(() => colorsOf(page), {
          message: room.name,
          intervals: [100],
          timeout: 20_000,
        })
        .toBeGreaterThan(LEAST_COLORS)
      expect(errors, room.name).toEqual([])
      if (!isLast) await goOn(page)
    })
  }
  await expect
    .poll(() => page.evaluate(() => game.screen.name), { timeout: 30_000 })
    .toBe("summary")
  await pressUntil(page, "heirs")
  expect(errors).toEqual([])
})
