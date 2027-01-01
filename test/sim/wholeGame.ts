import { beforeAll } from "vitest"
/*
 * Runs before each file of tests. The rules import each other in circles, as a quirk
 * may ask for a foe, and a foe for a quirk. Loaded from the wrong end, a list of them
 * has a hole. The game starts here too.
 */
import "@/src/sim/run"
import { forgetRuns } from "./play"

beforeAll(forgetRuns)
