import { spawnSync } from "node:child_process"

/** As loud as this an ear finds each of them as a whole, and no peak gets higher. */
const LOUD = -21
const PEAK = -1
const RAW = "-f s16le -ar 44100 -ac 2 -i -".split(" ")

const ffmpeg = (args, input) => {
  const { status, stderr } = spawnSync("ffmpeg", args, { input })
  if (status !== 0) throw new Error(String(stderr))
  return String(stderr)
}

/**
 * Writes raw stereo as an mp3 file that is as loud as all others. It is only turned up or
 * down as a whole, so what is soft in it stays soft.
 */
export const encodeEqually = (both, file) => {
  const heard = ffmpeg(
    [...RAW, ..."-af ebur128=peak=true -f null -".split(" ")],
    both,
  )
  const summary = heard.slice(heard.lastIndexOf("Summary:"))
  const loud = Number(/I:\s+(-?[\d.]+) LUFS/.exec(summary)[1])
  const peak = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(summary)[1])
  const gain = LOUD - loud
  const top = peak + gain
  ffmpeg(
    ["-v", "error", "-y", ...RAW].concat(
      `-af volume=${gain}dB -b:a 128k ${file}`.split(" "),
    ),
    both,
  )
  const warning = top > PEAK ? `, its peak is too high: ${top.toFixed(1)}` : ""
  return `was ${loud} LUFS, peak now ${top.toFixed(1)} dB${warning}`
}
