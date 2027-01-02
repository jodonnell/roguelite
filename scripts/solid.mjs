/*
 * Compares what is painted of each room with what holds and stops one in the rules.
 *
 *   npm run solid                   all rooms, in about two minutes on four cores
 *   npm run solid giantTable dryDock  only rooms with one of these in their name
 *
 * After `--`, `--list` tells each place, `--marked` marks them in the pictures, `--lit`
 * paints rooms as they are once they are won, `--json=file` keeps all that was found,
 * `--part=2` shows them as they are in the third part, and `--only-pictures` measures
 * nothing.
 *
 *   mock   looks like a floor, and holds nobody: a long, level, bright upper edge
 *   dim    a floor or a ledge that is hardly brighter than what is over it
 *   side   a wall that is as bright as the air beside it
 *   heavy  a ledge one can jump up through, with a bright body below it
 *   off    its brightest line isn't where the feet are
 *
 * Each place counts by how bad it is, so rooms can be compared with themselves, before
 * and after. Pictures land in node_modules/.cache/solid, or in the folder OUT names.
 */
import { mkdir, writeFile } from "node:fs/promises"
import { availableParallelism } from "node:os"
import { fileURLToPath } from "node:url"
import {
  isMainThread,
  parentPort,
  Worker,
  workerData,
} from "node:worker_threads"
import { crc32, deflateSync } from "node:zlib"
import { createServer } from "vite"

const root = fileURLToPath(new URL("..", import.meta.url))
const out = process.env.OUT ?? `${root}node_modules/.cache/solid`

const pngOf = ({ width, height, pixels }) => {
  const piece = (kind, data) => {
    const body = Buffer.concat([Buffer.from(kind), data])
    const ends = [Buffer.alloc(4), Buffer.alloc(4)]
    ends[0].writeUInt32BE(data.length)
    ends[1].writeUInt32BE(crc32(body))
    return Buffer.concat([ends[0], body, ends[1]])
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(width, 0)
  head.writeUInt32BE(height, 4)
  head.set([8, 2, 0, 0, 0], 8)
  const rows = Buffer.alloc((width * 3 + 1) * height)
  for (let y = 0; y < height; y += 1)
    rows.set(
      pixels.subarray(y * width * 3, (y + 1) * width * 3),
      y * (width * 3 + 1) + 1,
    )
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    piece("IHDR", head),
    piece("IDAT", deflateSync(rows)),
    piece("IEND", Buffer.alloc(0)),
  ])
}

/** `--part=2` shows all rooms as they are in the third part of the castle. */
const partOf = (words) => {
  const word = words.find((one) => one.startsWith("--part="))
  return word ? Number(word.split("=")[1]) : undefined
}

const openRooms = async () => {
  const server = await createServer({
    root,
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true },
  })
  return { server, own: await server.ssrLoadModule("/scripts/solid/room.ts") }
}

if (!isMainThread) {
  const { own } = await openRooms()
  parentPort.on("message", async (name) => {
    const { part, findings, ...picture } = own.look(name, workerData)
    await writeFile(`${out}/${name}.png`, pngOf(picture))
    parentPort.postMessage({ name, part, findings })
  })
  parentPort.postMessage({})
} else {
  const words = process.argv.slice(2)
  const has = (word) => words.includes(`--${word}`)
  const only = words.filter((word) => !word.startsWith("--"))
  await mkdir(out, { recursive: true })
  const { server, own } = await openRooms()
  const waiting = own.names.filter(
    (name) => !only.length || only.some((part) => name.includes(part)),
  )
  await server.close()
  const all = []
  const options = {
    isLit: has("lit"),
    isMarked: has("marked"),
    isMeasured: !has("only-pictures"),
    part: partOf(words),
  }
  const work = () =>
    new Promise((done, fail) => {
      const worker = new Worker(new URL(import.meta.url), {
        workerData: options,
      })
      worker.on("error", fail)
      worker.on("message", async (found) => {
        if (found.name) all.push(found)
        const next = waiting.shift()
        if (next) worker.postMessage(next)
        else done(worker.terminate())
      })
    })
  const count = Math.min(4, availableParallelism(), waiting.length)
  await Promise.all(Array.from({ length: count }, work))

  const kinds = ["mock", "dim", "side", "heavy", "off"]
  const sumOf = (findings, kind) =>
    Math.round(
      findings
        .filter((one) => !kind || one.kind === kind)
        .reduce((sum, { worth }) => sum + worth, 0),
    )
  all.sort((a, b) => sumOf(b.findings) - sumOf(a.findings))
  console.log(["room".padEnd(18), "part", ...kinds].join("\t"))
  for (const { name, part, findings } of all) {
    const sums = kinds.map((kind) => sumOf(findings, kind))
    console.log([name.padEnd(18), part + 1, ...sums].join("\t"))
    if (!has("list")) continue
    for (const { kind, x, y, length, worth } of findings)
      console.log(
        `   ${kind} at ${x.toFixed(1)}, ${y.toFixed(1)}, ${length.toFixed(1)} long: ${worth.toFixed(0)}`,
      )
  }
  const sums = kinds.map((kind) =>
    sumOf(
      all.flatMap(({ findings }) => findings),
      kind,
    ),
  )
  console.log(["all".padEnd(18), "", ...sums].join("\t"))
  const json = words.find((word) => word.startsWith("--json="))?.slice(7)
  if (json) await writeFile(json, JSON.stringify(all))
}
