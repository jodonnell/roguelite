# Two more weapons that are found

A clip of both: [weapons-3.mp4](../shots/weapons-3/weapons-3.mp4). In the hands of two heroes: [hands.jpg](../shots/weapons-3/hands.jpg).

What was missing: a weapon that does something _to a foe_ which stays there, and one for which being attacked is good.

| weapon            | its rule                                                                                                                                          | its weakness                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Wind-Up Key**   | Hits put a key in a foe's back and wind it, up to five turns. Dash through it: it whirs off that way, bowls over all it meets, and sees stars     | The dash has to be free, and has a direction. A boss doesn't whir: the spring goes off inside it |
| **Offended Gong** | It takes hits from the front while a blow begins and lands. Each makes it angrier, up to three. The next hit gives it all back, as a sound around | Slow to recover, so mashing doesn't guard. Nothing from behind, no spikes                        |

![The key: wound up, let go, and into two others](../shots/weapons-3/windup-key.jpg)
![The gong: asleep, offended, furious, and calm again](../shots/weapons-3/gong.jpg)

**To see them:** start with `/?debug&seed=5`, and in the console:
`{ const { run } = game.screen; run.rooms[run.at].stands.push({ weapon: "gong", x: run.hero.x, y: run.hero.y }) }`
and press up. The other is `"windupKey"`. Or `npm run film gong windup-key`.

## What was weakest, and is mended

1. The key sent foes backwards, if the hero had just been thrown back by its own blow.
2. The foe whirred as fast as the dash, so the hero hid it. Now it shoots ahead, and gets slower like a toy.
3. The bellguard took hits before him with the gong behind his back. Now every hero holds it up in front.
4. The sleeping gong squinted instead of sleeping.
5. The light behind a whirring foe went through it like a spit.

## What is weak still

- I played these by script, and nobody has by hand. Is the time for the gong right? I tried it on 22 kinds of foes: against 17 a blow
  begun within 14 steps of their strike met it at least once. Never against the glimmer, moonbob, omnibus, overdue and fortywink.
- Numbers are a first guess, and no bot knows either trick: they won't wait for a hit, or dash to let go.
- "wound up!" is still partly behind the arc of the swing.
- Some rooms have a gong of their own as furniture. They have nothing to do with each other.

## What should be changed in AGENTS.md

Under **A weapon**: its trick may have `takes`, which takes a harm for the hero as a knack's does, and `guardsAs` in its look
is how it is then held in each hero's own blow.
