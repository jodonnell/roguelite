import { execFile, execFileSync } from "node:child_process"
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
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
/** All jobs with tests, as the workflow has them now. */
const NAMES = [
  ...readFileSync(".github/workflows/tests.yml", "utf8").matchAll(
    /^ {2}(\w+):\n(?:(?: {4}.*)?\n)*? {8}(?:part|half): \[(.*)\]$/gm,
  ),
].flatMap(([, job, parts]) => parts.split(", ").map((one) => `${job} (${one})`))
const PASSED_ALL = Object.fromEntries(NAMES.map((name) => [name, "success"]))
const TESTED = jobs({ quick: "skipped", passed: "skipped", ...PASSED_ALL })

/** Asks a GitHub that answers this to a path that ends so, and "no" to all others. */
const hasPassed = async (
  answers: Readonly<Record<string, object>>,
  { commit = COMMIT, cwd = "." } = {},
) => {
  const server = createServer(({ url = "" }, response) => {
    const [path] = url.split("?")
    const found = Object.entries(answers).find(
      ([end]) => path.endsWith(end) || url.includes(`head_sha=${end}&`),
    )
    response.statusCode = found ? 200 : 403
    response.end(JSON.stringify(found?.[1] ?? {}))
  })
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve)
  })
  const output = join(mkdtempSync(join(tmpdir(), "passed-")), "output")
  writeFileSync(output, "")
  const { port } = server.address() as AddressInfo
  await promisify(execFile)("node", [resolve("scripts/passed.mjs")], {
    cwd,
    env: {
      ...process.env,
      GITHUB_API_URL: `http://127.0.0.1:${port}`,
      GITHUB_REPOSITORY: "somebody/game",
      GITHUB_SHA: commit,
      GITHUB_RUN_ID: "1",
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

  it("if it only passed the quick run of a working branch", async () => {
    const quick = jobs({
      quick: "success",
      passed: "skipped",
      checks: "skipped",
      browser: "skipped",
    })
    const answers = { "/runs": runs(PASSED), "/2/jobs": quick }
    expect(await hasPassed(answers)).toBe(false)
  })

  it.each<readonly [string, object]>([
    ["only trusted another", jobs({ passed: "success", checks: "skipped" })],
    ["had no tests", jobs({ passed: "success" })],
    ...NAMES.flatMap((name) => {
      const { [name]: _, ...others } = PASSED_ALL
      return [
        [`skipped ${name}`, jobs({ ...PASSED_ALL, [name]: "skipped" })],
        [`didn't have ${name}`, jobs(others)],
      ] as const
    }),
  ])("if the run that passed %s", async (_, answer) => {
    const answers = { "/runs": runs(PASSED), "/2/jobs": answer }
    expect(await hasPassed(answers)).toBe(false)
  })

  it("if GitHub doesn't answer", async () => {
    expect(await hasPassed({})).toBe(false)
    expect(await hasPassed({ "/runs": runs(PASSED) })).toBe(false)
  })
})

describe("an empty commit that only says that all is done", () => {
  /** A commit, and one after it that changes this. */
  const commits = (changed: Readonly<Record<string, string>>) => {
    const cwd = mkdtempSync(join(tmpdir(), "passed-"))
    const git = (...args: readonly string[]) => {
      const who = ["-c", "user.name=Wren", "-c", "user.email=wren@example.com"]
      const told = execFileSync("git", [...who, ...args], { cwd })
      return told.toString().trim()
    }
    const commit = (files: Readonly<Record<string, string>>) => {
      for (const [name, text] of Object.entries(files)) {
        writeFileSync(join(cwd, name), text)
        git("add", name)
      }
      git("commit", "--allow-empty", "-qm", "Done: this")
      return git("rev-parse", "HEAD")
    }
    git("init", "-q")
    const before = commit({ "hen.ts": "hen" })
    return { cwd, before, commit: commit(changed) }
  }

  it("has passed if the one before it has", async () => {
    const { before, ...done } = commits({})
    const answers = {
      [done.commit]: runs(),
      [before]: runs({ ...PASSED, head_sha: before }),
      "/2/jobs": TESTED,
    }
    expect(await hasPassed(answers, done)).toBe(true)
  })

  it("is tested if it isn't empty after all", async () => {
    const { before, ...done } = commits({ "hen.ts": "goose" })
    const answers = {
      [done.commit]: runs(),
      [before]: runs({ ...PASSED, head_sha: before }),
      "/2/jobs": TESTED,
    }
    expect(await hasPassed(answers, done)).toBe(false)
  })

  it("is tested if it has failed itself", async () => {
    const { before, ...done } = commits({})
    const failed = { id: 3, conclusion: "failure", head_sha: done.commit }
    const answers = {
      [done.commit]: runs(failed),
      [before]: runs({ ...PASSED, head_sha: before }),
      "/2/jobs": TESTED,
    }
    expect(await hasPassed(answers, done)).toBe(false)
  })
})
