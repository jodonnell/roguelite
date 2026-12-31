import { createChance, createOrchestra, type Told } from "./orchestra"

/*
 * Where the strings are played: beside the game, where nothing that it does can hold them
 * up. This file is loaded there by itself.
 */

declare const sampleRate: number
declare const currentTime: number
declare const registerProcessor: (name: string, made: unknown) => void
declare const AudioWorkletProcessor: new () => { readonly port: MessagePort }

registerProcessor(
  "strings",
  class extends AudioWorkletProcessor {
    private readonly orchestra = createOrchestra(
      sampleRate,
      createChance(Math.random() * 2 ** 31),
    )

    constructor() {
      super()
      this.port.onmessage = ({ data }: MessageEvent<Told>) =>
        this.orchestra.tell(data)
    }

    process(_: unknown, sides: readonly (readonly Float32Array[])[]) {
      this.orchestra.play(sides, currentTime)
      return true
    }
  },
)
