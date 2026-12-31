# A quiet screen

One always sees oneself, the foe, and why one was hit. No rule, time or damage of a fight has changed. All pictures have before
on the left and now on the right, at the same step of the same fight.

![The fullest fight that I could make: eight foes, six finds, a spell and a storyteller](../shots/calm/fight.jpg)

[fight.mp4](../shots/calm/fight.mp4) is that fight as it is now, in 5 seconds.

## What changed, by the numbers of the critic

- **6, the hero is hidden.** The hero, and each foe that winds up or strikes, is drawn over all sparks and stars. Each foe has one
  number, and quick hits add up in it. Of rings, stars and words there are two at a time, and the newest wins.
- **7, too many texts.** Whoever has something to say asks for the turn: danger first, then what can be picked up, then hints, names
  of rooms and jokes. In a fight there is only danger, and one key to press. The storyteller speaks as the run begins, once on the
  way, and at the end. A word like "clang!" isn't said twice in a minute, and a known card only comes back to whoever stops at it.
- **15, scenery with eyes.** It is darker than the foes in a fight, and glows once the room is won: the moth, the toad, the dog at
  the porch, the aunt, the sisters in their beds, the doorman, the two bells, the weather pair, the visor, the sheets, the cork,
  the urns, the drum, the knight and the shutters. The gong and the toy ram are darker too, but light up as they start to work,
  since the ram hurts. Faces on the walls were dark in a fight already.
- **16, hints.** One at a time, while it is of use, for 6 seconds, once in a castle and in three castles at most. All keys are on
  the page of the pause.
- **19, deeds.** Told once the room is won, after its name. 27 are left of 51.
- **20, what is on the screen.** In a fight: health, the knack, the spell and the map. Gold shows for a moment when some is picked
  up. The rest comes back when the room is won.
- **Why one was hit.** Not one of the findings, but in the words of the task: whoever did it is lit red and stays in front.

![Who has just hurt her](../shots/calm/hurt.jpg)
![The moth: before, now, and when the room is won](../shots/calm/moth.jpg)

## Words in a minute

A bot played the same four castles before and after, with the same outcome. The last column is with the `main` of the end, whose castles have changed a little. Each text counts once each time it appears; pages don't.

| Castle                                | Before | Now |
| ------------------------------------- | ------ | --- |
| Seed 5, bellguard with a storyteller  | 173    | 34  |
| Seed 21, miller with a great-aunt     | 160    | 33  |
| Seed 33, foxglove                     | 87     | 34  |
| Seed 44, magpie, storyteller and jars | 222    | 26  |

The bot runs through a castle in 3 to 5 minutes. Somebody who takes longer reads fewer words in a minute.

## The deeds that went

![The chronicle](../shots/calm/chronicle.jpg)

- **They happen by themselves:** Hats Off, Just a Nibble, Heavy Pockets, Odds and Ends, In and Out, A Short Audience, Spring
  Cleaning, Knock Knock, Long Overdue, Fast Food, The Air Had It Coming, You Can't Take It with You, A Twice-Told Tale.
- **They are chores:** A Full Table, One Whole Feather, A Week Away, Just Looking, Family Matters.
- **Another one says it already:** Out of Its Shell, Rude Awakening, The Final Chord, and the new A Weight Off (each win beats a lord), Half a Chandelier.
- **It is only luck:** Pardon Me.

What stayed is a win with each hero, what takes skill or courage, and six jokes, A Light Lunch of the weighhouse among them. The names and small boons of those that went are
gone with them, so a family that has done all is a little weaker than before. A joke that was just done is now told at once on
"New in the chronicle", and not with a "?".

## The ten weakest things, twice

First: sparks over the hero, the storyteller in a fight, the row of finds, two hints at once, the card of a deed in a fight, two
numbers on one foe, "clang!" seven times in a row, the same card three times, the moth as a boss, deeds that nobody noticed doing.
All are mended.

Then:

1. One couldn't tell who had hit one. Mended.
2. The red light on it stayed behind when it moved on. Mended, it is shorter.
3. A deed took the place of the room's name. Mended.
4. A card and a name flashed up at the same moment. Mended, names wait a little.
5. The gong and the ram were still as bright as foes. Mended.
6. The moth glowed too loudly. Mended.
7. "The second wave" and "The hoard is yours!" told what the gates show. They are gone.
8. Five foes hit at once still have five numbers. Left, as the numbers were asked for.
9. "... is no more" and the bar of a champion say the same. Left to `claude/moments`.
   Its own new texts (the name of a boss, the most gold ever, what was just taken) ask for the turn now as well.
10. The standing books of the book stairs are the brightest thing in their room. Left: they fall on whoever is there.

## For AGENTS.md

- Whoever shows text in a run asks `turns` in `src/draw/turns.ts` in every step, with a rank, and shows it only while it has the
  turn. A word that bursts out of a blow goes through `turns.shout`.
- A new ring, star or word goes through `amongFew` in `src/draw/sparks/few.ts`.
- Furniture with eyes is wrapped in `withEyes`, and what is at work or hurts in `dimmed` (`src/draw/furniture/dimmed.ts`).
- What is new on the screen says in `src/draw/hud.ts` whether it is there in a fight. The answer is mostly no.

## Not done

- The browser tests can't start on this VM as they are: Playwright wants a newer browser than there is. With the one that is there,
  all 16 pass.
- Nobody but a bot and I have played it. Whether 40 words are few enough is for a person to say.
