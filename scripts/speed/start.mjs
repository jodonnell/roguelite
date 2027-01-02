/*
 * What the computer does from the first byte until it is calm again, on one timeline, while
 * nobody presses anything: `npm run speed start`. See `scripts/speed.mjs`.
 */

/** It is calm once no thread was at anything for so long. */
const CALM_MS = 6000
const LOOK_MS = 500
/** What a frame may take on a screen that shows 60 in a second. */
const FRAME_MS = 1000 / 60

/** How many seconds all threads of the page were busy so far. */
const watchPage = async (browser) => {
  const session = await browser.newBrowserCDPSession()
  return async () => {
    const { processInfo } = await session.send("SystemInfo.getProcessInfo")
    const pages = processInfo.filter(({ type }) => type === "renderer")
    return pages.reduce((sum, { cpuTime }) => sum + cpuTime, 0)
  }
}

/** One visit: when what was there, what the threads did, and how busy the page was. */
export const visitTitle = async ({ browser, page, client }, url, longest) => {
  const busy = await watchPage(browser)
  const from = Date.now()
  const used = [{ at: 0, seconds: await busy() }]
  await page.goto(url, { waitUntil: "commit" })
  let heap = 0
  while (Date.now() - from < longest * 1000) {
    await page.waitForTimeout(LOOK_MS)
    used.push({ at: Date.now() - from, seconds: await busy() })
    const { usedSize, backingStorageSize = 0 } = await client.send(
      "Runtime.getHeapUsage",
    )
    heap = Math.max(heap, usedSize + backingStorageSize)
    const isCalm = await page.evaluate((ms) => {
      const title = performance.getEntriesByName("title painted")[0]
      const last = Math.max(...threadJobs.map(({ done }) => done ?? Infinity))
      return !!title && performance.now() - Math.max(last, title.startTime) > ms
    }, CALM_MS)
    if (isCalm) break
  }
  const told = await page.evaluate(() => {
    const marks = {}
    for (const { name, startTime } of performance.getEntries()) {
      marks[name] ??= startTime
    }
    return {
      marks,
      jobs: threadJobs.filter(({ done }) => done !== null),
      frames: probe.frames.map(({ from, ms }) => ({ from, ms })),
      card: probe.mostTextureBytes,
    }
  })
  return { ...told, used, heap }
}

const sumOf = (list) => list.reduce((sum, one) => sum + one, 0)
const inSeconds = (ms) => (ms === undefined ? "-" : (ms / 1000).toFixed(1))

/** A visit in one row of a table. */
export const rowOfVisit = (who, { marks, jobs, frames, card, used, heap }) => {
  const title = marks["title painted"]
  const after = frames.filter(({ from }) => from > title)
  const late = after.filter(({ ms }) => ms > FRAME_MS)
  const at = (ms) => used.findLast((one) => one.at <= ms) ?? used[0]
  return {
    who,
    "seen, s": inSeconds(marks["first-contentful-paint"]),
    "usable, s": inSeconds(marks["game started"]),
    "title, s": inSeconds(title),
    "first room, s": inSeconds(marks["first room ready"]),
    "calm, s": inSeconds(Math.max(...jobs.map(({ done }) => done))),
    "threads, s": inSeconds(sumOf(jobs.map(({ from, done }) => done - from))),
    "processor in 30 s": at(30_000).seconds.toFixed(1),
    "late frames": `${late.length} of ${after.length}`,
    "slowest, ms": Math.max(0, ...after.map(({ ms }) => ms)).toFixed(0),
    "memory, MB": Math.round(heap / 1e6),
    "card, MB": Math.round(card / 1e6),
  }
}

/** What the threads were at, by the kind of it. */
export const rowsOfWork = ({ jobs }) =>
  Object.entries(Object.groupBy(jobs, ({ name }) => name.split(" ")[0])).map(
    ([kind, all]) => ({
      kind,
      many: all.length,
      "busy, s": inSeconds(sumOf(all.map(({ from, done }) => done - from))),
      "first, s": inSeconds(Math.min(...all.map(({ from }) => from))),
      "last, s": inSeconds(Math.max(...all.map(({ done }) => done))),
    }),
  )
