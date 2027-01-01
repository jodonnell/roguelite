/*
 * Tells at GitHub whether this very commit has passed all tests already, on another
 * branch. So a batch that was tested as claude/joined isn't tested again as main. It
 * says "passed=true" only if it is sure. Whatever is odd means that all is tested.
 */
import { appendFileSync } from "node:fs"

const {
  GITHUB_API_URL: api,
  GITHUB_REPOSITORY: repo,
  GITHUB_SHA: commit,
  GITHUB_RUN_ID: ownRun,
  GITHUB_JOB: ownJob,
  GITHUB_OUTPUT: output,
} = process.env

const ask = async (path) => {
  const answer = await fetch(`${api}/repos/${repo}/actions/${path}`, {
    headers: { authorization: `Bearer ${process.env.TOKEN}` },
    signal: AbortSignal.timeout(10_000),
  })
  if (!answer.ok) throw new Error(`GitHub says ${answer.status} to ${path}`)
  return answer.json()
}

/** Those that ended by themselves. What was skipped or broken off tells nothing. */
const TELLS_NOTHING = ["cancelled", "skipped"]

const findRun = async () => {
  const { workflow_runs: all, total_count: count } = await ask(
    `workflows/tests.yml/runs?head_sha=${commit}&per_page=100`,
  )
  const runs = all.filter(
    ({ id, head_sha, status, conclusion }) =>
      String(id) !== ownRun &&
      head_sha === commit &&
      status === "completed" &&
      !TELLS_NOTHING.includes(conclusion),
  )
  // One that failed may have done so by chance, or not.
  const isClean = runs.every(({ conclusion }) => conclusion === "success")
  if (!isClean || count > all.length) return null
  for (const run of runs) {
    const { jobs, total_count } = await ask(`runs/${run.id}/jobs?per_page=100`)
    // A run that trusted another has skipped its tests, and passes too.
    const tests = jobs.filter(({ name }) => name !== ownJob)
    const hasTested =
      total_count === jobs.length &&
      tests.length > 0 &&
      tests.every(({ conclusion }) => conclusion === "success")
    if (hasTested) return run
  }
  return null
}

const run = await findRun().catch((error) => {
  console.log(`Can't tell: ${error.message}`)
  return null
})
console.log(
  run
    ? `${commit} has passed on ${run.head_branch}: ${run.html_url}`
    : `${commit} is to be tested.`,
)
if (run) appendFileSync(output, "passed=true\n")
