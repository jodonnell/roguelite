/*
 * Tells whether GitHub has passed this very commit already, with all tests, on whatever
 * branch. So a batch that was tested as claude/joined isn't tested again as main. It
 * says "passed=true" only if it is sure. Whatever is odd means that all is tested.
 */
import { execFileSync } from "node:child_process"
import { appendFileSync } from "node:fs"

const {
  GITHUB_API_URL: api,
  GITHUB_REPOSITORY: repo,
  GITHUB_SHA: commit,
  GITHUB_RUN_ID: ownRun,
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

/** All that has to have passed, as `tests.yml` names it. A quick run has none of it. */
const ALL_TESTS = [
  "checks (1)",
  "checks (2)",
  "checks (3)",
  "checks (4)",
  "checks (5)",
  "browser (1)",
  "browser (2)",
]

const git = (...args) => {
  const options = { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
  return execFileSync("git", args, options).trim()
}
/** The one before, if this is an empty "Done: ..." after it: then both are the same. */
const sameBefore = (name) => {
  try {
    const parents = git("show", "-s", "--format=%P", name).split(" ")
    const [tree, before] = [name, parents[0]].map((one) =>
      git("rev-parse", "--verify", `${one}^{tree}`),
    )
    return parents.length === 1 && tree === before ? parents[0] : null
  } catch {
    // It isn't here.
    return null
  }
}

/** Those that ended by themselves. What was skipped or broken off tells nothing. */
const TELLS_NOTHING = ["cancelled", "skipped"]

/** Those of a commit that may tell something. */
const runsOf = async (name) => {
  const { workflow_runs: all, total_count: count } = await ask(
    `workflows/tests.yml/runs?head_sha=${name}&per_page=100`,
  )
  const runs = all.filter(
    ({ id, head_sha, status, conclusion }) =>
      String(id) !== ownRun &&
      head_sha === name &&
      status === "completed" &&
      !TELLS_NOTHING.includes(conclusion),
  )
  // One that failed may have done so by chance, or not.
  const isClean = runs.every(({ conclusion }) => conclusion === "success")
  if (!isClean) throw new Error(`${name} has failed before`)
  if (count > all.length) throw new Error(`there are more runs of ${name}`)
  return runs
}

const findRun = async () => {
  const runs = []
  for (let name = commit; name; name = sameBefore(name)) {
    runs.push(...(await runsOf(name)))
  }
  for (const run of runs) {
    const { jobs, total_count } = await ask(`runs/${run.id}/jobs?per_page=100`)
    const hasPassed = (test) =>
      jobs.some(
        ({ name, conclusion }) => name === test && conclusion === "success",
      )
    const hasTested = total_count === jobs.length && ALL_TESTS.every(hasPassed)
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
