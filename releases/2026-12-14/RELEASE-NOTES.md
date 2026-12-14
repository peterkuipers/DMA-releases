# DMA 2026-12-14 — tester pack

Improvements since 2026-12-13:

**A clearer main screen: three bars**
- The top of the console is now three bars, each one line, each opening into a table with ticks:
  - **Governance**: the 15 helpers, one switch each, as equal buttons (green on, grey off, a "!" when it waits on you).
    Open it to see per helper what it is responsible for, what it may do (for example Mines: build, upgrade,
    demolish with its threshold) and a button to its page.
  - **Ontology**: everything on your island by kind (locations, resources, constructions, specialists), each with a
    colour that tells how it stands: green fine, blue working now, amber waits on you, red stopped, grey you do it.
  - **Implementation**: chat, adventures, quests, workflows and the running event, with the same colours. The event's
    parts (Christmas event buffs, Christmas explorers) can be ticked here in one place.
- Each switch turns one helper on or off. Off means DMA leaves that job to you; you can always do it yourself.
- **Mines** replaces Build, Upgrade and Demolish (demolish is off by default). **Quests** and **Collectibles** are now
  two separate switches. **Supply** is now called **Stock**.
- **The Event switch is gone.** Event fills, event buffs and trick answers now run under **Buffs**. If you had Event on
  and Buffs off, switch Buffs on (it also buffs your mines and production). If you had Event off, the event ticks stay off.
- Your old settings are carried over once: what was on stays on, what was off stays off.

**Chat page**
- A new **CHAT** page: tick per part what DMA answers in the guild chat (round trades, help and star trades,
  loot-spot requests, "will do" replies to messages for you) and set your reply word.
- A set of trades is now accepted or declined as a whole.

**Workflows**
- The **WORKFLOWS** page starts from templates: *Christmas explorers* (explorers go on the Event search while
  Christmas runs, on Daily otherwise), *Zombie hunt* (Halloween) and *Deposit Cycling*.
- Before a workflow runs the first time, it shows a dry run: what it would do now, what it would wait for, and what it
  would not do and why. Then switch it on for real.
- Workflows built from your own steps are not carried out yet: use the templates.

**Specialists page**
- An overview of all your specialists: one tile per type, click to see each one with his name and his skills against
  the standard.
- Set the skill standard (online or your own) for all specialists, per kind, per type or per specialist, and edit your
  own standard on the game's own skill tree.
- **Auto skill is not active yet:** DMA does not skill by itself in this release. You can already set everything.

**Fewer inbox openings**
- DMA opens the inbox only when there can be something in it: after an explorer came back, after an adventure ended,
  or while a trade is open, plus one check per hour.

**Troops page**
- The troops overview is one table near the top: one row per unit with its icon, home, in generals, on the way,
  in training (with ready time), total and what is short.

**Test advice:** after the update, open the Governance bar and check that the switches you had on are still on (Mines ticks,
Buffs, Quests, Collectibles). Open the CHAT page and set your reply word. On WORKFLOWS, add *Christmas explorers*, read the dry run
and switch it on: during the Christmas event your explorers should go on the Event search. Open the Specialists page and
click a type tile.
