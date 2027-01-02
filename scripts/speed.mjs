/*
 * Measures how fast the game is, in a browser that a bot plays it in.
 *
 *   npm run speed            all of it that isn't long, in about five minutes
 *   npm run speed load       size, and the time until it is seen and can be played
 *   npm run speed start      the same while nobody presses anything, until the computer is
 *                            calm again: when what is there, and how busy it is. With
 *                            `--json=file` all of it is written down, and
 *                            `--only=new` or `--only=old` leaves one of the two out
 *   npm run speed frames     the slowest frames of each kind, and what they do
 *   npm run speed scenes     the same in each part, in the hall of each lord, in a
 *                            siege and with the hunter. With `--why`, what the
 *                            slowest frames of each were busy with, `--slowest=9999`
 *                            looks at all of them, `--only=siege` plays one scene, and
 *                            `--hero=warhorse` takes another hero
 *   npm run speed laptop     the hardest fights as a weak laptop has them: how many frames
 *                            come late, and how often each pixel of the picture is
 *                            painted over, and by what
 *   npm run speed pages      the same on the pages between two runs
 *   npm run speed heirs      ten heirs that fall one after the other: how long each
 *                            waits for its run, and the memory. `--heirs=40` for more
 *   npm run speed hour       memory while bots play for an hour, sped up
 *
 * `--slow=4` makes the processor four times slower, `--size=1920x1080` sets the
 * window, and `--seen` shows it, with the real graphics card. Without one, only
 * the script of each frame says something, not the time between frames. With
 * `--candles`, all ten candles burn.
 */
import {
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { fileURLToPath } from "node:url"
import { gzipSync } from "node:zlib"
import { chromium } from "@playwright/test"
import { build, preview, runnerImport } from "vite"
import { rowOfVisit, rowsOfWork, visitTitle } from "./speed/start.mjs"

const root = fileURLToPath(new URL("..", import.meta.url))
const words = process.argv.slice(2)
const option = (name, usual) =>
  words.find((word) => word.startsWith(`--${name}=`))?.split("=")[1] ?? usual
const parts = [
  "load",
  "start",
  "frames",
  "scenes",
  "laptop",
  "pages",
  "heirs",
  "hour",
]
/** These are only run if they are asked for. */
const LONG = ["start", "scenes", "laptop", "pages", "hour"]
const wanted = parts.filter((part) => words.includes(part))
const isWanted = (part) =>
  wanted.length > 0 ? wanted.includes(part) : !LONG.includes(part)
const isLaptop = isWanted("laptop")
const slow = Number(option("slow", isLaptop ? 5 : 1))
const [width, height] = option("size", isLaptop ? "1366x768" : "640x360")
  .split("x")
  .map(Number)
const isSeen = words.includes("--seen")
const hasCandles = words.includes("--candles")

const cache = `${root}node_modules/.cache/speed`
rmSync(cache, { recursive: true, force: true })
await build({
  root,
  logLevel: "error",
  build: {
    outDir: `${cache}/game`,
    emptyOutDir: true,
    // Names are needed to tell what takes long.
    minify: !words.includes("--why"),
  },
})
for (const name of ["player", "scenes", "pages"]) {
  await build({
    root,
    logLevel: "error",
    // The bot asks it where it may keep what it has learned. A page has none.
    define: { "process.env": "{}" },
    build: {
      minify: false,
      outDir: `${cache}/${name}`,
      lib: {
        entry: `test/bot/${name}.ts`,
        formats: ["iife"],
        name,
        fileName: () => "bot.js",
      },
    },
  })
}
const server = await preview({
  root,
  logLevel: "error",
  build: { outDir: `${cache}/game` },
  preview: { host: "127.0.0.1", port: 0 },
})
const url = server.resolvedUrls.local[0]

/** A new family begins in a castle that teaches, where little happens. */
const load = async (path) => {
  const { module } = await runnerImport(`${root}${path}`, {
    root,
    resolve: { alias: { "@": root } },
  })
  return module
}
const { createOldFamily } = await load("test/sim/family.ts")
const { candleNames } = await load("src/sim/candles/index.ts")
const oldFamily = JSON.stringify({
  ...createOldFamily(5),
  ...(hasCandles ? { lit: candleNames, bosses: candleNames.length } : {}),
})

/** In the cloud, one is installed that isn't the one Playwright looks for. */
const installed = "/opt/pw-browsers/chromium"
const browser = await chromium.launch({
  headless: !isSeen,
  executablePath:
    !existsSync(chromium.executablePath()) && existsSync(installed)
      ? installed
      : undefined,
  args: [
    "--js-flags=--expose-gc",
    "--enable-precise-memory-info",
    ...(isSeen ? [] : ["--enable-unsafe-swiftshader"]),
    ...(isWanted("hour") ? ["--disable-frame-rate-limit"] : []),
  ],
})

const open = async (context, family = oldFamily) => {
  const page = await context.newPage()
  page.on("pageerror", (error) => console.log(`Error: ${error.message}`))
  const client = await context.newCDPSession(page)
  // All is painted sooner if a laptop is only slow once it plays.
  if (slow > 1 && !isLaptop) {
    await client.send("Emulation.setCPUThrottlingRate", { rate: slow })
  }
  await page.addInitScript({ path: `${root}scripts/speed/probe.js` })
  if (isLaptop) {
    await page.addInitScript({ path: `${root}scripts/speed/pixels.js` })
    await page.addInitScript(
      (light) => localStorage.setItem("glass", light),
      option("light", "full"),
    )
  }
  await page.addInitScript((saved) => {
    if (saved && !localStorage.getItem("legacy"))
      localStorage.setItem("legacy", saved)
  }, family)
  return { page, client }
}
const start = async (context, query = "?debug&seed=5") => {
  const opened = await open(context)
  await opened.page.goto(url + query)
  await opened.page.waitForSelector("html[data-started]", {
    state: "attached",
  })
  return opened
}
const newContext = () => browser.newContext({ viewport: { width, height } })

const print = (title, rows) => {
  console.log(`\n### ${title}\n`)
  const heads = Object.keys(rows[0])
  const lines = [heads, ...rows.map((row) => heads.map((h) => String(row[h])))]
  const wide = heads.map((_, i) => Math.max(...lines.map((l) => l[i].length)))
  const line = (cells) =>
    `| ${cells.map((cell, i) => cell.padEnd(wide[i])).join(" | ")} |`
  const [first, ...rest] = lines
  console.log(line(first))
  console.log(line(wide.map((many) => "-".repeat(many))))
  for (const one of rest) console.log(line(one))
}
const mega = (bytes) => (bytes / 1e6).toFixed(1)
const middle = (list) => [...list].sort((a, b) => a - b)[list.length >> 1]

/** How long after the start of loading each of the game's marks was set. */
const marksOf = (page) =>
  page.evaluate(() =>
    Object.fromEntries(
      performance
        .getEntriesByType("mark")
        .map(({ name, startTime }) => [name, startTime]),
    ),
  )
/** Presses on until the first run is shown, as whoever is in a hurry. */
const hurry = async (page) => {
  await page.waitForFunction(
    () => {
      const { screen } = globalThis.game
      const press = (type) =>
        dispatchEvent(new KeyboardEvent(type, { code: "Enter" }))
      if (screen.name === "run") {
        press("keyup")
        performance.mark("run chosen")
        return true
      }
      // Held for some frames, as a finger does
      globalThis.count = (globalThis.count ?? 0) + 1
      globalThis.isDown = globalThis.count % 12 < 6
      press(globalThis.isDown ? "keydown" : "keyup")
      return false
    },
    null,
    { polling: "raf" },
  )
}

if (isWanted("load")) {
  const files = readdirSync(`${cache}/game`, { recursive: true })
    .map(String)
    .filter((name) => /\.\w+$/.test(name))
  const sizes = files.map((name) => {
    const bytes = readFileSync(`${cache}/game/${name}`)
    return { name, raw: bytes.length, packed: gzipSync(bytes).length }
  })
  const loads = []
  for (let i = 0; i < 5; i += 1) {
    const context = await newContext()
    const loaded = []
    // The first visit, then the second, when some is known already
    for (const visit of ["first", "second"]) {
      const { page } = await open(context)
      page.on("response", (response) => {
        const name = response.url().split("/").at(-1)
        const file = sizes.find((one) =>
          one.name.endsWith(name || "index.html"),
        )
        if (file) loaded.push(file)
      })
      await page.goto(`${url}?debug&seed=5`)
      await page.waitForFunction(
        () => performance.getEntriesByName("title painted").length > 0,
        null,
        { timeout: 60_000 },
      )
      await page.waitForTimeout(visit === "first" ? 12_000 : 0)
      const marks = await marksOf(page)
      await page.close()

      const { page: hurried } = await open(context)
      await hurried.goto(`${url}?debug&seed=5`)
      await hurried.waitForSelector("html[data-started]", { state: "attached" })
      await hurry(hurried)
      await hurried.waitForFunction(
        () => performance.getEntriesByName("room painted").length > 0,
        null,
        { timeout: 60_000 },
      )
      const { "room painted": played } = await marksOf(hurried)
      await hurried.close()
      const all = visit === "first" ? new Set(loaded) : null
      loads.push({ visit, ...marks, played, all })
    }
    await context.close()
  }
  const { all } = loads[0]
  const sum = (list, key) => list.reduce((s, one) => s + one[key], 0)
  print("Size, in kB", [
    {
      what: "loaded at the start",
      files: all.size,
      raw: Math.round(sum([...all], "raw") / 1000),
      packed: Math.round(sum([...all], "packed") / 1000),
    },
    {
      what: "all that is built",
      files: sizes.length,
      raw: Math.round(sum(sizes, "raw") / 1000),
      packed: Math.round(sum(sizes, "packed") / 1000),
    },
  ])
  const ms = (visit, key) =>
    Math.round(
      middle(loads.filter((one) => one.visit === visit).map((one) => one[key])),
    )
  print(
    "Milliseconds, in the middle of 5",
    ["first", "second"].map((visit) => ({
      visit,
      "a page is seen": ms(visit, "first frame"),
      "title in glass": ms(visit, "title painted"),
      "first room, if hurried": ms(visit, "played"),
    })),
  )
}

if (isWanted("start")) {
  const visits = {}
  for (const [who, family] of [
    ["new player", null],
    ["old save", oldFamily],
  ]) {
    if (!who.includes(option("only", ""))) continue
    const context = await newContext()
    // The second visit has what the browser kept of the first.
    for (const visit of ["first", "second"]) {
      const opened = await open(context, family)
      await opened.page.addInitScript({
        path: `${root}scripts/speed/jobs.js`,
      })
      const title = option("title", 0)
      visits[`${who}, ${visit} visit`] = await visitTitle(
        { browser, ...opened },
        `${url}?debug&seed=5&title=${title}`,
        Number(option("seconds", 120)),
      )
      await opened.page.close()
      if (words.includes("--once")) break
    }
    await context.close()
  }
  const all = Object.entries(visits)
  print(
    `Until the computer is calm${slow > 1 ? `, ${slow} times slower` : ""}`,
    all.map(([who, visit]) => rowOfVisit(who, visit)),
  )
  for (const [who, visit] of all) {
    print(`What other threads did: ${who}`, rowsOfWork(visit))
  }
  const file = option("json", null)
  if (file) writeFileSync(file, JSON.stringify(visits))
}

const botScript = (name = "player") =>
  readFileSync(`${cache}/${name}/bot.js`, "utf8")

/** One line for all frames of a kind. */
const rowOf = (kind, all) => {
  const times = all.map(({ ms }) => ms).sort((a, b) => a - b)
  const at = (part) => times[Math.floor((times.length - 1) * part)]
  const mostOf = (key) => Math.max(...all.map((one) => one[key]))
  const over = (most) => all.filter(({ ms }) => ms > most).length
  return {
    kind,
    frames: all.length,
    middle: at(0.5).toFixed(1),
    "1 in 100": at(0.99).toFixed(1),
    slowest: at(1).toFixed(1),
    // What a frame may take on a screen that shows 120 or 60 in a second.
    "over 8 ms": over(1000 / 120),
    "over 17 ms": over(1000 / 60),
    draws: middle(all.map(({ draws }) => draws)),
    "most draws": mostOf("draws"),
    "most MB sent": mega(mostOf("sent")),
  }
}
const rowsOf = (frames, labels) =>
  labels.flatMap((label) => {
    const all = frames.filter((one) => one.label === label)
    return all.length > 0 ? [rowOf(label || "loading", all)] : []
  })
const slowly = slow > 1 ? `, ${slow} times slower` : ""

if (isWanted("frames")) {
  const context = await newContext()
  const { page } = await start(context)
  await page.evaluate(() => {
    let at = null
    let name = ""
    let since = 0
    // What a frame belongs to: all just after a change is by itself.
    probe.label = () => {
      const { screen } = game
      const here = screen.name === "run" ? screen.run.at : null
      since += 1
      if (screen.name !== name) {
        since = 0
        name = screen.name
        at = here
      } else if (here !== at) {
        since = 0
        at = here
        return "door"
      }
      if (since < 20) {
        if (screen.name !== "run") return "page turns"
        return screen.run.step < 60 ? "a run begins" : "door"
      }
      if (screen.name !== "run") return "page"
      return screen.run.rooms[at].foes.length > 0 ? "fight" : "still room"
    }
  })
  await page.waitForTimeout(1000)
  await page.addScriptTag({ content: botScript() })
  await page.waitForTimeout(Number(option("seconds", 90)) * 1000)
  const { frames, most } = await page.evaluate(() => ({
    frames: probe.frames,
    most: probe.mostTextureBytes,
  }))
  const labels = ["", "page", "page turns", "a run begins", "door", "fight"]
  print(
    `The script of frames${slowly}, in ms`,
    rowsOf(frames, [...labels, "still room"]),
  )
  console.log(`\nMost on the graphics card: ${mega(most)} MB`)
  await context.close()
}

/** When something was first called, by the clock of the profile. */
const startOf = ({ nodes, samples, timeDeltas, startTime }, name) => {
  const ids = nodes.flatMap(({ id, callFrame }) =>
    callFrame.functionName === name ? [id] : [],
  )
  const at = samples.findIndex((id) => ids.includes(id))
  const before = timeDeltas.slice(0, at + 1).reduce((a, b) => a + b, 0)
  return (startTime + before) / 1000
}

/** What the page was busy with in these frames, by all that it called, in ms for each. */
const busyWith = (
  { nodes, samples, timeDeltas, startTime },
  origin,
  frames,
) => {
  const byId = new Map(nodes.map((node) => [node.id, node]))
  for (const node of nodes) {
    for (const child of node.children ?? []) byId.get(child).parent = node
  }
  const sums = new Map()
  let now = startTime / 1000 - origin
  samples.forEach((id, i) => {
    const ms = timeDeltas[i] / 1000
    now += ms
    if (!frames.some(({ from, ms }) => now >= from && now <= from + ms)) return
    const names = new Set()
    for (let node = byId.get(id); node; node = node.parent) {
      names.add(node.callFrame.functionName || "?")
    }
    if (names.has("thinkOfBot")) return
    for (const name of names) sums.set(name, (sums.get(name) ?? 0) + ms)
  })
  return [...sums]
    .filter(([name]) => name !== "(root)")
    .sort((a, b) => b[1] - a[1])
    .slice(0, Number(option("names", 30)))
    .map(([name, ms]) => `${name} ${(ms / frames.length).toFixed(1)}`)
    .join(", ")
}

/** So many of the slowest frames of a kind are looked into. */
const slowestCount = Number(option("slowest", 10))

/** Measures frames until `seconds` have gone by, and what the slowest were busy with. */
const watch = async ({ page, client }, name, seconds) => {
  const isWhy = words.includes("--why")
  await page.evaluate(() => probe.clear())
  if (isWhy) {
    await client.send("Profiler.enable")
    await client.send("Profiler.setSamplingInterval", { interval: 250 })
    await client.send("Profiler.start")
  }
  await page.waitForTimeout(seconds * 1000)
  const frames = await page.evaluate(() => probe.frames)
  if (!isWhy) return { frames, whys: [] }
  // Both clocks begin at other times, so something is done that both tell of.
  const marked = await page.evaluate(() => {
    const from = performance.now()
    const markTime = () => {
      while (performance.now() < from + 30);
    }
    markTime()
    return from
  })
  const { profile } = await client.send("Profiler.stop")
  const offset = startOf(profile, "markTime") - marked
  const whys = [...new Set(frames.map(({ label }) => label))].map((label) => {
    const slowest = frames
      .filter((one) => one.label === label)
      .toSorted((a, b) => b.ms - a.ms)
      .slice(0, slowestCount)
    const times = slowest.slice(0, 10).map(({ ms }) => ms.toFixed(1))
    const busy = busyWith(profile, offset, slowest)
    return `${name}, ${label || "loading"} (${times.join(" ")}): ${busy}`
  })
  return { frames, whys }
}
/** Without a graphics card, drawing would take longer than all else. */
const openBlind = async (bot) => {
  const context = await newContext()
  const opened = await start(context)
  await hurry(opened.page)
  await opened.page.waitForFunction(() => game.screen.run?.step > 0)
  await opened.page.addScriptTag({ content: botScript(bot) })
  await opened.page.evaluate(
    (isBlind) => Object.assign(probe, { isBlind }),
    !isSeen,
  )
  return { ...opened, context }
}

if (isWanted("scenes")) {
  const opened = await openBlind("scenes")
  const names = await opened.page.evaluate(() => sceneNames)
  const only = option("only", "")
  const all = []
  const whys = []
  for (const name of names.filter((one) => one.includes(only))) {
    await opened.page.evaluate(
      ([scene, hero]) => playScene(scene, hero),
      [name, option("hero", "bellguard")],
    )
    const usual = name.includes(":") ? 25 : 50
    const seen = await watch(opened, name, Number(option("seconds", usual)))
    all.push(...seen.frames)
    whys.push(...seen.whys)
  }
  const moments = ["a run begins", "a door", "a room is cleared", "three cards"]
  print(
    `The script of frames${slowly}, in ms`,
    rowsOf(all, [...names, ...moments]),
  )
  for (const why of whys) console.log(`\n${why}`)
  await opened.context.close()
}

if (isLaptop) {
  const opened = await openBlind("scenes")
  const { page, client } = opened
  await page.evaluate(() => {
    // By turns, a frame has one step and three of them. So it is known what each step
    // costs and what the picture does, and the fight is the same on any computer.
    let now = probe.clock()
    let last = 0
    let from = 0
    const spent = () => probe.clock() - probe.skip - from
    const real = requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (callback) =>
      real((time) => {
        if (time !== last) {
          probe.steps = probe.steps === 1 ? 3 : 1
          now += (1000 / 60) * probe.steps
          from = probe.clock() - probe.skip
        }
        last = time
        callback(now)
      })
    // What may only take a part of a frame has to see it go by.
    performance.now = () => now + Math.min(90, spent())
    Object.defineProperty(document, "timeline", {
      value: {
        get currentTime() {
          return now
        },
      },
    })
  })
  await client.send("Emulation.setCPUThrottlingRate", { rate: slow })
  const only = option("only", "crowd,siege,recordHall").split(",")
  const names = (await page.evaluate(() => sceneNames)).filter((name) =>
    only.some((part) => name.includes(part)),
  )
  const rows = []
  const whys = []
  const painted = new Map()
  for (const name of names) {
    await page.evaluate(
      ([scene, hero]) => playScene(scene, hero),
      [name, option("hero", "bellguard")],
    )
    const seen = await watch(opened, name, Number(option("seconds", 15)))
    whys.push(...seen.whys)
    const counted = await page.evaluate(async () => {
      const painted = []
      const frame = () => new Promise((done) => requestAnimationFrame(done))
      for (let i = 0; i < 20; i += 1) {
        await frame()
        probe.isCounting = true
        await frame()
        probe.isCounting = false
        painted.push(probe.takePainted())
        await new Promise((done) => setTimeout(done, 150))
      }
      return painted
    })
    const mean = (steps) => {
      const all = seen.frames.filter((one) => one.steps === steps)
      return all.reduce((sum, { ms }) => sum + ms, 0) / all.length
    }
    const step = (mean(3) - mean(1)) / 2
    const picture = mean(1) - step
    const all = rowOf(name, seen.frames)
    const sums = counted.map((one) =>
      Object.values(one).reduce((a, b) => a + b, 0),
    )
    const times = (pixels) => (pixels / width / height).toFixed(1)
    rows.push({
      fight: name,
      frames: all.frames,
      "a step": step.toFixed(2),
      "a picture": picture.toFixed(2),
      "1 in 100": all["1 in 100"],
      slowest: all.slowest,
      // So many steps are due in each second, and the rest is for pictures.
      "pictures in a second": Math.min(
        60,
        Math.max(0, 1000 - 60 * step) / picture,
      ).toFixed(0),
      draws: all.draws,
      "most MB sent": all["most MB sent"],
      "picture painted over": times(middle(sums)),
      most: times(Math.max(...sums)),
    })
    for (const one of counted) {
      for (const [program, pixels] of Object.entries(one)) {
        const sum = painted.get(program) ?? 0
        painted.set(program, sum + pixels / counted.length / names.length)
      }
    }
  }
  print(`A laptop of ${width} by ${height}${slowly}, script in ms`, rows)
  print(
    "How often each program paints the whole picture in a frame",
    [...painted]
      .toSorted((a, b) => b[1] - a[1])
      .map(([program, pixels]) => ({
        program,
        times: (pixels / width / height).toFixed(2),
      })),
  )
  for (const why of whys) console.log(`\n${why}`)
  await opened.context.close()
}

if (isWanted("pages")) {
  const opened = await openBlind("pages")
  // Until all pages are painted, and those far away are packed
  await opened.page.waitForTimeout(25_000)
  const { frames, whys } = await watch(
    opened,
    "pages",
    Number(option("seconds", 60)),
  )
  print(
    `The script of pages${slowly}, in ms`,
    rowsOf(frames, [...new Set(frames.map(({ label }) => label))].toSorted()),
  )
  for (const why of whys) console.log(`\n${why}`)
  await opened.context.close()
}

if (isWanted("heirs")) {
  const context = await newContext()
  const { page, client } = await start(context)
  const rows = []
  const HEIRS = Number(option("heirs", 10))
  const LIVES_MS = 5000
  for (let heir = 1; heir <= HEIRS; heir += 1) {
    await page.evaluate(() => performance.clearMarks("run chosen"))
    await hurry(page)
    // It waits for its room until its first step.
    await page.waitForFunction(() => game.screen.run?.step > 0, null, {
      polling: "raf",
    })
    const waited = await page.evaluate(
      () =>
        performance.now() -
        performance.getEntriesByName("run chosen")[0].startTime,
    )
    await page.waitForTimeout(LIVES_MS)
    await page.evaluate(() => globalThis.gc())
    const heap = await client.send("Runtime.getHeapUsage")
    const found = await page.evaluate(() => ({
      textures: probe.textureBytes,
      most: probe.mostTextureBytes,
    }))
    rows.push({
      heir,
      "waits for its run, ms": Math.round(waited),
      "script, MB": mega(heap.usedSize),
      "pictures in memory, MB": mega(heap.backingStorageSize ?? 0),
      "graphics card, MB": mega(found.textures),
      "most until then": mega(found.most),
    })
    await page.evaluate(() => {
      game.screen.run.hero.health = 0
      game.screen.run.ending = "fallen"
    })
    await page.waitForFunction(() => game.screen.name !== "run")
  }
  print(`${HEIRS} heirs, one after the other`, rows)
  await context.close()
}

if (isWanted("hour")) {
  const context = await newContext()
  const { page, client } = await start(context)
  await page.evaluate(() => {
    // Every frame lasts five steps, the most that the game does at once.
    let now = performance.now()
    const real = requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (callback) =>
      real(() => {
        now += 250 / 3
        callback(now)
      })
    performance.now = () => now
    Object.defineProperty(document, "timeline", { value: null })
    window.steps = 0
  })
  await page.addScriptTag({ content: botScript() })
  await page.evaluate(() => {
    const { step } = game
    let run = null
    window.runs = 0
    game.step = (buttons) => {
      window.steps += 1
      if (game.screen.name === "run" && game.screen.run !== run) {
        run = game.screen.run
        window.runs += 1
        run.hero.health = run.stats.health
      }
      step(buttons)
    }
  })
  const rows = []
  const minutes = Number(option("minutes", 60))
  for (let at = 0; at <= 6; at += 1) {
    await page.waitForFunction(
      (steps) => window.steps >= steps,
      (at * minutes * 3600) / 6,
      { timeout: 3_600_000, polling: 1000 },
    )
    await page.evaluate(() => globalThis.gc())
    const heap = await client.send("Runtime.getHeapUsage")
    const found = await page.evaluate(() => ({
      runs: window.runs,
      textures: probe.textureBytes,
      most: probe.mostTextureBytes,
    }))
    await page.evaluate(() => probe.clear())
    rows.push({
      minutes: Math.round((at * minutes) / 6),
      runs: found.runs,
      "script, MB": mega(heap.usedSize),
      "pictures in memory, MB": mega(heap.backingStorageSize ?? 0),
      "graphics card, MB": mega(found.textures),
      "most until then": mega(found.most),
    })
    console.log(JSON.stringify(rows.at(-1)))
  }
  print("Memory", rows)
  await context.close()
}

await browser.close()
await server.close()
