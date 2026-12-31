# Quirks

Sixteen new quirks, on top of six (there were six, not seven). All sixteen are seen on the hero or in the room. An heir of a family
of five or more can have two. Each heir has a line of its own, and the storyteller has about 200 of them.

Pictures are in `docs/shots/quirks/`: `all.jpg` has most of them close up, `stage.jpg` and `flowers.jpg` are rooms, `heirs.jpg` is
the choice of an heir, and `quirks.mp4` shows six pieces of fights, played by a bot.

| Quirk                  | Good                                                   | Bad                                     |
| ---------------------- | ------------------------------------------------------ | --------------------------------------- |
| Takes It for a Play    | an audience claps for fast fights and throws coins     | booed when hit, less health             |
| Well-Mannered          | bows to each foe that falls, safe meanwhile, more gold | can do nothing else while it bows       |
| Followed by a Goose    | it bites ankles                                        | it eats the cake                        |
| Late Shadow            | the shadow strikes 42 steps later, where the hero was  | less health                             |
| Own Weather            | a cloud puts out fires, and strikes back with a bolt   | less health                             |
| Mighty Sneeze          | blows foes away, more gold                             | comes when it likes, after two warnings |
| Gifted Napper          | heals when it stands still, so much per room           | takes a moment to wake up               |
| Magnetic               | coins fly to it, some out of the walls                 | what small foes throw does, too         |
| Green Fingers          | flowers grow where foes fall, and heal                 | hits less hard                          |
| Great-Aunt Comes Along | helps it up once, and comments on everything           | takes a fifth of the gold               |
| Fond of Hats           | a hat of each foe, stacked: the taller, the more gold  | all fall off when hit                   |
| Hears a Waltz          | a blow on three is nearly worth two                    | the others are weaker                   |
| Goes by Clockwork      | faster and stronger while it is wound up               | weaker when it runs down                |
| Always Knocks          | foes in a new room stop and wonder                     | hits a little less hard                 |
| Talks with Jars        | stand by a jar, and it gives twice as much             | takes time                              |
| Exaggerates            | throws foes farther, more gold                         | less health, and the numbers are lies   |

**The family:** about half of the heirs take after somebody before them, by name and by hero or quirk. No first name of the last
twenty comes again. The line about an heir is made from its hero, its quirk and what the last one did. It takes the place of the
hero's description on the card once the family has played that hero.

In rooms of many screens the audience sits at the foot of the room, and the curtain hangs over the picture. On slopes the
goose walks, flowers grow, and the sneeze and the shadow hit along the ground. The great-aunt only helps once no spare egg
is left.

**With champions and locked rooms:**

- No sneeze and no knock breaks off a champion's trick. It is thrown less far than others, also by Exaggerates.
- Its crown is a hat too, larger than the others and worth three. With eight hats on, the crown takes the place of the top one.
- Page One's copies are worth nothing: no hat, bow, flower, applause, gold or health.
- Who bows is safe until a third of a second after it, also from foes that arrive meanwhile.
- The great-aunt and the storyteller call a room won only when `isWon` says so.
- What is said in a room, and the numbers and boasts, keep clear of a champion's name and of the banner of the waves
  (`src/draw/signs.ts`). The picture is `champions.jpg`.

**With found spells:** as a paper dart the hero has no hats and no key to be seen, and no hat can be knocked off. A foe that is
held or sees stars knocks off none either. Which spells go well with which quirks was not measured.

**With the heroes' knacks:** a sneeze is held back until the hero is out of its bell, or done with whatever its knack does. All hats
stay on the bell. Quirks strike as finds do, so no knack hears of it. Balance was measured before the knacks came in.

## What was measured

- **No quirk makes a run impossible.** A bot that can't die and hits five times as hard went from the first room past the boss with
  each quirk and five heroes (110 castles), and with all 231 pairs (one castle each). It won all of them. Eleven pairs, with every
  quirk in one of them, are played in the tests, which takes about 15 seconds.
- **After large rooms, slopes and the easier way came in**, the same bot won 44 more castles the easier way, two with each quirk,
  half of them with a spare egg. The pairs were not all played again there, only the eleven in the tests.
- **Balance:** the bot at "decent" played 416 runs with upgrades for 900 gold, about 19 for each quirk. Most brought 530 to 850
  gold. The great-aunt is the poorest and wins the most (17%), hats are the richest. With so few runs, small differences mean nothing.
  Clockwork and Exaggerates were weak and got a little more after that.
- **Those two again, with champions and locked rooms:** 100 castles each, the same for all three, for the same bot with upgrades
  for 900 gold. In 12 to 15 of each hundred the bot got stuck, also without a quirk.

  | Quirk                | Won | At the boss | Gold      | Minutes |
  | -------------------- | --- | ----------- | --------- | ------- |
  | Storyteller (plain)  | 12  | 84          | 702 ± 29  | 7.9     |
  | Goes by Clockwork    | 12  | 83          | 685 ± 29  | 7.1     |
  | Exaggerates          | 8   | 80          | 964 ± 42  | 7.2     |

  Before the pair of bosses got harder, these were 39, 36 and 33 wins. By chance alone each may be off by 3 to 5. Neither is
  clearly better or worse than plain, and Exaggerates brings a third more gold, so I left both. The other quirks weren't
  measured again with champions, nor with finds and found weapons by themselves.
- **The tester's runs**, which now know what quirks give, find nothing wrong with them, found weapons and finds included.
- **How heroes feel is held fast:** no quirk changes speed, reach or the times of a swing in the stats, and with all but the
  clockwork the first steps, a jump and a blow are the same to the pixel. The numbers of the approved weapons are untouched.

## Chosen

- A bad side is always paid for with gold, health or a trick, and never with a worse jump: jumps decide whether a room can be passed.
- What quirks do to foes (goose, shadow, cloud) is weak, and doesn't break off an attack. The fight stays the hero's.
- The audience sits below the floor, and nobody sits before a way down.
- A magnetic heir pulls only at what small foes throw. A boss leaves a way between its shots, and that stays open.
- The great ball of ink isn't magnetic: where it bounces tells how to dodge it. A sneeze sends it back, as a blow does.
  Gusts are too strong for a sneeze, and neither they nor the ball stop at a hat.
- A hoard can't be talked with. It has to be hit, or the 80 gold would be 160.
- The clockwork does change how fast a hero runs. It is the one exception, and it is only ever faster than plain.

## Weak

- No person has played it. Everything here comes from bots and pictures.
- Always Knocks is the quietest of them: after the first second of a room there is nothing left of it.
- A tuft of grass is hard to see until it flowers.
- Pairs were all played by the bot, but only a few were looked at. Hats and the waltz's bells crowd each other over a tall hero.
- The tales come from parts, so that after some thirty heirs one knows the parts.
- Without a graphics card, the audience costs about 10 ms in each frame. With one it was not measured.
- Long quirk names and three lines of a tale fill the card to the edge.

## For a person to judge

- Is the bow funny the tenth time, or in the way? Its length is one number in `wellMannered.ts`.
- Does the sneeze feel like a joke or like a punishment?
- Does the great-aunt talk too much?
- Is the shadow told apart from a foe at a glance, in a full room?

**For those who make rooms:** the test bot gets stuck in a few castles at any level and also without a quirk: under the upper
door of the porch, which takes the dog, and at a wall of the honey cellar. The hero itself can leave both. So the castle
tests here ask that one castle out of three is won.

## Changed outside of this job

- `run.ts`, `hurt.ts`, `state.ts`, `events.ts`: a place for what quirks remember (`odd`), a second hook after each step
  (`react`), and a factor for blows and for running, which is 1 without a quirk.
- `heirs.ts`, `legacy.ts`: `second` and `tale` of an heir.
- `figure.ts`, `look.ts`, `moves.ts`, `hero.ts`, `view.ts`: the poses of quirks, and where the top of the head and the back are.
- `effects/hits.ts`: words in place of numbers for Exaggerates. `flying.ts`, `sparks.ts`: a type.
- `effects/quirks.ts`: names the events of quirks, as each quirk shows its own. `view.ts`: two layers in the list.
- `run.ts` again: a card can be chosen while the hero is busy bowing. Without that the run stood still for good.
- `pages/`: both quirks and the tale on the cards, the upgrades, the bookmark and the last page.
- `src/sim/quirks/index.ts`: `own.test.ts` draws an heir from a seed, and with it a quirk. Clockwork changes how fast that
  heir hits, so it changed places with the storyteller. Another quirk in the list may do that again: the test should name one.
- For found spells: `isDart` in `spells/paperDart.ts`, which `draw/hero.ts` asks as well.
- For champions: `foes/foe.ts` (`isCopy`), `champions/leaflet.ts`, `stepFoes.ts`, and `rank` in the event of a foe that fell.
  `draw/siege.ts` and `champions/plate.ts` say where their signs are, and `sparks/` heeds it. `sparks/place.ts` takes the
  size of a foe from the foe, as champions are larger.
- `tester/watch.ts`: knows which quirks bring gold and health of their own.
- Huffkin, Dame Treble and the Eiderdowager got hats and lines. A new foe needs both: the types ask for it.

## Sounds to make

All have a plain sound in `src/sound/quirks.ts`.

- **Audience:** small gloved hands in a wooden hall, more of them the better it goes. The boo is low and sorry, not angry.
- **Bow:** cloth, and a polite hum. **Knock:** two knuckles on oak. **Jar talk:** three notes, and the answer from inside the jar.
- **Goose:** one short, offended honk. Eating cake: a gulp, then quiet.
- **Shadow:** the hero's own blow, heard through a wall. **Cloud:** a hiss for fires, a very small thunder.
- **Sneeze:** two breaths in that climb, a pause, then all of it at once, with an echo in the room.
- **Nap:** a purring snore, and a start on waking. **Clockwork:** ticking that slows down, and a last tock.
- **Flowers:** a cork out of a tiny bottle, and two soft notes when picked. **Hats:** a pat, higher for each. All lost: a clatter.
- **Great-aunt:** a glass harmonica when she helps it up. She mutters, and never in words.
- **Waltz:** low, high, HIGH. The third should be a pleasure to hit on.
