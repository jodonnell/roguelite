import { existsSync, mkdtempSync, readdirSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createServer, type ViteDevServer } from "vite"
import { readRuns } from "@/scripts/replay/file"
import { keepReplays } from "@/scripts/replay/plugin"
import { bellguard } from "@/src/sim/heroes/bellguard"
import { playWritten } from "./written"

const { replay } = playWritten(
  {
    random: 1,
    ringer: { name: "Wren", hero: "bellguard", quirk: "storyteller" },
    stats: bellguard.stats,
    color: 0,
  },
  () => () => ({}),
  5,
)
const text = JSON.stringify({ form: 1, runs: [replay] })

let server: ViteDevServer
let root: string
let own: string
beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), "replays-"))
  server = await createServer({
    root,
    configFile: false,
    logLevel: "silent",
    plugins: [keepReplays()],
    server: { port: 0, host: "127.0.0.1", hmr: false, watch: null, ws: false },
  })
  await server.listen()
  const address = server.httpServer?.address()
  if (!address || typeof address === "string") throw new Error("No port")
  own = `http://127.0.0.1:${address.port}`
})
afterAll(() => server.close())

const send = async (body: string, origin = own) => {
  const headers = { "content-type": "application/json", origin }
  const url = `${own}/__replays`
  return (await fetch(url, { method: "POST", headers, body })).status
}

it("takes nothing but runs, from nobody but the game itself", async () => {
  expect(await send("no run")).toBe(400)
  expect(await send(JSON.stringify({ form: 1, runs: [{ at: 1 }] }))).toBe(400)
  expect(await send(" ".repeat(2_100_000))).toBe(400)
  expect(await send(text, "http://elsewhere.example")).toBe(403)
  expect((await fetch(`${own}/__replays`)).status).toBe(403)
  expect(existsSync(`${root}/replays`)).toBe(false)
})

it("writes a run into the folder, and the same run over itself", async () => {
  expect(await send(text)).toBe(204)
  expect(await send(text)).toBe(204)
  const files = readdirSync(`${root}/replays`)
  expect(files.length).toBe(1)
  const written = readFileSync(`${root}/replays/${files[0]}`, "utf8")
  expect(readRuns(written)).toEqual([JSON.parse(JSON.stringify(replay))])
})
