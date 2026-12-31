import { spawnSync } from "node:child_process"
import { describe, expect, it } from "vitest"

const VM = { CLAUDE_CODE_REMOTE: "true" }

/** What the guard answers to a call of a tool. */
const ask = (
  event: "PreToolUse" | "PermissionRequest",
  tool_name: string,
  tool_input: object,
  env: Record<string, string> = VM,
) => {
  const { status, stdout } = spawnSync("node", ["scripts/cloud-guard.mjs"], {
    input: JSON.stringify({ hook_event_name: event, tool_name, tool_input }),
    env: { PATH: process.env.PATH, ...env },
    encoding: "utf8",
  })
  expect(status).toBe(0)
  return stdout ? JSON.parse(stdout).hookSpecificOutput : null
}
const isRefused = (command: string) =>
  ask("PreToolUse", "Bash", { command })?.permissionDecision === "deny"

describe("the guard of the cloud VMs", () => {
  it("refuses whatever would wait for a person, and says so", () => {
    const answer = ask("PermissionRequest", "Bash", { command: "anything" })
    expect(answer.decision.behavior).toBe("deny")
    expect(answer.decision.message).toMatch(/another way/)
  })

  it("does nothing on a computer with a person at it", () => {
    for (const event of ["PreToolUse", "PermissionRequest"] as const) {
      expect(ask(event, "Bash", { command: "rm -f clip/*" }, {})).toBeNull()
    }
  })

  it.each([
    "rm -f clip/*",
    "mkdir -p clip; rm -f clip/*\necho done",
    "cd out && rm -rf shot-?.jpg",
    "rm .git/index.lock",
    "echo x > .git/info/exclude",
    "sed -i s/a/b/ /home/user/roguelite/.git/config",
  ])("refuses %j", (command) => {
    expect(isRefused(command)).toBe(true)
  })

  it.each([
    "rm test/tester/zz.test.ts",
    "ls src/*.ts",
    "npm run check",
    "git commit -m 'Say why rm clip/* is refused'",
    "cat .git/HEAD",
    "rm .gitignore",
    "cat > notes.md <<'E'\nrm -f clip/*\nE\nls",
  ])("lets %j through", (command) => {
    expect(isRefused(command)).toBe(false)
  })

  it("refuses to write inside .git, to ask, and to write to other sessions", () => {
    const answers = [
      ask("PreToolUse", "Write", { file_path: "/x/.git/hooks/pre-commit" }),
      ask("PreToolUse", "AskUserQuestion", {}),
      ask("PreToolUse", "SendMessage", { to: "o-start" }),
    ]
    for (const answer of answers) {
      expect(answer.permissionDecision).toBe("deny")
    }
    expect(ask("PreToolUse", "Write", { file_path: "/x/src/a.ts" })).toBeNull()
  })
})
