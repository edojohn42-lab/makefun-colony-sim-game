# Best Colony Sim Game — IDE-SEED PASS (analysis + anti-mainstream seeds)

- Slug: `best-colony-sim-game-20261203-0200` · written 2026-12-02 (before the opening — research only, no game code; the authorship gate is untouched)
- Directive behind this pass (the user, 2026-12-02 22:11 WIB): we are NOT fighting to make the same game as everyone else with better quality — we make a DIFFERENT idea inside the same brief, never breaking the bounty rules. kiencx is the cited example: a different game inside the same brief, not a shinier copy.
- Inputs: PREP.md (parameters, sealed criteria, build schedule), DIRECTOR-ADDENDUM.md (the 12 staging principles from the DUSKLINE + Seventh Tide teardowns — they are concept-agnostic and carry over unchanged), kit RULES.txt (C1–C5 verbatim, gate limits).
- Fee note: the $1.00 entry fee is UNPAID (wallet empty). That gates submitting only; it does not change which idea is worth building.

## 1. The OBVIOUS entry — the crowd we must not join

Roughly 90% of the field will submit the same game: **a RimWorld-flavoured medieval farming village on a green grass grid, bracing for winter.** Cabins, a barn, wheat/barley plots in brown rectangles, a forest edge to chop, FOOD/WOOD/STONE counters, colonists as small sprites with name tags, a build palette down the left side, a season strip counting down to winter/frost. The stronger half of the crowd will add the winner grammar on top (a ledger screen, telegraphed frost, floaters) — because that grammar is now widely copied — and the strongest house ladder rung is very likely this same village executed well.

What its screenshots look like: a green field, brown cabins, tiny workers, a calm resource bar. At 768×480 the whole crowd is visually interchangeable; duels between competent villages are decided by staging polish and luck, because on C4 (look and originality) they are all tied at "generic".

**SUNHOLLOW FREEHOLD (the current PREP concept) is a polished member of this crowd.** Terraced valley, crop plots, granary, sawpit, First Frost — every system is sound and every winner-grammar item is present, but the *idea* is the obvious one: a farming village vs winter. Under the user's directive that is disqualifying as a foundation, however well it would be built. The seeds below keep SUNHOLLOW's systems discipline (chains, needs, ledger, telegraphs with counters, two-use resources, strained staging) and replace the idea it is wrapped in.

## 2. Anti-mainstream seeds

Every seed is checked against C1's five screenshot items (top-down settlement with rooms/plots · named colonists visibly working · resources with counts · build menu open over the map · day/season readout) and the hard rules (static files, own art/names, ≤163,840 B source, 3–4 real screenshots).

### Seed A — BORROWED SHORE (a tidal colony)
- **Hook:** a colony on a ring of sandbars around a lagoon — the sea lends you the land twice a day and takes it back twice a day.
- **Core loop difference:** the tide is the master clock. At low tide the lagoon floor is walkable workland (tend fish traps, harvest tidal gardens, gather driftwood); at high tide the same ground is water and the colony retreats to stilt huts and walkways. Every plot's value flips twice a day. The "season" is a 29-day moon cycle ending in the **King Tide**, which floods everything below the high line. Fresh water is the scarce need — the only source is rain caught in drums — so hunger vs thirst vs rest genuinely pull apart.
- **C1 in screenshots:** settlement = stilt huts (rooms) + tidal garden beds and fish traps (plots) on the exposed lagoon floor; named colonists wading with traps and loads; resource bar FISH · SHELL · DRIFTWOOD · PLANKS · FRESH WATER · SALT; build menu open with a stilt-hut ghost mid-placement on the cover; readout "DAY 12 · MOON OF NETS — KING TIDE IN 16 DAYS · TIDE: LOW, TURNS IN 3 H".
- **Honest manifest:** 9 colonists · 5 jobs (trap-tender, gardener, hauler, carpenter, rain-keeper) · 12 builds · 6 resources · 3 chains (traps→fish→smokehouse→meals · driftwood→sawpit→planks→stilts · rain drums→fresh water→kitchen/high gardens) · 4 moon-phase weeks · 2 tides/day · 3 needs (hunger, thirst, rest) · 2 two-use resources (DRIFTWOOD build vs burn · FRESH WATER drink vs water the high gardens) · 3 telegraphed events (storm surge, trade canoe, King Tide) · 12 feats · cycle grade S/A/B/C/D.
- **Buildability:** high. Same module skeleton and ~140 KiB plan as SUNHOLLOW; the world is elevation bands + a tide height, the render is three palette plates (low/mid/high water). The tide is a number, not an engine.
- **Foundation value:** the tide engine is a reusable core — v2 adds storm seasons, a second islet, boat trade; the idea has somewhere to go that is not "more crops".

### Seed B — THE HOLLOWING (a carve-don't-build burrow colony)
- **Hook:** the map starts as solid rock; the colony is the part you have dug out of it.
- **Core loop difference:** the build menu does not place buildings — it **excavates** them. Rooms are carved chambers (fungus gardens, cisterns, dormitories, a lantern hall) connected by tunnels; un-dug rock is the default tile. An underground river is both water source and flood threat; the surface season (the Thaw) is read through the river's rise.
- **C1 in screenshots:** top-down warren of carved rooms (rooms literal) + fungus plots; named diggers visibly swinging/carrying rubble; resources ORE · FUNGUS · WATER · TIMBER (props) · LANTERN OIL · STONE; build menu open showing excavation orders with rock hardness priced per tile; readout "DAY 18 · THE THAW — RIVER RISING · FLOOD LINE IN 4 DAYS".
- **Honest manifest:** 9 colonists · 5 jobs · 12 carve/build orders · 6 resources · 3 chains · 4 surface seasons read via the river · 3 needs · 2 two-use resources (TIMBER props vs burn · WATER drink vs fungus) · 3 events (cave-in warning, river flood, deep find) · 12 feats · grade.
- **Buildability:** medium. Digging state is simple; the risk is render legibility — carved vs solid rock must read instantly at 768 px (warm lantern light pools vs cold rock), and a mostly-brown palette fights the "luminous, never black" house rule.
- **Foundation value:** strong (digging depth layers, river dynamics), but the palette risk is structural, not polishable.

### Seed C — THE LONG HALT (a landbarge colony)
- **Hook:** the colony is a great wheeled landship that travels between halts; at each halt it becomes a settlement — then it packs up and moves.
- **Core loop difference:** rooms are wagons; plots are roof gardens plus fields you plant at a halt and must harvest before departure day. The season readout is the route ("HALT 3 OF 7 · DEPARTS IN 2 DAYS"). Scarcity is cargo weight: every building and store competes for axle capacity.
- **C1 in screenshots:** top-down wagon circle with named crew working, roof-garden plots, cargo manifest as resources (FOOD · WATER · FODDER · SPARES · TRADE GOODS · FIREWOOD), build menu open adding a wagon, readout with halt/departure.
- **Honest manifest:** 9 crew · 5 jobs · 11 wagons/builds · 6 resources · 3 chains · 7 halts as the season · 3 needs · 2 two-use resources · 3 events (axle break, river ford, market halt) · 12 feats · grade.
- **Buildability:** medium-low in the window: the travel/halt state machine plus a moving-world presentation is the most sim complexity of any seed, and "is it a settlement?" is a C1 reading risk a tired judge may not grant.
- **Foundation value:** good (new route legs, wagon types), but the C1 risk is real.

### Seed D — LAMPLIGHT (a night colony)
- **Hook:** the colony sleeps at dawn and works the lamplit night; darkness is the terrain and light is the resource.
- **Core loop difference:** work only happens inside lamplight — placing lamps (build menu) literally extends the workable map, and oil is burned by the hour. The season is the moon's phases; the pressure is the Long Night, when the dark lasts longest and the oil arithmetic stops forgiving.
- **C1 in screenshots:** top-down village at luminous indigo dusk, lamp-radius pools of amber light, named colonists working inside the light, resources (FOOD · OIL · TIMBER · WICKS · WAX · HERBS), build menu open with a lamp ghost showing its light radius, readout "NIGHT 14 · WAXING MOON — LONG NIGHT IN 9 NIGHTS".
- **Honest manifest:** 9 colonists · 5 jobs · 12 builds · 6 resources · 3 chains · 4 moon phases · 3 needs · 2 two-use resources (OIL lamps vs cooking · TIMBER build vs burn) · 3 events (moth swarm, oil shortage, Long Night) · 12 feats · grade.
- **Buildability:** high (radial light gradients over the SUNHOLLOW skeleton). Loop difference is real but thinner than A/B — the farming underneath is still the crowd's farming, re-lit.
- **Foundation value:** moderate alone; its light system is a superb graft organ (see §4).

### Seed E — THE THAW LINE (a frozen-lake colony)
- **Hook:** a colony on a frozen lake that must bank a whole year's living before the spring thaw melts the map out from under it.
- **Core loop difference:** plots are fishing holes and sled routes on the ice; the season is a one-way melt — tiles near the shore turn to water week by week, so the settlement physically shrinks toward the stone island at the centre. The deadline is the map itself disappearing.
- **C1 in screenshots:** top-down ice field with named colonists at holes and sleds, resources (FISH · FURS · FIREWOOD · SALT · FODDER · STORES), build menu open, readout "DAY 31 · LATE ICE — SHORE MELT IN 6 DAYS".
- **Honest manifest:** 9 colonists · 5 jobs · 12 builds · 6 resources · 3 chains · 4 melt stages · 3 needs · 2 two-use resources · 3 events (ice crack, blizzard, first melt) · 12 feats · grade.
- **Buildability:** medium-high (melt = elevation bands in reverse). Difference is strong but it is a cousin of Seed A — water re-pricing the map — with a narrower palette (white/blue) that reads colder and less rich at judge size.
- **Foundation value:** moderate; the one-way melt is a single-cycle idea, weaker as a multi-version foundation than A's repeating tide.

## 3. Scoring (1–5; for build risk, 5 = safest)

| Seed | Difference | Legibility @768px | Rule safety | Build safety | Total |
|---|---|---|---|---|---|
| A · BORROWED SHORE (tidal) | 5 | 5 | 5 | 4 | **19** |
| B · THE HOLLOWING (burrow) | 5 | 3 | 4 | 3 | 15 |
| C · THE LONG HALT (landbarge) | 4 | 3 | 3 | 2 | 12 |
| D · LAMPLIGHT (night) | 3 | 4 | 5 | 4 | 16 |
| E · THE THAW LINE (ice) | 4 | 4 | 5 | 3 | 16 |

Notes: A's legibility is the highest because water vs wet sand vs stilt village are three unmistakable colour masses (turquoise / pearl / warm timber) — the cover cannot be mistaken for the green-field crowd at any size. B loses on palette legibility. C loses on C1 reading risk + sim complexity. D is the safest build but the least different underneath. E is A's idea with a weaker palette and a one-cycle foundation.

## 4. Winner — BORROWED SHORE (tidal colony), with one graft

**BORROWED SHORE replaces SUNHOLLOW FREEHOLD as the build concept.** Reason, plainly: SUNHOLLOW is the obvious entry executed well, and the user's directive forbids founding the campaign on the crowd's idea; BORROWED SHORE keeps every proven system (chains, needs that pull, ledger, telegraphed pressure with counters, two-use resources, strained director staging) and changes the one thing the crowd cannot copy by polishing — the core relationship between the colony and its map. The sea re-prices every plot twice a day; no green-field village can say that.

**Graft (from Seed D, LAMPLIGHT):** the dusk light system. At high tide and on the King Tide night, work continues on the walkways under lantern light — amber light pools on wet timber, reflections on the risen water. This gives the crisis frame (screenshot 3) a luminous night register that is still never black, and gives v2 a light-placement system already half-built.

### The buildable concept

- **Name:** BORROWED SHORE — a tidal colony sim. Tagline for the title screen: "The sea lends you this land twice a day. Build like you believe it."
- **Fantasy & map:** one screen, top-down: a ring of sandbars and a shallow lagoon around a high sand knoll. Elevation bands: lagoon floor (workable at low tide), wet sand (mid), dry sand + knoll (always dry). Stilt huts, walkways and the rain hall stand on the knoll and mid band; gardens and traps live on the lagoon floor. Palette plates per tide height — low: pearl sand + turquoise shallows; high: deep lagoon blue-green with foam edges; dusk/night: indigo water, amber lantern graft. Never black.
- **Core loop:** a day has two tides. Low tide = the working window outdoors (plant/harvest tidal gardens, set/check traps, gather driftwood and shell, repair). High tide = the indoor/walkway window (smoke fish, saw planks, cook, build on stilts, mend nets). The player plans around the tide table the way other sims plan around weather — except the tide is certain, printed, and reshapes the map. The 29-day moon cycle is the season: four phase-weeks (Moon of Seeds, Moon of Nets, Moon of Storms, Moon of the King Tide), ending in the King Tide that floods everything below the high line — crops unharvested, traps unset, stores stored low: lost, for reasons the Tide Ledger showed for weeks.
- **Colonists (9, named, visible work):** each with name + job tag while working (TRAP / SOW / HAUL / SAW / COOK / MEND…), load icons, progress arcs, wading animation in the shallows, lantern in hand at dusk. Click a colonist → card (name, job, needs: hunger/thirst/rest). Click a plot/building → orders.
- **Resources (6, counted, floaters on every change):** FISH · SHELL · DRIFTWOOD · PLANKS · FRESH WATER · SALT. Every gain/loss floats off the worker ("+14 FISH · TRAPS", "−4 FRESH WATER · GARDENS").
- **Chains (3):** lagoon traps → fish → smokehouse → meals; shore driftwood → sawpit → planks → stilts/walkways/buildings; rain drums → fresh water → kitchen + high gardens. Builds unlock chain links (smokehouse needs planks; rain hall needs the knoll).
- **Builds (12, menu open over the map on the cover):** stilt hut, walkway, fish trap, tidal garden bed, smokehouse, sawpit, rain drum, rain hall, kitchen, storehouse on stilts, lantern post (the graft), tide bell (warns the turn). Costs printed on every card; one mid-placement ghost on the cover with its cost itemised.
- **Needs that pull (C2):** hunger (meals) vs thirst (fresh water is finite between rains — drink it or water the high gardens) vs rest (a colonist who works both tides collapses). Two-use resources with priced HUD choice slips at scarcity: DRIFTWOOD "T raise the storehouse stilts / B burn it: cookfire tonight"; FRESH WATER "T water the high gardens / B keep it: 9 mouths drink first".
- **Pressure & events (3, telegraphed with counters):** the King Tide (day 29; the forecast card prints stores vs need and what stands below the line), a storm surge (day ~21; wind takes unlashed driftwood and one walkway if un-repaired), the trade canoe (day ~14; arrives only at high tide — sell shell/salt or buy fresh water, priced both ways).
- **Planning screen — the Tide Ledger:** moon calendar with the tide curve drawn across 29 days, threats pinned at their days with counters ANSWERED / UNANSWERED ("HIGH BEDS HARVESTED 6/8 ✔ · DRUMS FULL 3/5 ✖ · STILTS RAISED 7/12 ✖"), arithmetic pre-computed: "9 mouths × 17 days to King Tide = 153 fish needed · smoked stores 88 · SHORT 65". Counted header ("MOON BILL — 1 OF 3 ANSWERED").
- **Failing visibly:** if fresh water empties, colonists slow and a telegraph prints its counter ("THIRST — open the drum reserve or trade at the next high tide"); if the King Tide catches stores low, the water takes them on screen. Every failure was on the Ledger first.
- **Time controls:** pause / ×1 / ×2 / ×4 (C3), plus a "to next tide" skip — waiting is short because the next tide is always the next decision.
- **Structure (C5):** single-job modules under `game/src/` — config, random, world (elevation + tide), colonists, jobs, buildings, tides (cycle + events), render, input, ledger, shots, main. Judge-critical declarations early; boot self-check asserting every counted number the UI promises (9 colonists, 12 builds, 6 resources, 3 chains…). Source target ≤ ~140 KiB of the 163,840 B cap; `vendor/makefun-game.ts` byte-unchanged.

### The 4 screenshot scenes (director `?shot=` over ONE canonical run — DIRECTOR-ADDENDUM principles apply unchanged)

1. **Cover — LOW TIDE, the borrowed land (C1 complete in one frame):** Day 12, Moon of Nets, morning low tide. The lagoon floor is exposed pearl sand; 9 named colonists are out on it visibly working (one hauling a trap with "+14 FISH · TRAPS" frozen mid-flight, one sowing a tidal bed, one raising a stilt at 62%); the stilt village stands on the knoll behind them; **build menu OPEN** over the map edge with a lantern-post ghost placed and its cost itemised; resource bar strained (FRESH WATER 9 for 9 mouths); readout "DAY 12 · MOON OF NETS — KING TIDE IN 16 DAYS · TIDE: LOW, TURNS IN 3 H"; forecast card with live numbers (King Tide day, stores vs need, drums 3/5). Three colour masses — turquoise, pearl, warm timber — nothing like the crowd's green field.
2. **The Tide Ledger (planning bill):** the 29-day moon calendar with tide curve, 3 threats pinned with counters ANSWERED/UNANSWERED, fish/water arithmetic pre-computed, per-colonist needs table. Counted header "MOON BILL — 1 OF 3 ANSWERED".
3. **KING TIDE DUSK (the crisis, staged through the real sim):** Day 29, water up to the stilts, luminous indigo + lantern graft — colonists on walkways hauling the last traps in by lantern light; telegraph with its counter ("KING TIDE — everything below the high line is the sea's tonight · low stores moved up ✔ · 2 garden beds still out ✖"); the driftwood choice slip in the HUD at the moment of scarcity.
4. **Cycle-end dashboard — the Moon Ledger:** population, buildings standing (counted manifest), catch/smoke/rain totals per chain, stores carried into the next moon, feats 9/12, cycle grade panel. Numbers consistent with the cover's run by construction (same canonical save).

## 5. What carries over from SUNHOLLOW (unchanged)

The 12 DIRECTOR-ADDENDUM principles, the build schedule anchored to the 09:00 opening, the packaging chain, the quota discipline, and the no-auto-submit rule are concept-independent and stand exactly as written in PREP.md. Only the concept, the world, and the screenshot scenes change. If the fee stays unpaid, the PREP verdict still flips to NO-GO for the build itself — that decision is the user's, and this pass does not pre-empt it.
