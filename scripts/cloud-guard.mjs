// Answers for the user on a cloud VM, where nobody is there to approve anything: what would
// wait for them is refused at once, so that the session goes on in another way. It allows
// nothing that wasn't allowed before. See "Working in the cloud" in AGENTS.md. It does nothing
// elsewhere. The hooks in .claude/settings.json call it.
import { readFileSync } from "node:fs"

/** The commands in a line of a shell, without texts and without files written in it. */
const partsOf = (command) =>
  command
    .replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n\s*\2(?=\n|$)/g, "$3")
    .replace(/'[^']*'|"(?:\\.|[^"\\])*"/g, (text) =>
      text.includes(".git/") ? ".git/" : "text",
    )
    .split(/&&|\|\||[;|&\n()]/)
    .map((part) => part.trim())

const WRITES =
  /^(?:sudo\s+)?(?:rm|rmdir|mv|cp|ln|tee|touch|mkdir|chmod|truncate|sed\s+-i)\b/
const IN_GIT = /(?:^|[\s/>=])\.git\//

const whyNotRun = (command) => {
  for (const part of partsOf(command)) {
    if (/^(?:sudo\s+)?rm\s/.test(part) && /[*?[]/.test(part)) {
      return "Deleting with a wildcard needs an approval. Leave the files, and use a new folder."
    }
    const isWritten = WRITES.test(part) || />\s*\S*\.git\//.test(part)
    if (isWritten && IN_GIT.test(part)) {
      return "Changing what is inside .git/ needs an approval. Use git's own commands."
    }
  }
  return null
}

const whyNot = (tool, input) => {
  if (tool === "Bash") return whyNotRun(input.command ?? "")
  if (["Edit", "Write", "NotebookEdit"].includes(tool)) {
    const path = input.file_path ?? input.notebook_path ?? ""
    return path.includes("/.git/")
      ? "Nothing inside .git/ is to be changed."
      : null
  }
  if (tool === "AskUserQuestion") {
    return "Nobody is there to answer. Choose, and say in your report what you chose."
  }
  // Agents of its own have an id of this form.
  if (
    tool === "SendMessage" &&
    !/^(?:main|a[0-9a-f]{8,})$/.test(input.to ?? "")
  ) {
    return "Write to no other session. Say it in your report and push it."
  }
  return null
}

const answer = (output) =>
  process.stdout.write(JSON.stringify({ hookSpecificOutput: output }))

if (process.env.CLAUDE_CODE_REMOTE === "true") {
  const { hook_event_name, tool_name, tool_input } = JSON.parse(
    readFileSync(0, "utf8"),
  )
  if (hook_event_name === "PermissionRequest") {
    const message =
      "Nobody is there to approve this, so it is refused. Do it another way that needs no approval, or leave it out and say so in your report."
    answer({
      hookEventName: hook_event_name,
      decision: { behavior: "deny", message },
    })
  } else {
    const reason = whyNot(tool_name, tool_input ?? {})
    if (reason) {
      answer({
        hookEventName: hook_event_name,
        permissionDecision: "deny",
        permissionDecisionReason: `${reason} Nothing of this call was run.`,
      })
    }
  }
}
