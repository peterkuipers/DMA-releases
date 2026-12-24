# DMA 2026-12-24 — tester pack

Improvements since 2026-12-20-2:

**Making a Mundane**
- A Mundane that DMA makes now gets a safe order of the camps. After your generals have landed, DMA reads the way each general would walk, puts the camps in the right order with the same armies, and sends nobody past a camp that still stands.
- DMA knows which adventures let no elite units travel (for example Traitors and Island of the Pirates) and leaves those units out.
- The star method you choose while making a Mundane is saved with that version only, no longer for all adventures.

**Playing adventures**
- The ADVS page has three tabs: **Settings**, **Play** and **Make or fix a Mundane**. Play remembers the last version and number of runs per adventure. Start works again after Stop.
- DMA calls a camp "still standing" only when the game really shows it. When the picture on your screen runs behind, DMA waits and looks again; it no longer starts to calculate in the middle of a run.
- If a camp really survives its attack, DMA sends no further attacks. It tells you which camp stands and what is left in it, and the adventure stays open. Press **Finish camp by camp** to let DMA finish it. You choose which ways it may use (ADVS > Settings), such as reloading a general, another general, or troops from home, and it attacks only when it has calculated that the attack wins.
- Loose troops are loaded into your free generals before a won adventure is closed.
- A general who no longer attacks may stay where he landed instead of holding up the run.
- A version you removed from the list stays removed after a restart.

**When you are away**
- If the game is left on another island and no run is going, DMA goes back to your home island after 10 minutes without mouse or keyboard (ADVS > Settings, "When I am away on another island").
- After hours away, geologists, explorers, builds and upgrades no longer stay paused because mines ran empty. The main table now says "needs geo" instead of "search".

**Geologists**
- With "use unskilled" off, deposit cycling no longer sends a geologist who is not fully skilled. It takes the next one of the types you selected. If only such geologists are at home, DMA waits and names the geologist and the setting. Turn "use unskilled" on to let them go.

**Books**
- DMA can produce Manuscripts, Tomes and Codices and use the book buffs from your star, never with gems. It is off by default (console button VALUE, section Books).

**Trades**
- The limit on round trades per player per hour is gone. Your cap and your stock decide.

**Good to know**
- **Stop** does not call back generals who are already marching. Retreat them yourself in the game.
