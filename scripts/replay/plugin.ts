import { execFileSync } from "node:child_process"
import { mkdir, writeFile } from "node:fs/promises"
import type { IncomingMessage } from "node:http"
import type { Plugin } from "vite"
import { readRuns } from "./file.ts"

/*
 * Two small things that the game asks of whoever builds or serves it, so that a run can
 * be played again: which version it is, and, while it is being made, a folder for runs.
 */

const MOST_BYTES = 2_000_000
const HERE = ["127.0.0.1", "::1", "::ffff:127.0.0.1"]

const git = (root: string, ...words: string[]) =>
  execFileSync("git", words, { cwd: root, encoding: "utf8" }).trim()

/** The commit, with a "+" after it if the code isn't quite what was committed. */
const versionOf = (root: string): string => {
  try {
    const changed = git(root, "status", "--porcelain", "--", "src", "main.ts")
    return git(root, "rev-parse", "HEAD") + (changed ? "+" : "")
  } catch {
    return "unknown"
  }
}

/** Puts the version into the page. While the game is made, that is asked at each visit. */
export const tellVersion = (): Plugin => {
  let root = ""
  return {
    name: "tell-version",
    configResolved(config) {
      root = config.root
    },
    transformIndexHtml: () => [
      { tag: "meta", attrs: { name: "version", content: versionOf(root) } },
    ],
  }
}

/** Whether the game itself asks, in a browser on this computer. */
const isOwn = ({ method, headers, socket }: IncomingMessage) =>
  method === "POST" &&
  HERE.includes(socket.remoteAddress ?? "") &&
  headers["content-type"] === "application/json" &&
  !!headers.host &&
  headers.origin === `http://${headers.host}`

/** What is sent, or null if it is too much. */
const read = async (request: IncomingMessage): Promise<string | null> => {
  const parts: Buffer[] = []
  let size = 0
  for await (const part of request) {
    size += part.length
    // It is read to the end even so: who is cut off while sending gets no answer.
    if (size <= MOST_BYTES) parts.push(part)
  }
  return size > MOST_BYTES ? null : Buffer.concat(parts).toString("utf8")
}

/** From when it was played: as in 2031-04-09_14-32-05-123. Nobody else has a say in it. */
const nameFor = (at: number) =>
  new Date(at)
    .toISOString()
    .slice(0, 23)
    .replace("T", "_")
    .replace(/[:.]/g, "-")

/** Writes each run that the game hands over into `replays/`, which git ignores. */
export const keepReplays = (): Plugin => ({
  name: "keep-replays",
  apply: "serve",
  configureServer({ config, middlewares }) {
    const folder = `${config.root}/replays`
    middlewares.use("/__replays", (request, response) => {
      const answer = (status: number) => {
        response.statusCode = status
        response.end()
      }
      const take = async () => {
        if (!isOwn(request)) return answer(403)
        const text = await read(request)
        const runs = text === null ? null : readRuns(text)
        if (runs?.length !== 1) return answer(400)
        const name = nameFor(runs[0].at)
        await mkdir(folder, { recursive: true })
        await writeFile(
          `${folder}/${name}.json`,
          JSON.stringify({ form: 1, runs }),
        )
        return answer(204)
      }
      take().catch(() => answer(500))
    })
  },
})
