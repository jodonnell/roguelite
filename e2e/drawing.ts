import type { Page } from "@playwright/test"

declare const drawAgain: () => void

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
    for (const name of Object.keys(own)) {
      Object.assign(context, { [name]: () => {} })
    }
    Object.assign(window, { drawAgain: () => Object.assign(context, own) })
  })

/** From now on, what the game shows is drawn. */
export const startDrawing = (page: Page) =>
  page.evaluate(() => {
    drawAgain()
  })
