/*
 * Plays runs again that somebody has played, and tells what happened in them.
 *
 *   npm run replay                          all runs in replays/, in a table
 *   npm run replay <file>                   the runs in a file, in a table, or the only one
 *   npm run replay <file> <run>             what happened in one of them, as a text
 *   npm run replay <file> [run] film <from step> <to step>
 *   npm run replay <file> habits [<level> ...]
 *                                           how somebody plays in all of them, beside bots
 *                                           from the same starts, and the knobs that fit.
 *                                           Debug runs are left out, unless it says `debug` too
 *   npm run replay <file> [run] picture <step> [<step> ...]
 *
 * A file is one that the game wrote into replays/, or one that was saved in its settings.
 * The films and pictures land in node_modules/.cache/replay, or in the folder that OUT
 * names. After `--`, `--size=1280x720` sets how large, and `--every=2` takes only each
 * second step of a film.
 */
import { spawnSync } from "node:child_process"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { basename, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
// It lets Node read the code of the game as it is.
import "../test/setup/load.ts"

const root = fileURLToPath(new URL("..", import.meta.url))
const words = process.argv.slice(2).filter((word) => !word.startsWith("--"))
// The rules import each other in circles, and have to be loaded from this end.
await import("../src/sim/run.ts")
const { readRuns } = await import("./replay/file.ts")
const { table, tell } = await import("./replay/tell.ts")

const stop = (why) => {
  console.error(why)
  process.exit(1)
}
const readFile = (file) =>
  readRuns(readFileSync(file, "utf8")) ?? stop(`${file} has no runs in it.`)
const readFolder = (folder) =>
  existsSync(folder)
    ? readdirSync(folder)
        .filter((name) => name.endsWith(".json"))
        .sort()
        .flatMap((name) => readFile(join(folder, name)))
    : []

const git = (...args) => spawnSync("git", args, { cwd: root, encoding: "utf8" })

/** Says so if the rules aren't those that a run was played with. */
const compareVersion = ({ version }, file) => {
  const commit = version.replace("+", "")
  const isKnown = git("cat-file", "-e", `${commit}^{commit}`).status === 0
  const isSame =
    isKnown && git("diff", "--quiet", commit, "--", "src/sim").status === 0
  if (version.endsWith("+")) {
    console.log(
      `It was played with ${commit.slice(0, 10)} and changes that weren't committed then, so it may go astray.`,
    )
  }
  if (isSame) return
  if (!isKnown) {
    console.log(
      `THE VERSION IS ANOTHER ONE: ${commit}, which isn't here. Look for it with "git fetch origin".\n`,
    )
    return
  }
  const short = commit.slice(0, 10)
  console.log(
    `THE VERSION IS ANOTHER ONE: src/sim has changed since ${short}. To play it with the rules of then:\n` +
      `  git worktree add --detach ../replay-${short} ${short} && cd ../replay-${short} && npm ci\n` +
      `  npm run replay ${resolve(file)}\n`,
  )
}

const [given = `${root}replays`, ...rest] = words
// npm runs this in the folder of the game, wherever it was called from.
const file = resolve(process.env.INIT_CWD ?? ".", given)
if (!existsSync(file)) {
  stop(
    words.length > 0
      ? `There is no ${file}.`
      : "There is no replays/ yet: play a run with npm run dev, or give the file of one.",
  )
}
const runs = statSync(file).isDirectory() ? readFolder(file) : readFile(file)
if (runs.length === 0) stop(`There are no runs in ${file}.`)

if (rest[0] === "habits") {
  const { compareHabits } = await import("./replay/habits.mjs")
  const isSame = ({ version }) => {
    const commit = version.replace("+", "")
    return (
      !version.endsWith("+") &&
      git("diff", "--quiet", commit, "--", "src/sim").status === 0
    )
  }
  const isAll = rest.includes("debug")
  const real = isAll ? runs : runs.filter(({ debug }) => !debug)
  const left = runs.length - real.length
  if (left > 0) console.log(`Without ${left} debug runs.`)
  if (real.length === 0) stop("There are no other runs in it.")
  const levels = rest.slice(1).filter((word) => word !== "debug")
  await compareHabits(root, real, levels, isSame)
  process.exit()
}

const number = /^\d+$/.test(rest[0] ?? "") ? Number(rest.shift()) : null
const [deed, ...steps] = rest
if (number === null && runs.length > 1) {
  console.log(table(runs))
  if (deed) stop(`\nWhich of them? Say its number before "${deed}".`)
  process.exit()
}
const replay =
  runs[(number ?? 1) - 1] ?? stop(`There are only ${runs.length} runs.`)
compareVersion(replay, file)
if (!deed) console.log(tell(replay, number ?? 1))
else if (deed === "film" || deed === "picture") {
  const { shoot } = await import("./replay/shoot.mjs")
  const name = `${basename(file, ".json")}-${number ?? 1}`
  await shoot({ root, replay, name, deed, steps: steps.map(Number) })
} else stop(`It can "film" or "picture", and not "${deed}".`)
