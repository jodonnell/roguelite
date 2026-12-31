/*
 * Runs all unit tests, and lists the files and the tests that take longest.
 *
 *   npm run test:slowest         the twenty slowest
 *   npm run test:slowest 50      or as many as this
 */
import { spawnSync } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("..", import.meta.url))
const most = Number(process.argv[2] ?? 20)
const away = mkdtempSync(join(tmpdir(), "slowest-"))
const report = join(away, "report.json")
const began = Date.now()
const { status } = spawnSync(
  "npx",
  [
    "vitest",
    "run",
    "--reporter=dot",
    "--reporter=json",
    `--outputFile.json=${report}`,
  ],
  { cwd: root, stdio: "inherit" },
)
const wall = Date.now() - began
const { testResults, numTotalTests } = JSON.parse(readFileSync(report, "utf8"))
rmSync(away, { recursive: true })

const files = testResults.map(({ name, startTime, endTime }) => ({
  name: relative(root, name),
  ms: endTime - startTime,
}))
const tests = testResults.flatMap(({ name, assertionResults }) =>
  assertionResults.map(({ fullName, duration }) => ({
    name: `${fullName} (${relative(root, name)})`,
    ms: duration ?? 0,
  })),
)
const list = (title, all) => {
  console.log(`\n${title}`)
  for (const { name, ms } of all
    .toSorted((a, b) => b.ms - a.ms)
    .slice(0, most)) {
    console.log(`${(ms / 1000).toFixed(2).padStart(7)} s  ${name}`)
  }
}
list("SLOWEST FILES: the longest is the least that a run can take", files)
list("SLOWEST TESTS", tests)
const sum = files.reduce((total, { ms }) => total + ms, 0)
console.log(
  `\n${numTotalTests} tests in ${files.length} files: ${(wall / 1000).toFixed(1)} s, and ${(sum / 1000).toFixed(1)} s if one after another`,
)
process.exit(status ?? 1)
