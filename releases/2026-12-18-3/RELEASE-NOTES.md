# DMA 2026-12-18-3 — tester pack

Improvements since 2026-12-18:

**Faster client**
- With **Skilling** switched on, the game no longer freezes for 15-20 seconds every 5 or 10 minutes. DMA now works out who to skill only when your books or specialists have changed.
- The steady load DMA puts on the client is back to what it was before 2026-12-18. Quests, achievements, help, mail and trade are read and written only when something changed, not on every tick.
- The short hitch every 10 minutes while DMA read the achievements is gone.

**Adventures**
- A stopped adventure stays stopped, also after a restart: DMA no longer sends generals to it, and does not take it up again for a quest.
- While an adventure you stopped is still open, DMA starts no other adventure and no longer keeps asking to start one.
- During an adventure you now choose per manager what keeps running: hold, send off before you leave, or keep going.
- DMA no longer guesses an adventure's template folder from an abbreviation that two adventures share. For example, Storm Recovery and Sleepy Reef both shorten to SR. For those adventures, choose the folder yourself.

**Loot spots**
- Key R no longer stops a run while you type in the game chat.
- A stopped or lost run closes its loot-spot round at once, with a line in guild chat.
- A one-letter typo like "pks" counts as "pls".
- RT requests are answered on your own adventure island during loot spots and after a stop.
- The last call counts only spots not yet taken, and whoever takes a spot gets "ls is yours" right away.

**Chat**
- DMA's own chat messages and whispers now start with [DMA], so the guild can tell them from the player (can be turned off on the CHAT page).

**Event calendar**
- A calendar door that shows a gem price is still opened for free on its own day. The gem price only applies once a door has been missed. DMA never pays gems, and a door where you choose between rewards stays yours to open.

**Achievements**
- DMA can now work toward achievements the same way it does quests. This is off by default: tick **achievements (general)** on the QUEST page to switch it on.
