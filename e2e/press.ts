import { expect, type Page } from "@playwright/test"
import type { Game } from "../src/session/game"
import type { Menu } from "../src/session/menu"

declare const game: Game
declare const menu: Menu

/**
 * Waits until the game has taken one step with what is pressed or let go of now. A slow
 * computer may show a frame without one, and take long for the next. It is no more than
 * one, as a key that is held for long repeats. The page needs to be open with `?debug`.
 */
export const passStep = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const step = menu.step.bind(menu)
        Object.assign(menu, {
          step(...now: Parameters<Menu["step"]>) {
            Object.assign(menu, { step })
            // The game takes the same step right after the menu.
            setTimeout(resolve)
            return step(...now)
          },
        })
      }),
  )

export const press = async (page: Page, key: string) => {
  await page.keyboard.down(key)
  await passStep(page)
  await page.keyboard.up(key)
  await passStep(page)
}

const screenOf = (page: Page) => page.evaluate(() => game.screen.name)

/** Does something until a screen is shown, as each takes a moment to settle. */
export const doUntil = (
  page: Page,
  screen: Game["screen"]["name"],
  act: () => Promise<void>,
) =>
  expect(async () => {
    await act()
    expect(await screenOf(page)).toBe(screen)
  }).toPass({ intervals: [50] })

/** Presses a key until a screen is shown, whatever pages there are before it. */
export const pressUntil = (
  page: Page,
  screen: Game["screen"]["name"],
  key = "Enter",
) => doUntil(page, screen, () => press(page, key))
