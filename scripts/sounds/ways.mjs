/*
 * How the music goes from one thing to the next in whole runs that a bot plays.
 *
 *   node scripts/sounds/ways.mjs              all runs: what is cut, what clashes, how far each piece gets
 *   node scripts/sounds/ways.mjs run-1        only this one
 *   AGAIN=1 before it lets the bots play anew, which a change to the rules or to `score.ts` needs
 *
 * What the bots did is kept in the folder that TOLD names.
 */
import { spawn } from "node:child_process"
import { once } from "node:events"
import { existsSync, readFileSync } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { createServer } from "vite"

const root = fileURLToPath(new URL("../..", import.meta.url))
const toldIn = process.env.TOLD ?? `${root}node_modules/.cache/sounds/runs`
const WORKERS = 4
const words = process.argv.slice(2)
const fileOf = (name) => `${toldIn}/${name}.json`

await mkdir(toldIn, { recursive: true })
const server = await createServer({
  root,
  logLevel: "error",
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const load = (name) => server.ssrLoadModule(`/scripts/sounds/${name}.ts`)
try {
  const { playLong, runNames } = await load("runs")
  if (words[0] === "--play") {
    await writeFile(fileOf(words[1]), JSON.stringify(playLong(words[1])))
  } else {
    const named = runNames().filter((name) => words.includes(name))
    const names = named.length > 0 ? named : runNames()
    const left = names.filter(
      (n) => process.env.AGAIN || !existsSync(fileOf(n)),
    )
    const takeAll = async () => {
      for (let name = left.shift(); name; name = left.shift()) {
        const self = fileURLToPath(import.meta.url)
        const args = [self, "--play", name]
        const child = spawn(process.execPath, args, { stdio: "inherit" })
        const [code] = await once(child, "exit")
        if (code !== 0) throw new Error(`The bot can't play ${name}`)
      }
    }
    await Promise.all(Array.from({ length: WORKERS }, takeAll))
    const { tell } = await load("ways")
    const played = names.map((name) => [
      name,
      JSON.parse(readFileSync(fileOf(name), "utf8")),
    ])
    console.log(tell(played))
  }
} finally {
  await server.close()
}
