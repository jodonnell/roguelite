import { describe, expect, it, vi } from "vitest"
import type { Synth } from "@/src/sound/synth"
import { createVoices } from "@/src/sound/voices"

/** Notes when each voice is faded, as nothing can be heard here. */
const newVoices = () => {
  const out = {} as AudioNode
  const synthAt = (at: number) => {
    const gain = { setTargetAtTime: vi.fn() }
    const createGain = () => ({ gain, connect() {} })
    const context = { createGain } as unknown as BaseAudioContext
    return { gain, synth: { context, out, at } satisfies Synth }
  }
  const voices = createVoices()
  const say = (makers: readonly number[], at = 0) => {
    const { gain, synth } = synthAt(at)
    voices.of(makers, synth)
    return () => gain.setTargetAtTime.mock.calls.length > 0
  }
  return { voices, say }
}

describe("the voices", () => {
  it("fade when who makes them is hushed, and no others do", () => {
    const { voices, say } = newVoices()
    const [first, second] = [say([1]), say([2])]
    voices.hush([1], 0.1)
    expect(first()).toBe(true)
    expect(second()).toBe(false)
  })

  it("go on until the last who makes them is hushed", () => {
    const { voices, say } = newVoices()
    const both = say([1, 2])
    voices.hush([1], 0.1)
    expect(both()).toBe(false)
    voices.hush([2], 0.1)
    expect(both()).toBe(true)
  })

  it("all fade at once", () => {
    const { voices, say } = newVoices()
    const said = [say([1]), say([2])]
    voices.hush("all", 0.1)
    expect(said.map((isFaded) => isFaded())).toEqual([true, true])
  })
})
