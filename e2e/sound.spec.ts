import { expect, type Page, test } from "@playwright/test"
import { bringOldFamily } from "./oldFamily"
import { paintNothing } from "./paintNothing"

/** The loudest that came out of the game since it was last asked. */
declare const loudest: () => Promise<number>
/** When each tone starts, and how many had before the music was to be heard. */
declare const starts: number[]
declare const sinceKey: number

/**
 * Listens in on whatever goes to the speakers. It does so where the sound is made,
 * and so misses nothing when the page is slow.
 */
const listenIn = () => {
  const ear = `registerProcessor("ear", class extends AudioWorkletProcessor {
    constructor() {
      super()
      this.most = 0
      this.port.onmessage = () => {
        this.port.postMessage(this.most)
        this.most = 0
      }
    }
    process([[samples = []]]) {
      for (const one of samples) this.most = Math.max(this.most, Math.abs(one))
      return true
    }
  })`
  const url = URL.createObjectURL(new Blob([ear], { type: "text/javascript" }))
  const { connect } = AudioNode.prototype
  let port: MessagePort | null = null
  AudioNode.prototype.connect = function (this: AudioNode, ...to: unknown[]) {
    if (to[0] instanceof AudioDestinationNode) {
      const { context } = this
      void context.audioWorklet.addModule(url).then(() => {
        const node = new AudioWorkletNode(context, "ear")
        Reflect.apply(connect, this, [node])
        port = node.port
      })
    }
    return Reflect.apply(connect, this, to)
  } as typeof connect
  const ask = (): Promise<number> =>
    new Promise((resolve) => {
      if (!port) return resolve(0)
      port.onmessage = ({ data }) => resolve(data)
      port.postMessage("")
    })
  Object.assign(window, { loudest: ask })
}
/** Has the audio take its time to start, as it does on a busy computer. */
const startLate = () => {
  const { get } = Object.getOwnPropertyDescriptor(
    BaseAudioContext.prototype,
    "state",
  ) as { get: () => AudioContextState }
  let from = 0
  Object.defineProperty(BaseAudioContext.prototype, "state", {
    get(this: BaseAudioContext) {
      from ||= performance.now()
      return performance.now() - from < 1000 ? "suspended" : get.call(this)
    },
  })
}
const hear = (page: Page) => page.evaluate(() => loudest())
const open = async (page: Page) => {
  await bringOldFamily(page, 5)
  // While it paints, a busy computer has no time left for the music.
  await paintNothing(page)
  await page.goto("/")
  await expect(page.locator("html[data-started]")).toBeAttached()
}

test("it is heard from the first key on, until it is muted", async ({
  page,
}) => {
  await page.addInitScript(listenIn)
  await open(page)
  expect(await hear(page)).toBe(0)
  await page.keyboard.press("ArrowRight")
  // A busy computer paints the first page for a while before it gets to this.
  await expect.poll(() => hear(page), { timeout: 20_000 }).toBeGreaterThan(0.01)
  await page.keyboard.press("KeyM")
  await expect.poll(() => hear(page)).toBeLessThan(0.001)
})

test("the music leaves no gaps when frames are slow", async ({ page }) => {
  await page.addInitScript(() => {
    const all: number[] = []
    const { start } = OscillatorNode.prototype
    OscillatorNode.prototype.start = function (at = 0) {
      all.push(at)
      start.call(this, at)
    }
    window.requestAnimationFrame = (callback) =>
      window.setTimeout(() => callback(performance.now()), 1500)
    Object.assign(window, { starts: all })
  })
  await open(page)
  await page.keyboard.press("ArrowRight")
  // The key is heard at once, but the music only when the page has loaded.
  await page.waitForTimeout(6000)
  await page.evaluate(() => {
    Object.assign(window, { sinceKey: starts.length })
  })
  await page.waitForTimeout(6000)
  const heard = await page.evaluate(() => starts.slice(sinceKey))
  heard.sort((a, b) => a - b)
  const gaps = heard.slice(1).map((at, i) => at - heard[i])
  // The tune on the pages has a note or a string at least every other beat.
  expect(heard.at(-1)! - heard[0]).toBeGreaterThan(3)
  expect(Math.max(...gaps)).toBeLessThan(1)
})

test("it is muted even if that is the first key", async ({ page }) => {
  await page.addInitScript(listenIn)
  await page.addInitScript(startLate)
  await open(page)
  await page.keyboard.press("KeyM")
  await page.waitForTimeout(2000)
  await hear(page)
  await page.waitForTimeout(1000)
  expect(await hear(page)).toBeLessThan(0.001)
  await page.keyboard.press("KeyM")
  await expect.poll(() => hear(page)).toBeGreaterThan(0.01)
})
