# More secrets in each castle

![A portrait that hung on its head, and the line of the soup that it gave](../shots/secrets-3/aunt.jpg)
![A lamp throws the shadow of a jar that isn't there](../shots/secrets-3/jar.jpg)
![A postman at a round window, who knocks and waits](../shots/secrets-3/postman.jpg)
![A napkin waves its spoon to the chair that is free](../shots/secrets-3/invite.jpg)
![Supper for two, served by it](../shots/secrets-3/supper.jpg)

A clip of the portrait, the pot, the postman and the owl: [secrets-3.mp4](../shots/secrets-3/secrets-3.mp4).
All of these are staged: the hero was put into the room, and its foes were taken out.

## What there is

**Five to eight secrets in each castle,** where there were three: four that keep a pane of the great window, and three or four new
small ones that pay at once. Two of the four at most are large, such as a room behind a room. The first heir's castle has two of
the easiest small ones.

| Small secret     | Its sign                                                       | Its answer                                            | What it gives                                  |
| ---------------- | -------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------- |
| Shadow of a jar  | A lamp throws the shadow of a jar, and there is no jar         | Strike the empty air between them                     | Gold                                           |
| Full cup         | A cup of tea, full to the brim, and an empty saucer far off    | Carry it there on your head. Rough moves spill it     | Honey for each third that is left: a dare      |
| Dizzy aunt       | A portrait hangs on its head                                   | Two blows, a quarter each, and no third               | A moth that takes a hit                        |
| Snail at the port | Somebody knocks at a round window from outside                | Knock back as often, and wait                         | A spell on a lectern, or else gold and cake    |
| Shy pot          | A pot with feet and a white flag, where there was a fight      | Step back and do nothing. It tiptoes home             | Gold, and one foe less in a room ahead         |
| Marks of height  | A post with the children's heights. One is absurd              | Jump beside it, as high as you can                    | 8 more health for this run                     |
| Hat stand        | A hat has climbed to the top, and looks down                   | Knock it down hook by hook. Who can get up there needn't | Something to wear, or gold. More at the top |
| Table for two    | A table is laid, and a napkin floats over one chair            | Get up on the other chair, and wait politely          | 40% of the health. What is too much is honey   |
| Front row        | An owl sits before the stage, with its back to you             | Show four different tricks, such as a bow or a plunge | Coins for each trick, and more at the end      |
| Clock for guests | A clock with three hours, that goes on when somebody comes in  | Come into the room three times                        | A bundle of finds, or gold                     |

All ten can be done by all nine heroes with plain moves, and a bot does so in the tests, for each kind and hero. They are made of
opal like the old ones, stay dim while there is something to fight, and nothing about them can hurt.

**The great window keeps its 24 panes.** The new ones lead to something of their own: the family's recipe for soup, ten lines, one
for each kind. Once it is whole, each small secret comes with a spoonful that heals 12. Who finds everything has the window after
about 8 castles and the recipe after about 5. Who finds 6 of 10 needs about 13 and 8. What is missing is laid first.

**Laying them** is as quick as before: a whole castle takes 5 to 8 ms on this VM.

## What was weak in the first twelve

1. **One plain sound for all:** `claude/sounds-2` has mended this.
2. **The room behind a room is always the same:** `claude/hidden` has made more of them.
3. **The bell for a foe** is no longer lost when that foe is dead. Three clonks call another one, which carries no gold.
4. **The thin wall** has a wider and brighter crack, and more light and dust come out of it.
5. **The dark panes on strings** are lighter, and have a faint shine.
6. **"Keepsake"** still means two things in the code.

## The ten weakest things, first round

1. The line of the recipe was written on top of the name of a room. Both pages wait now for as long as a name is there.
2. The cup sank into the hood, and one couldn't see how much was left. It rides on top now, with a drop on it for each third.
3. The postman's window was small, and the hero stood before the lamps that count the knocks. They are over it now.
4. The portrait hung a little askew, just like a picture that `claude/hidden` makes. Now it hangs on its head.
5. The shadow of the jar was a dark spot. It has a neck and a lid now, and the rim of a jar glints there now and then.
6. The owl hid the hero's feet, also in a fight. It sits lower, and ducks as long as there is something to fight.
7. The marks of height ended in a post that stuck through the crown.
8. The hero's knocks didn't count if they came fast. Now only two cuts of one swing are one knock.
9. The owl's glasses were drawn before its hat, and hid its face.
10. The bell for a foe, as told above.

## The ten weakest things, second round

This time each was looked at in another room, with another hero, on the whole screen. Six are mended, and four are left.

1. The owl could sit at the very edge of a room. Now there are five open cells to each side of it.
2. The roof of the clock touched the shelf over it. It hangs free now.
3. The empty saucer was too dim to beckon. It shines brighter.
4. The aunt looked sour, which told nothing. Now she is afraid, her hair falls, and she is glad once she hangs right.
5. The jar, the pot and the owl all give gold, which is the dullest gift. Left: the pot also takes a foe away.
6. The marks of height are answered by almost any high jump. Left: it is the one that anybody finds.
7. The clock says nothing of its rule until one comes back. Left: its hand moves as one watches.
8. The napkin has no face, so one didn't know that it waits for somebody. Now and then its spoon waves to the empty chair,
   which shines.
9. All ten were silent but for one plain sound, also the postman, who has to be heard. Each has a voice now.
10. The page of the recipe covers a part of the upper floor for four seconds. Left: it moves down if the hero is up there.

## What a person should judge

- Whether five to eight are too many. The numbers are at the top of `src/sim/secrets/lay.ts`.
- Whether the two in the first castle teach that looking pays, or distract.
- Whether the table for two heals too much, as it costs nothing but a moment.
- Whether anybody finds out about the clock without being told.

## What I changed outside of the job

- `run`, `legacy` and the daily castle hand down the recipe. The game saves when a line is found.
- The hidden room takes the riches of the room that it lies behind.
- The pages of secrets ask `roomName.isShown()` instead of counting steps.
- **Hidden rooms**, which landed in `main` while I worked, begin in rooms without a secret. With five to eight secrets there were
  often none left, and half of the castles had no hidden room. Now one may begin where a small secret is, if no emptier room is
  left. A test holds that the two stand apart.
- The bot that looks ahead took the real hero into a hidden room by only thinking of it. It thinks with a copy of that now.

## What should change in AGENTS.md

Under "Adding to the game", after "A room":

> - **A small secret:** `src/sim/secrets/oddments/`, with its name in `src/sim/secrets/names.ts` and its line in `recipe.ts`.
>   It is a piece of furniture too, so it has a file and a line in `src/sim/furniture/` and `src/draw/furniture/`, and a small
>   picture in `src/draw/secrets/recipePage.ts`. It ends with `answerOddment`. Tell in `answers` of `oddments.test.ts` how it is
>   answered: that is played with every hero.

## How they sound

`claude/sounds-2` was finished before these ten were there, so I gave each a small voice, in `src/sound/furniture/oddments.ts`. All of
them begin as the old secrets do, with the first notes of the same tune. I have measured how loud they are, but a VM has no ears:
somebody should listen to the postman's knocks first (`npm run sounds pages furniture`), as those are to be counted.
