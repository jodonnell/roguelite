/*
 * Tells which branches at GitHub clash with main and with each other, and in which files.
 *
 *   npm run clashes                       all of them: who clashes with whom, and where most
 *   npm run clashes pages rooms           only what these two clash with, file by file
 *   npm run clashes onto=claude/joined    as if that were main
 *   npm run clashes try pages rooms       puts them together on main, in a folder of its own,
 *                                         and sees whether lint, types and tests still pass
 *   npm run clashes busy src/sim          which files in there have changed on branches with a
 *                                         commit in the last 6 hours, so that whoever tidies
 *                                         up can leave them alone. Others: hours=48
 *
 * It changes no branch and no file here: what git writes to find out goes to a folder that is
 * thrown away. Only the list of branches at GitHub is brought up to date.
 */
import { execFile, spawnSync } from "node:child_process"
import { mkdtempSync, rmSync, symlinkSync } from "node:fs"
import { availableParallelism, tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const LEFT_OUT = ["main", "deploy", "start"]
const MOST_FILES = 15

const root = fileURLToPath(new URL("..", import.meta.url))
const began = Date.now()
const words = process.argv.slice(2)
const onto = `origin/${words.find((word) => word.startsWith("onto="))?.slice(5) ?? "main"}`
const isTrying = words[0] === "try"
const isBusy = words[0] === "busy"
const asked = words
  .slice(isTrying || isBusy ? 1 : 0)
  .filter((word) => !/^(onto|hours)=/.test(word))

const away = mkdtempSync(join(tmpdir(), "clashes-"))
process.on("exit", () => rmSync(away, { recursive: true, force: true }))
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => process.exit(1))

const give = (message) => {
  console.error(message)
  process.exit(2)
}
const git = (args, { env = process.env, ok = [0] } = {}) => {
  const { status, stdout, stderr } = spawnSync("git", args, {
    cwd: root,
    env,
    encoding: "utf8",
    maxBuffer: 2 ** 28,
  })
  if (!ok.includes(status)) give(`git ${args[0]} failed: ${stderr}`)
  return stdout.trim()
}

git(["fetch", "--quiet", "--prune", "origin"])
const objects = git([
  "rev-parse",
  "--path-format=absolute",
  "--git-path",
  "objects",
])
const apart = {
  ...process.env,
  GIT_OBJECT_DIRECTORY: away,
  GIT_ALTERNATE_OBJECT_DIRECTORIES: objects,
}

const short = (name) => name.replace(/^origin\/(claude\/)?/, "")
const known = git([
  "for-each-ref",
  "--format=%(refname:short)",
  "refs/remotes/origin",
])
  .split("\n")
  .filter((name) => name.startsWith("origin/") && name !== "origin/HEAD")
if (!known.includes(onto)) give(`There is no branch ${onto}.`)
const branches = known.filter(
  (name) => name !== onto && !LEFT_OUT.includes(short(name)),
)
const find = (word) =>
  branches.find((name) => [name, short(name)].includes(word)) ??
  give(
    `There is no branch ${word}. There are: ${branches.map(short).join(", ")}`,
  )
const chosen = isBusy ? [] : asked.map(find)

/** The branches that have all of each commit in them. */
const holdersOf = (name) =>
  git([
    "for-each-ref",
    "--format=%(refname:short)",
    "--contains",
    name,
    "refs/remotes/origin",
  ]).split("\n")

/** A cloud VM has only the newest history, in which an old branch has nothing in common. */
const isTooOld = (name) => {
  if (git(["merge-base", onto, name], { ok: [0, 1] })) return false
  console.error(`${short(name)}: left out, it parted before the history here`)
  return true
}

/** Merges each pair on paper. Gives the files that clash in each. */
const mergeAll = (pairs) =>
  new Promise((resolve) => {
    if (pairs.length === 0) return resolve([])
    const args = [
      "merge-tree",
      "--write-tree",
      "--name-only",
      "--no-messages",
      "-z",
      "--stdin",
    ]
    const child = execFile(
      "git",
      args,
      { cwd: root, env: apart, maxBuffer: 2 ** 28 },
      (error, stdout, stderr) => {
        if (error) give(`git merge-tree failed: ${stderr || error.message}`)
        // For each: 1 if it is clean, the tree, the files that clash, and nothing.
        const parts = stdout.split("\0")
        const found = []
        for (let at = 0; found.length < pairs.length; at += 1) {
          if (!/^[01]$/.test(parts[at]))
            give("git merge-tree said what isn't understood")
          const files = []
          for (at += 2; parts[at]; at += 1) files.push(parts[at])
          found.push(files)
        }
        resolve(found)
      },
    )
    child.stdin.end(pairs.map((pair) => `${pair.join(" ")}\n`).join(""))
  })

/** The same, on all cores. */
const clashesOf = async (pairs) => {
  const count = Math.min(availableParallelism(), pairs.length)
  const shares = Array.from({ length: count }, (_, share) =>
    pairs.filter((_pair, i) => i % count === share),
  )
  const found = await Promise.all(shares.map(mergeAll))
  return pairs.map((pair, i) => ({
    pair,
    files: found[i % count][Math.floor(i / count)],
  }))
}

const compare = async () => {
  const live = []
  for (const name of branches) {
    const holders = holdersOf(name).filter((other) => other !== name)
    // Of two that are the same, the first stays.
    const holder = holders.find(
      (other) =>
        branches.includes(other) &&
        (git(["rev-parse", other]) !== git(["rev-parse", name]) ||
          other < name),
    )
    if (holders.includes(onto))
      console.log(`${short(name)}: all of it is in ${onto}`)
    else if (holder && !chosen.includes(name)) {
      console.log(`${short(name)}: all of it is in ${short(holder)}`)
    } else if (!isTooOld(name)) live.push(name)
  }
  /** With one branch asked for, whatever has it. With more, only those among them. */
  const isAsked = (pair) =>
    chosen.length < 2
      ? chosen.every((name) => pair.includes(name))
      : pair.every((name) => name === onto || chosen.includes(name))
  const pairs = live
    .flatMap((name, i) => [
      [onto, name],
      ...live.slice(i + 1).map((other) => [name, other]),
    ])
    .filter(isAsked)
  const results = await clashesOf(pairs)
  const clashing = results.filter(({ files }) => files.length > 0)
  const withMain = clashing.filter(({ pair }) => pair[0] === onto)
  const between = clashing.filter(({ pair }) => pair[0] !== onto)

  console.log(`\nWITH ${onto}`)
  for (const { pair, files } of withMain)
    console.log(`  ${short(pair[1])}: ${files.join(", ")}`)
  const clean = results.filter(
    ({ pair, files }) => pair[0] === onto && files.length === 0,
  )
  console.log(
    `  no clash: ${clean.map(({ pair }) => short(pair[1])).join(", ") || "none"}`,
  )

  console.log("\nWITH EACH OTHER")
  if (between.length === 0) console.log("  no clash")
  if (chosen.length > 0) {
    for (const { pair, files } of between) {
      console.log(`  ${pair.map(short).join(" and ")}: ${files.join(", ")}`)
    }
  } else {
    for (const name of live) {
      const others = between
        .filter(({ pair }) => pair.includes(name))
        .map(
          ({ pair, files }) =>
            `${short(pair.find((one) => one !== name))} ${files.length}`,
        )
      if (others.length > 0)
        console.log(`  ${short(name)}: ${others.join(", ")}`)
    }

    const byFile = new Map()
    for (const { pair, files } of between) {
      for (const file of files) {
        const entry = byFile.get(file) ?? { pairs: 0, names: new Set() }
        entry.pairs += 1
        for (const name of pair) entry.names.add(short(name))
        byFile.set(file, entry)
      }
    }
    const files = [...byFile].sort(([, a], [, b]) => b.pairs - a.pairs)
    console.log("\nIN WHICH FILES, and in how many pairs of branches")
    for (const [file, { pairs: count, names }] of files.slice(0, MOST_FILES)) {
      console.log(`  ${file} ${count}: ${[...names].join(", ")}`)
    }
    if (files.length > MOST_FILES)
      console.log(`  and ${files.length - MOST_FILES} more`)

    // Those with the fewest clashes first, each that clashes with none before it.
    const clashCount = (name) =>
      clashing.filter(({ pair }) => pair.includes(name)).length
    const free = []
    for (const name of live.toSorted((a, b) => clashCount(a) - clashCount(b))) {
      const isFree = !clashing.some(
        ({ pair }) =>
          pair.includes(name) &&
          pair.some((one) => one === onto || free.includes(one)),
      )
      if (isFree) free.push(name)
    }
    console.log(
      `\nJOIN WITHOUT A CLASH, all of them\n  ${free.map(short).join(" ") || "none"}`,
    )
    console.log(
      "\nFile by file: npm run clashes <branch> [<branch>]. That no file clashes says",
    )
    console.log(
      "nothing about whether the game still works: npm run clashes try <branch> <branch>",
    )
  }
  console.log(
    `\n${pairs.length} pairs in ${((Date.now() - began) / 1000).toFixed(1)} s`,
  )
}

/** Joins them one after another, and runs the checks on what comes of it. */
const tryTogether = async () => {
  if (chosen.length === 0)
    give("Say which: npm run clashes try <branch> [<branch>]")
  let joined = git(["rev-parse", onto])
  for (const name of chosen) {
    const answer = git(
      [
        "merge-tree",
        "--write-tree",
        "--name-only",
        "--no-messages",
        joined,
        name,
      ],
      { env: apart, ok: [0, 1] },
    )
    const [tree, ...files] = answer.split("\n")
    if (files.length > 0) {
      console.log(
        `${short(name)} clashes with what is before it: ${files.join(", ")}`,
      )
      process.exit(1)
    }
    const as = ["-c", "user.name=clashes", "-c", "user.email=clashes@localhost"]
    const parents = ["-p", joined, "-p", name]
    joined = git([...as, "commit-tree", tree, ...parents, "-m", "Try"], {
      env: apart,
    })
  }
  const place = join(away, "joined")
  const index = { ...apart, GIT_INDEX_FILE: join(away, "index") }
  git(["read-tree", joined], { env: index })
  git(["checkout-index", "--all", `--prefix=${place}/`], { env: index })
  symlinkSync(join(root, "node_modules"), join(place, "node_modules"))
  const checks = [["run", "lint"], ["run", "typecheck"], ["test"]]
  const outcomes = await Promise.all(
    checks.map(
      (args) =>
        new Promise((resolve) => {
          const options = { cwd: place, maxBuffer: 2 ** 28 }
          execFile("npm", args, options, (error, stdout, stderr) =>
            resolve({ args, error, said: `${stdout}\n${stderr}` }),
          )
        }),
    ),
  )
  const failed = outcomes.filter(({ error }) => error)
  for (const { said } of failed) console.log(said)
  if (failed.length > 0) {
    const which = failed.map(({ args }) => args.at(-1)).join(" and ")
    console.log(`Together they fail: ${which}`)
    process.exit(1)
  }
  const names = chosen.map(short).join(", ")
  console.log(
    `${names} on ${onto}: lint, types and tests pass, ${Math.round((Date.now() - began) / 1000)} s`,
  )
}

/** Each file that a branch has changed since it left main, and which branches those are. */
const tellBusy = () => {
  const hours = Number(
    words.find((word) => word.startsWith("hours="))?.slice(6) ?? 6,
  )
  const own = git(["branch", "--show-current"])
  const busy = new Map()
  for (const name of branches) {
    const last = Number(git(["log", "-1", "--format=%ct", name])) * 1000
    if (name === `origin/${own}` || began - last > hours * 3_600_000) continue
    if (holdersOf(name).includes(onto)) continue
    if (isTooOld(name)) continue
    // With three dots, it is from where the two parted.
    const files = git([
      "diff",
      "--name-only",
      "--no-renames",
      `${onto}...${name}`,
    ])
    for (const file of files.split("\n").filter(Boolean)) {
      if (asked.length > 0 && !asked.some((path) => file.startsWith(path)))
        continue
      busy.set(file, [...(busy.get(file) ?? []), short(name)])
    }
  }
  for (const [file, names] of [...busy].toSorted(([a], [b]) =>
    a < b ? -1 : 1,
  ))
    console.log(`${file}: ${names.join(", ")}`)
}

if (isTrying) await tryTogether()
else if (isBusy) tellBusy()
else await compare()
