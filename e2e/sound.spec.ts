import { expect, type Page, test } from "@playwright/test"

/** The loudest that came out of the game since it was last asked. */
declare const loudest: () => number

/** Listens in on whatever goes to the speakers. */
const listenIn = () => {
  const { connect } = AudioNode.prototype
  const ears: AnalyserNode[] = []
  let most = 0
  AudioNode.prototype.connect = function (this: AudioNode, ...to: unknown[]) {
    if (to[0] instanceof AudioDestinationNode) {
      const ear = this.context.createAnalyser()
      ears.push(ear)
      Reflect.apply(connect, this, [ear])
    }
    return Reflect.apply(connect, this, to)
  } as typeof connect
  setInterval(() => {
    for (const ear of ears) {
      const samples = new Float32Array(ear.fftSize)
      ear.getFloatTimeDomainData(samples)
      for (const sample of samples) most = Math.max(most, Math.abs(sample))
    }
  }, 20)
  Object.assign(window, {
    loudest: () => {
      const heard = most
      most = 0
      return heard
    },
  })
}
const hear = (page: Page) => page.evaluate(() => loudest())

test("it is heard from the first key on, until it is muted", async ({
  page,
}) => {
  await page.addInitScript(listenIn)
  await page.goto("/")
  await expect(page.locator("html[data-started]")).toBeAttached()
  expect(await hear(page)).toBe(0)
  await page.keyboard.press("ArrowRight")
  await expect.poll(() => hear(page)).toBeGreaterThan(0.01)
  await page.keyboard.press("KeyM")
  await expect.poll(() => hear(page)).toBeLessThan(0.001)
})
