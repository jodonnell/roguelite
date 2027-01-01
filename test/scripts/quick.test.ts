import { execFileSync } from "node:child_process"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { fullFiles, longFiles } from "../setup/longFiles"

const SCRIPT = resolve("scripts/quick.mjs")
const [LONG, OTHER_LONG] = longFiles

/** What is to be done on a branch that changed these since main, in two commits. */
const planFor = (...paths: readonly string[]) => {
  const cwd = mkdtempSync(join(tmpdir(), "quick-"))
  const git = (...args: readonly string[]) => {
    const who = ["-c", "user.name=Wren", "-c", "user.email=wren@example.com"]
    return execFileSync("git", [...who, ...args], { cwd, encoding: "utf8" })
  }
  const commit = () => git("commit", "--allow-empty", "-qm", "One more")
  git("init", "-q")
  commit()
  git("update-ref", "refs/remotes/origin/main", "HEAD")
  for (const path of paths) {
    mkdirSync(join(cwd, dirname(path)), { recursive: true })
    writeFileSync(join(cwd, path), "new")
    git("add", path)
    commit()
  }
  const env = { ...process.env, GITHUB_OUTPUT: "" }
  const told = execFileSync("node", [SCRIPT, "plan"], { cwd, env })
  return JSON.parse(told.toString()) as { hasCode: boolean; args: string[] }
}

describe("a working branch", () => {
  it.each([
    ["nothing", []],
    ["only texts and pictures", ["docs/shots/hen.jpg", "README.md"]],
  ])("has nothing to test if it changed %s", (_, paths) => {
    expect(planFor(...paths).hasCode).toBe(false)
  })

  it("is tested if it changed code, also before its last commit", () => {
    const { hasCode, args } = planFor("src/sim/hero.ts", "docs/hen.md")
    expect(hasCode).toBe(true)
    expect(args).toContain("--changed")
    expect(args).toContain(`--exclude=${LONG}`)
  })

  it("runs a long test that it changed itself", () => {
    const { args } = planFor(LONG)
    expect(args).not.toContain(`--exclude=${LONG}`)
    expect(args).toContain(`--exclude=${OTHER_LONG}`)
  })

  it.each(["package.json", "scripts/passed.mjs", "assets/hen.woff2"])(
    "runs all quick tests if it changed %s, as nobody knows who needs it",
    (path) => {
      const { hasCode, args } = planFor("src/sim/hero.ts", path)
      expect(hasCode).toBe(true)
      expect(args).not.toContain("--changed")
    },
  )

  it("runs a file with many tests if something near it was changed", () => {
    const many = "test/sim/finds/absurd.test.ts"
    expect(fullFiles).toContain(many)
    const far = planFor("src/draw/hen.ts")
    expect(far.args).toContain(`--exclude=${many}`)
    const near = planFor("src/sim/finds/burn.ts")
    expect(near.args).not.toContain(`--exclude=${many}`)
  })

  it("plays a few runs, and all rooms if it changed one", () => {
    const soak = "test/tester/soak1.test.ts"
    const ofRooms = [
      "sim/rooms/rooms1",
      "tester/furnished",
      "tester/everyDoor1",
    ]
    expect(longFiles).toContain(soak)
    const { args } = planFor("src/sim/hero.ts")
    expect(args).not.toContain(`--exclude=${soak}`)
    const withRoom = planFor("src/sim/rooms/dryDock.ts").args
    for (const name of ofRooms) {
      expect(longFiles).toContain(`test/${name}.test.ts`)
      expect(args).toContain(`--exclude=test/${name}.test.ts`)
      expect(withRoom).not.toContain(`--exclude=test/${name}.test.ts`)
    }
  })

  it("has Vitest leave out what it is told to", () => {
    const args = planFor("package.json").args
    const list = ["vitest", "list", "--filesOnly", ...args]
    const files = execFileSync("npx", list, { encoding: "utf8" })
    expect(files).toContain("test/scripts/quick.test.ts")
    const left = args.map((arg) => arg.replace("--exclude=", ""))
    expect(left.length).toBeGreaterThan(longFiles.length / 2)
    expect(left.filter((file) => files.includes(file))).toEqual([])
  })
})
