import type { Renderer, TextureSource } from "pixi.js"

/** What the graphics card doesn't have yet. */
let waiting: TextureSource[] = []
let isSending = false

/** Has these sent to the graphics card before they are to be seen. */
export const sendSoon = (sources: readonly TextureSource[]) => {
  waiting.push(...sources)
}

/** Sends the next one. One in a frame is little enough not to be felt. */
export const sendNext = (renderer: Renderer) => {
  waiting = waiting.filter(({ destroyed }) => !destroyed)
  const next = waiting.shift()
  isSending = !!next
  if (next) renderer.texture.initSource(next)
}

/** Whether this frame has sent one, and so says little about how fast others are. */
export const hasJustSent = () => isSending

/** Whether nothing of these is still to be sent. */
export const areSent = (sources: readonly TextureSource[]) =>
  !sources.some((source) => waiting.includes(source))
