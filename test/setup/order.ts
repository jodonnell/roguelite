import { BaseSequencer, type TestSpecification } from "vitest/node"
import { secondsOf } from "./longFiles.ts"

const longestFirst = (files: readonly TestSpecification[]) =>
  files.toSorted((a, b) => secondsOf(b.moduleId) - secondsOf(a.moduleId))

/** The last machine at GitHub checks the code first, which takes as long as such tests. */
const SECONDS_OF_CODE = 40

/**
 * Begins with the longest files, so that none is left over at the end. By itself Vitest
 * can't tell at GitHub which those are, and deals them out by chance.
 */
export class LongestFirst extends BaseSequencer {
  /** Each file goes to the machine that has least to do so far. */
  override async shard(files: TestSpecification[]) {
    const { index, count } = this.ctx.config.shard!
    const machines = Array.from({ length: count }, (_, i) => ({
      seconds: i === count - 1 ? SECONDS_OF_CODE : 0,
      files: [] as TestSpecification[],
    }))
    // All machines have to agree on the order.
    const inOrder = files.toSorted((a, b) => (a.moduleId < b.moduleId ? -1 : 1))
    for (const file of longestFirst(inOrder)) {
      const [least] = machines.toSorted((a, b) => a.seconds - b.seconds)
      least.files.push(file)
      least.seconds += secondsOf(file.moduleId)
    }
    return machines[index - 1].files
  }

  override async sort(files: TestSpecification[]) {
    return longestFirst(await super.sort(files))
  }
}
