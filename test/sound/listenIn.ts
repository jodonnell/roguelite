import type { Synth } from "@/src/sound/synth"

/** Stands in for Web Audio. It notes the pitches, and when each source stops, and is as strict. */
export const listenIn = () => {
  const ends: number[] = []
  const pitches: number[] = []
  const param = {
    value: 0,
    setValueAtTime() {},
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime(to: number) {
      if (!(to > 0)) throw new RangeError(`It can't fall to ${to}`)
    },
  }
  const node = () => ({
    gain: param,
    frequency: { ...param, setValueAtTime: (to: number) => pitches.push(to) },
    Q: param,
    connect: (to: unknown) => to,
    start() {},
    stop: (at: number) => ends.push(at),
  })
  const context = {
    sampleRate: 100,
    createGain: node,
    createOscillator: node,
    createBiquadFilter: node,
    createBufferSource: node,
    createBuffer: () => ({ getChannelData: () => new Float32Array(1) }),
  }
  const synth = { context, out: node(), at: 0 }
  return { ends, pitches, synth: synth as unknown as Synth }
}
