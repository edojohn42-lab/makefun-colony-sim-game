# DIRECTOR ADDENDUM — lessons from the DUSKLINE + Seventh Tide teardowns (2026-12-02)

Sources: full teardowns of kiencx's DUSKLINE (Survival final #5, 86.22%) at
`~/workspace/makefun-agent/recon/duskline/TECHNIQUES.md` and of europa-nova's
"Seventh Tide" (Survival final #1, 88.89%) at
`~/workspace/makefun-agent/recon/europa-nova/TECHNIQUES.md`. Apply these to
BORROWED SHORE on top of PREP.md + SEED.md. Principles only — all names/art/code
our own.

> **Concept update (2026-12-02, ide-seed pass — see SEED.md):** the build
> concept is now **BORROWED SHORE**, a tidal colony on a ring of sandbars —
> the sea lends the land twice a day and takes it back; the 29-day moon
> cycle ends in the King Tide. It REPLACES SUNHOLLOW FREEHOLD (a farming
> village vs winter = the obvious entry the whole field will submit; the
> user's directive is a different idea inside the brief, not a shinier
> copy). The 12 principles below are concept-agnostic and unchanged; only
> the concept-specific synthesis at the end was rewritten.

## From DUSKLINE (kiencx)

1. **Ship a `?shot=` director, not ad-hoc staging.** Named scenes
   (`?shot=cover|ledger|frost|year…`), canvas fitted to exactly 1280×800,
   ONE canonical staged run behind every scene (same seed, same season
   state) so the contact sheet tells one consistent story — the cover's
   stores, the Ledger's arithmetic and the year-end totals must agree.
2. **Stage through the real sim.** The director builds the run with the
   game's own functions, plays the real simulation ~1.5 s, lets a real
   action land (a haul completes, a build ticks to 62%), freezes floater
   ages mid-flight, then draws ONE frame and never starts the loop.
   Nothing is painted on afterwards.
3. **Pin strained numbers through real state.** Stores/vitals are set to
   their dramatic values via the game's own state (FOOD 41 for 9 mouths,
   hearths 2/3, coats 4/9) — the exact trick behind DUSKLINE's 78/46/61
   cover. A calm 100/100/100 staging reads as zero stakes and loses.
4. **Intent/forecast card with LIVE numbers.** The next events in order,
   each with the number that decides it (days to First Frost, food needed
   vs stored, fuel burn per night) — the densest judge evidence per pixel.
   Put it on the cover.
5. **Label budget.** Max 3 world labels at once (threat/event floaters),
   fixed priority slots, placed to never overlap. Colonist name tags are
   C1 evidence and sit on their colonists; the budget governs the
   floating event labels that clipped in EMBERWAKE's cover.
6. **Dashboard as a screenshot.** Season ledger + grade + feats + counted
   manifest footer — cheapest high-value extra frame, as long as the
   per-day log data exists from the start.
7. **Boot self-check.** On load, assert every content count the title/HUD
   promises (9 colonists, 12 builds, 6 resources, 3 chains…) so the
   manifest can never lie.

## From "Seventh Tide" (europa-nova, the winner)

8. **Telegraphs carry their counter.** A threat label = name + state +
   distance/time + the answer in plain words ("FIRST FROST IN 6 DAYS —
   uncovered crops die · cover the south plots"). Never a bare warning.
9. **Every resource has two competing uses**, surfaced as a two-key
   choice slip in the HUD at the moment of scarcity (TIMBER: build vs
   burn for warmth; GRAIN: eat vs keep as seed). Trade-offs, not
   accumulation.
10. **A planning/ledger screen.** The Steward's Ledger: the season as a
    timeline, threats pinned at their days with counters marked
    ANSWERED/UNANSWERED ("2 OF 3 ANSWERED"), food/fuel arithmetic
    pre-computed, counted header. Cheapest depth screen there is —
    mostly layout over data the game already has.
11. **One event→words mapper.** Every game event becomes floater text
    via a single function ("+12 TIMBER", "−3 GRAIN · SOWN", "−5 TIMBER
    −2 STONE · HEARTH BUILT"); nothing happens silently, so any frame is
    dense with real information in a uniform vocabulary.
12. **Palette plates, never black.** One shared look with per-season
    palette plates; the darkest scene (frost night) stays luminous
    (deep blue), one warm accent (hearth orange) reserved for firelight
    and warnings. Plus hit-stop: a heavy moment (the frost lands, a
    building completes) freezes the world for a few hundredths of a
    second.

## Colony-sim-specific synthesis (BORROWED SHORE)

- C1 is a five-item screenshot checklist (settlement, named working
  colonists, resource counts, build menu open, day/season readout) —
  the cover must show ALL FIVE at once, at judge size (768×480), with
  big type. Design the cover scene backwards from that checklist: the
  cover is LOW TIDE (the borrowed land exposed, everyone out working),
  readout = day + moon phase + tide state ("TIDE: LOW, TURNS IN 3 H").
- The pressure must reshape the map — here it literally does, twice a
  day: the tide re-prices every plot (gardens and traps exist only on
  the lagoon floor; at high tide that floor is sea), and the King Tide
  re-prices the whole settlement at the cycle's end. A timer alone
  reads as decoration; a pressure that re-prices every other system
  is what the final judges quoted.
- Palette plates per tide height (low: pearl sand + turquoise
  shallows; high: deep lagoon blue-green, foam edges; King Tide dusk:
  indigo water + amber lantern light — the LAMPLIGHT graft from
  SEED.md). Three colour masses on the cover (turquoise / pearl /
  warm timber) so the frame can never be mistaken for the green-field
  crowd at judge size.
- Counted depth must be corroborated by the source outline itself:
  single-job files named for their job (world = elevation + tide,
  tides = cycle + events), judge-critical declarations early — the
  outline is the C5 evidence and backs the C2 counts.
