# Bubbles: the plan

What this game is trying to be, so nobody has to remember it. It's a living doc: change it when an idea changes, and delete what turns out to be wrong.

- **Decided** means build it this way.
- **Leaning** means it sounds right but nobody has played it yet.
- **Open** means it still needs an answer.

Last updated: December 30, 2026

## The short version

You're a bubble busker. You mix weird bubble juice in your backyard, find out what it does, and get hired by increasingly strange people who want to see it. Meanwhile machines in the yard spam out as many bubbles as they can, and the big number goes up.

The bubbles come first. They're fun to watch and fun to pop: the rainbows, the glassiness, the wobble, the float. If a plain soap bubble isn't satisfying, no recipe will save it.

Touchstones: Universal Paperclips for the story hiding in a simple game, Lemonade Tycoon for fiddling with a recipe until people like it, and Infinite Craft for "what happens if I mix these?"

## How it fits together

```mermaid
flowchart LR
  Yard["Backyard: mix, experiment, run machines"] -->|bubbles blown| Big["Big number"]
  Yard -->|new recipes| Gigs["Gigs"]
  Yard -->|bubbles collide| Shop["Shop"]
  Gigs -->|money| Shop
  Gigs -->|odd ingredients| Shop
  Big -->|unlocks| Shop
  Missions["Missions"] -->|money and ingredients| Shop
  Missions -.->|what to do next| Yard
  Missions -.->|what to do next| Gigs
  Shop -->|supplies, wands, machines| Yard
```

## The first few minutes

**Decided**
- You start with the cheapest thing there is: the little bubble bottle every kid had, with the wand built into the cap. One dip, one blow.
- At this point it's only about how fast you can dip and blow. Size and how long a bubble lasts don't matter yet.
- The first ten bubbles are just for fun. Then your friends notice you really love this and give you a better wand that holds five blows per dip.
- Every early upgrade fixes the thing that's annoying you right now. More blows per dip is the first.
- Juice helps with that too. A thicker mix gets you more blows out of one dip.

**Leaning**
- After that: more bubbles per blow, then holding the button instead of clicking.
- A dish to mix your own juice in is something you unlock.

## Backyard

**Decided**
- This is home. You experiment here with no crowd and no pressure.
- It's also the idle half of the game. Machines sit in the yard blowing an absurd number of bubbles.
- It needs real things with depth behind the bubbles, because a bubble is mostly see-through with reflections on it. Keep the light bending very subtle.

**Leaning**
- Experimenting uses up juice, so there's always a reason to earn more.
- Machines only run recipes you've already blown by hand.

## Gigs and inquiries

**Decided**
- Gigs are about recipes and skill, not machines. A client wants a certain kind of bubble, and the recipe book is how you deliver it.
- Gigs are optional. Someone who only wants the number to go up can skip them.
- Jobs arrive on an inquiries page, which reacts to the work you take. Do a lot of birthdays and the birthdays get more varied and stranger.
- Clients notice what you can do. The military hires you for an event, sees something interesting, and asks if you could make a bomb bubble.
- You can turn an inquiry down. It goes to the trash, where you can still find it.
- Each gig has its own scene, so the bubbles have something new to reflect: a kid's party, a goth wedding, a parking lot.

**Leaning**
- A client you trashed can come back later and push harder.
- The bomb bubble is the first time the game asks whether you should take the money.

## Juice and mixing

**Decided**
- You run out of juice, buy supplies and mix more.
- The mix makes its own thing. Now and then two ingredients just stack, or one ruins the other, and that's fine. Suspend disbelief, it's a stupid fun game.
- Every bubble does one thing while it floats and something different when it pops. Nitro and glycerin make a bomb bubble that pops everything around it. Seeds and dirt leave a flower.
- Some mixes are duds. Chicken noodle soup doesn't make bubbles. It's soup.
- Recipes you've found are saved, and you can pick them again quickly if you have the supplies.
- It starts simple (lasts longer, gets bigger) and gets weird later: radioactive, pizza, zombie, magic.
- Different bubbles react when they touch.
- Too many kinds at once is overwhelming. A mixture needs a purpose, like a gig or a mission.

**Finding new ingredients**
- Two bubbles collide and leave something behind. The shop then stocks it.
- A client gives you something odd, and then the shop stocks that too.
- A mission pays you in it.

## Shapes

**Decided**
- Bubbles shouldn't all be the same circle in another color or size. Some take the shape of the wand: a bone, a dog, a gingerbread man.
- Shapes can put on a little show, like the dog bubble chasing the bone bubble.
- Some are gross. Picture a green one that's way too wobbly around the edges.

**Leaning**
- Shaped wands blow plain round bubbles at first, which is what happens in real life. Getting the shape to hold is a big unlock.

## Shop and gear

**Decided**
- The shop sells supplies, ingredients, wands and machines.
- It starts small. New stock has to be unlocked, and the shop grows as the game grows.
- Gear goes from the bottle's own wand, to a slightly better one, to a crappy bubble gun, to a deluxe one, to a slow bubble machine you upgrade. You can own several machines, and the super extreme deluxe mega ones have to be unlocked.
- A gun lets you hold instead of clicking every time. Machines do it for you.
- There should be dozens of wands: mini, multi-hole, giant hoop, two sticks and a rope, and plenty that shouldn't exist.

**Leaning**
- Each new wand changes how you blow, not only how many come out.

## Numbers

**Decided**
- Big number goes up. How many bubbles you've blown has to mean something.
- Automate everything. Not having to play while still unlocking everything is a big part of the fun.

**Leaning**
- There are two numbers. Money goes up and down because you spend it. Bubbles blown only goes up, and it decides what gets unlocked.
- At a gig, a bubble earns while it floats and pays a small bonus when it pops. Lasting longer and being bigger are then worth real money.

## Missions

**Decided**
- Missions are separate from gigs. They're targets like "blow 10,000 bubbles" or "finish two gigs."
- They pay out in money, a special ingredient or something new unlocked.
- Their real job is to point you at what to do next, so you're never standing in the yard wondering why.

**Leaning**
- Missions carry the storyline, since they're already the thing nudging you along.
- They help, but they aren't a gate. You can ignore one and keep playing.

## Open questions

- **What does the backyard earn?** Gigs are where the money is, but gigs are also optional. Skipping them only works if machines or missions bring in enough to keep buying things.
- What's the bigger story, and does it have an ending?
- What does it cost you when a mixture goes really wrong?
- How many recipes should ship? Fewer good ones probably beats a giant list.

## Parked for later

- The polluted future where bubbles save humanity. The bubbles becoming sentient could still work without it.
- Day and night.
- Charging for anything, until the story and the gameplay are both good.

## Where things stand

- The bubble shader, merging, popping, and the dip-and-blow wand all work.
- The first backyard scene is in, with bubbles that reflect it.
- The bubble bottle, its wand and the five-blow upgrade from your friends work. Nothing is saved between visits yet.
- [Bubble juice lab](https://claude.ai/artifact/MuG4SWbwFLZBVndX8kHNZw) (private link) is a playable first draft with 48 ingredients, 60 wands and about 1,300 mixtures. It was drafted with AI, so treat it as a pile to pick from. The favorites get rewritten and drawn properly.
- Next: the smallest loop worth playing, which is basic juice, a tiny shop, one gig and one machine.
