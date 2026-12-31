import type { Parcel } from "./packed"

/** Packs what comes unpacked, and the other way round, one after the other. */
let last: Promise<void> = Promise.resolve()

const turn = async ({ bytes, isPacked }: Parcel): Promise<Parcel> => {
  const Stream = isPacked ? DecompressionStream : CompressionStream
  const stream = new Stream("deflate-raw")
  const writer = stream.writable.getWriter()
  void writer.write(bytes)
  void writer.close()
  const turned = await new Response(stream.readable).arrayBuffer()
  return { bytes: new Uint8Array(turned), isPacked: !isPacked }
}

addEventListener("message", ({ data }: MessageEvent<Parcel>) => {
  last = last.then(async () => {
    const parcel = await turn(data)
    postMessage(parcel, { transfer: [parcel.bytes.buffer] })
  })
})
