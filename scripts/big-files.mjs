/*
 * Finds files that are too big for the repository: those that aren't in main yet, on the
 * disk or in any commit. One that was committed and then deleted is still in the history,
 * and everybody downloads it from then on.
 */
import { spawnSync } from "node:child_process"
import { existsSync, statSync } from "node:fs"

/** The biggest clip so far has 4.2 MB. */
const MOST = 5_000_000

const git = (args, input) => {
  const { status, stdout, stderr } = spawnSync("git", args, {
    input,
    encoding: "utf8",
    maxBuffer: 2 ** 28,
  })
  if (status !== 0) {
    console.error(`git ${args[0]} failed: ${stderr}`)
    process.exit(2)
  }
  return stdout.trim().split("\n").filter(Boolean)
}
const tell = (size, path) => `${(size / 1e6).toFixed(1)} MB  ${path}`

const objects = git(["rev-list", "--objects", "HEAD", "--not", "origin/main"])
const format = "--batch-check=%(objecttype) %(objectsize) %(rest)"
const committed = git(["cat-file", format], objects.join("\n")).flatMap(
  (line) => {
    const [, type, size, path] = /^(\S+) (\d+) ?(.*)$/.exec(line)
    return type === "blob" && size > MOST ? [tell(size, path)] : []
  },
)
const changed = [
  ...git(["diff", "--name-only", "-z", "origin/main"]),
  ...git(["ls-files", "-z", "--others", "--exclude-standard"]),
]
const onDisk = changed
  .flatMap((all) => all.split("\0"))
  .filter((path) => path && existsSync(path) && statSync(path).size > MOST)
  .map((path) => tell(statSync(path).size, path))

if (committed.length > 0) {
  console.error(
    `Too big, and in a commit of this branch:\n${committed.join("\n")}`,
  )
  console.error(
    "Deleting them doesn't help: take them out of the commit that added them.",
  )
}
if (onDisk.length > 0) {
  console.error(`Too big, or not meant to be here:\n${onDisk.join("\n")}`)
}
if (committed.length + onDisk.length > 0) process.exit(1)
