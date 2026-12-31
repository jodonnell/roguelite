import { tapOn } from "./body"
import {
  createChance,
  createOrchestra,
  GROUP_NAMES,
  type GroupName,
  GROUPS,
  type Told,
} from "./orchestra"
import workletUrl from "./worklet?worker&url"

/** The players, and where each group of them is heard. */
export type Strings = Readonly<{
  tell: (told: Told) => void
  groups: Readonly<Record<GroupName, AudioNode>>
}>

/** So many samples at once are worked out where there is no worklet. */
const LUMP = 4096

type Source = Pick<Strings, "tell"> &
  Readonly<{ connect: (nth: number, to: AudioNode) => void }>

const besideTheGame = async (context: BaseAudioContext): Promise<Source> => {
  await context.audioWorklet.addModule(workletUrl)
  const node = new AudioWorkletNode(context, "strings", {
    numberOfInputs: 0,
    numberOfOutputs: GROUP_NAMES.length,
    outputChannelCount: GROUP_NAMES.map(() => 2),
  })
  return {
    tell: (told) => node.port.postMessage(told),
    connect: (nth, to) => void node.connect(to, nth),
  }
}

/** A page that isn't served over https gets no worklet, as when it is tried in a network. */
const withinTheGame = (context: BaseAudioContext): Source => {
  const orchestra = createOrchestra(
    context.sampleRate,
    createChance(Math.random() * 2 ** 31),
  )
  const count = GROUP_NAMES.length * 2
  const node = context.createScriptProcessor(LUMP, 0, count)
  node.onaudioprocess = ({ outputBuffer, playbackTime }) => {
    const sides = GROUP_NAMES.map((_, nth) =>
      [0, 1].map((side) => outputBuffer.getChannelData(nth * 2 + side)),
    )
    for (const side of sides.flat()) side.fill(0)
    orchestra.play(sides, playbackTime)
  }
  const split = context.createChannelSplitter(count)
  node.connect(split)
  return {
    tell: orchestra.tell,
    connect(nth, to) {
      const both = context.createChannelMerger(2)
      for (const side of [0, 1]) split.connect(both, nth * 2 + side, side)
      both.connect(to)
    },
  }
}

/** The wood of a group: another body on the left than on the right. */
const woodOf = (context: BaseAudioContext, name: GroupName) => {
  const { sampleRate } = context
  const [left, right] = [0, 1].map(() =>
    tapOn(GROUPS[name].body, sampleRate, Math.random),
  )
  const isAlone = GROUPS[name].players === 1
  const buffer = context.createBuffer(2, left.length, sampleRate)
  buffer.copyToChannel(left, 0)
  buffer.copyToChannel(isAlone ? left : right, 1)
  const wood = context.createConvolver()
  wood.normalize = false
  wood.buffer = buffer
  return wood
}

export const createStrings = async (
  context: BaseAudioContext,
): Promise<Strings> => {
  const hasWorklet = "audioWorklet" in context && !!context.audioWorklet
  const source = hasWorklet
    ? await besideTheGame(context)
    : withinTheGame(context)
  const groups = GROUP_NAMES.map((name, nth) => {
    const wood = woodOf(context, name)
    source.connect(nth, wood)
    return [name, wood] as const
  })
  return {
    tell: source.tell,
    groups: Object.fromEntries<AudioNode>(groups) as Strings["groups"],
  }
}
