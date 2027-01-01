import type { Page } from "@playwright/test"

declare const drawAgain: () => void
declare const stopDrawing: () => void

/**
 * Leaves the page empty, until it is to be drawn after all. Filling in the picture is
 * most of a frame without a graphics card: at GitHub, one took a quarter of a second.
 * All code of the game still runs.
 */
export const drawNothing = (page: Page) =>
  page.addInitScript(() => {
    const context = WebGL2RenderingContext.prototype
    const {
      drawArrays,
      drawArraysInstanced,
      drawElements,
      drawElementsInstanced,
    } = context
    const own = {
      drawArrays,
      drawArraysInstanced,
      drawElements,
      drawElementsInstanced,
    }
    const nothing = Object.fromEntries(
      Object.keys(own).map((name) => [name, () => {}]),
    )
    const stopDrawing = () => Object.assign(context, nothing)
    stopDrawing()
    const drawAgain = () => Object.assign(context, own)
    Object.assign(window, { drawAgain, stopDrawing })
  })

/** From now on, what the game shows is drawn. */
export const startDrawing = (page: Page) =>
  page.evaluate(() => {
    drawAgain()
  })

/** And nothing any more, while nobody looks. */
export const restFromDrawing = (page: Page) =>
  page.evaluate(() => {
    stopDrawing()
  })
