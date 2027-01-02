/*
 * Runs several npm scripts at the same time, and shows what each had to say once it is
 * done. All of them run to their end, as the others may tell more about what is broken.
 *
 *   node scripts/side-by-side.mjs lint knip
 *
 * At GitHub they fill the machine. Elsewhere somebody works at it: two at a time.
 */
import { spawn } from "node:child_process"

const names = process.argv.slice(2)
const AT_ONCE = process.env.CI ? names.length : 2

const run = (name) =>
  new Promise((done) => {
    const began = Date.now()
    const child = spawn("npm", ["run", "--silent", name])
    const said = []
    child.stdout.on("data", (part) => said.push(part))
    child.stderr.on("data", (part) => said.push(part))
    child.on("error", (error) => said.push(Buffer.from(`${error}\n`)))
    child.on("close", (status) => {
      const seconds = ((Date.now() - began) / 1000).toFixed(1)
      const how = status === 0 ? "passed" : "FAILED"
      console.log(`\n${name} ${how} after ${seconds} s`)
      process.stdout.write(Buffer.concat(said))
      done(status === 0)
    })
  })

const left = [...names]
const passed = []
const work = async () => {
  for (let name = left.shift(); name; name = left.shift()) {
    passed.push(await run(name))
  }
}
await Promise.all(Array.from({ length: AT_ONCE }, work))
process.exitCode = passed.every(Boolean) ? 0 : 1
