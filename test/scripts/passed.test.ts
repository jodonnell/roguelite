import { execFile } from "node:child_process"
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { promisify } from "node:util"
import { describe, expect, it } from "vitest"

const COMMIT = "c0ffee"
type Run = { id: number; conclusion: string | null; head_sha?: string }

const runs = (...all: readonly Run[]) => ({
  total_count: all.length,
  workflow_runs: all.map((run) => ({
    head_sha: COMMIT,
    status: run.conclusion ? "completed" : "in_progress",
    ...run,
  })),
})
const jobs = (all: Readonly<Record<string, string>>) => ({
  total_count: Object.keys(all).length,
  jobs: Object.entries(all).map(([name, conclusion]) => ({ name, conclusion })),
})
const TESTED = jobs({ "checks (1)": "success", "browser (1)": "success" })

/** Asks a GitHub that answers this to a path that ends so, and "no" to all others. */
const hasPassed = async (answers: Readonly<Record<string, object>>) => {
  const server = createServer(({ url = "" }, response) => {
    const [path] = url.split("?")
    const found = Object.entries(answers).find(([end]) => path.endsWith(end))
    response.statusCode = found ? 200 : 403
    response.end(JSON.stringify(found?.[1] ?? {}))
  })
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve)
  })
  const output = join(mkdtempSync(join(tmpdir(), "passed-")), "output")
  writeFileSync(output, "")
  const { port } = server.address() as AddressInfo
  await promisify(execFile)("node", ["scripts/passed.mjs"], {
    env: {
      ...process.env,
      GITHUB_API_URL: `http://127.0.0.1:${port}`,
      GITHUB_REPOSITORY: "somebody/game",
      GITHUB_SHA: COMMIT,
      GITHUB_RUN_ID: "1",
      GITHUB_JOB: "passed",
      GITHUB_OUTPUT: output,
    },
  })
  server.close()
  return readFileSync(output, "utf8") === "passed=true\n"
}

const PASSED = { id: 2, conclusion: "success" }
const OWN = { id: 1, conclusion: null }

describe("a commit is tested again", () => {
  it("unless all its tests have passed on another branch", async () => {
    const answers = { "/runs": runs(OWN, PASSED), "/2/jobs": TESTED }
    expect(await hasPassed(answers)).toBe(true)
  })

  it.each([
    ["nobody has tested it", runs(OWN)],
    ["it is still being tested", runs(OWN, { id: 2, conclusion: null })],
    ["that was broken off", runs(OWN, { id: 2, conclusion: "cancelled" })],
    ["it has failed", runs({ id: 2, conclusion: "failure" })],
    [
      "it has failed once, and passed",
      runs(PASSED, { id: 3, conclusion: "failure" }),
    ],
    ["it was another commit", runs({ ...PASSED, head_sha: "decaf" })],
    [
      "there are more runs than GitHub tells",
      { ...runs(PASSED), total_count: 2 },
    ],
    ["GitHub tells something else", {}],
  ])("if %s", async (_, answer) => {
    const answers = { "/runs": answer, "/2/jobs": TESTED, "/3/jobs": TESTED }
    expect(await hasPassed(answers)).toBe(false)
  })

  it.each([
    ["only trusted another", jobs({ passed: "success", checks: "skipped" })],
    ["had no tests", jobs({ passed: "success" })],
    ["left one out", jobs({ "checks (1)": "success", browser: "skipped" })],
  ])("if the run that passed %s", async (_, answer) => {
    const answers = { "/runs": runs(PASSED), "/2/jobs": answer }
    expect(await hasPassed(answers)).toBe(false)
  })

  it("if GitHub doesn't answer", async () => {
    expect(await hasPassed({})).toBe(false)
    expect(await hasPassed({ "/runs": runs(PASSED) })).toBe(false)
  })
})
