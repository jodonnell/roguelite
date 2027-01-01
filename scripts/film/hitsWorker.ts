import { parentPort, workerData } from "node:worker_threads"
import { fights, playFight } from "./hits"

/* Plays fights by the rules alone for `scripts/why.mjs`, which makes several of these. */

if (workerData === "names") parentPort?.postMessage(Object.keys(fights))
else
  parentPort?.on("message", (name: string) => {
    parentPort?.postMessage({ name, ...playFight(name) })
  })
