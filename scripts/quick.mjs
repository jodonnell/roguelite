/*
 * The tests that what a branch has changed since main can break, without those that take
 * long: see `test/setup/longFiles.ts`. Of those, a few run if something near them was
 * changed. This is for the many pushes of a working branch.
 * All tests run before anything gets to main.
 *
 *   npm run test:quick
 *   node scripts/quick.mjs format  looks only at how the changed files are laid out
 *   node scripts/quick.mjs plan    tells only what there is to do, also to GitHub
 */
import { execFileSync, spawnSync } from "node:child_process"
import { appendFileSync, existsSync } from "node:fs"
import { dirname } from "node:path"
import { fullFiles, longFiles } from "../test/setup/longFiles.ts"

const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8" }).split("\0").filter(Boolean)

const [base] = git("merge-base", "origin/main", "HEAD").map((id) => id.trim())
const changed = [
  // Both names of what was renamed.
  ...git("diff", "--name-only", "--no-renames", "-z", base),
  ...git("ls-files", "-z", "--others", "--exclude-standard"),
]
const isText = (path) => path.startsWith("docs/") || path.endsWith(".md")
/** Vitest finds out who imports these. Who needs anything else, nobody knows. */
const isImported = (path) => /^(src|test|e2e)\/.*\.ts$/.test(path)

/** Ends with what this ends with. */
const run = (...command) => {
  const { status } = spawnSync("npx", command, { stdio: "inherit" })
  process.exit(status ?? 1)
}

const code = changed.filter((path) => !isText(path))
/** These have found the most that was wrong, and are worth their time in each run. */
const ALWAYS = ["test/tester/soak1.test.ts"]
/** Whoever plays all rooms, in files that take long. */
const OF_ROOMS = /^test\/(sim\/rooms\/rooms|tester\/(furnished|everyDoor))/

/** What is tested in `test/sim/finds/` is in `src/sim/finds/`. */
const folderOf = (file) => {
  if (OF_ROOMS.test(file)) return "src/sim/rooms/"
  if (longFiles.includes(file)) return null
  return `${dirname(file)}/`.replace(/^test\//, "src/")
}
const isWorthIt = (file) => {
  const folder = folderOf(file)
  return (
    ALWAYS.includes(file) ||
    code.includes(file) ||
    (folder && code.some((path) => path.startsWith(folder)))
  )
}
const left = [...longFiles, ...fullFiles].filter((file) => !isWorthIt(file))

const which = code.every(isImported) ? ["--changed", base] : []
const args = [...which, ...left.map((file) => `--exclude=${file}`)]

if (process.argv[2] === "plan") {
  const plan = { hasCode: code.length > 0, args }
  console.log(JSON.stringify(plan))
  const { GITHUB_OUTPUT: output } = process.env
  if (output) appendFileSync(output, `has-code=${plan.hasCode}\n`)
} else if (process.argv[2] === "format") {
  const files = code.filter((path) => path.endsWith(".ts") && existsSync(path))
  // Another version or other rules may want all of them in another way.
  const isOther = code.some((path) =>
    /^(package|\.(prettier|editorconfig))/.test(path),
  )
  if (isOther) run("npm", "run", "format:check")
  if (files.length > 0) run("prettier", "-c", ...files)
} else if (code.length > 0) {
  console.log(`Without ${left.length} long files of tests.`)
  run("vitest", "run", ...args)
}
