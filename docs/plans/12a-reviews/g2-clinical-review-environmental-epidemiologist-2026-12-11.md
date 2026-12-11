# G2 clinical review (audit item L2): environmental-epidemiologist (Ruth)

Date: 2026-12-11. Reviewer: Ruth. Subject: block G2 (heat-stroke emergency sentence) in `docs/research/heat-stress-step10-answers.md` section 1.2. Audit item: L2 in `docs/research/audits/release1-content-audit-2026-12-11.md`, section C10. No files were edited by the review.

## Verdict

G2 is faithful to the NWS page and clinically acceptable for a public heat-alert strip. Two recommendations: keep "Do not give fluids to someone with heat stroke", and add one short cooling sentence. The auditor's later ruling (delete "While you wait"; headings read "(shortened; some words simplified)") does not change this verdict. See the last section.

This supersedes my first report of the same day, which recommended dropping the 911 clause because no official page had been read.

## Source text compared against

- Page: "Heat Cramps, Exhaustion, Stroke", NWS, https://www.weather.gov/safety/heat-illness (bibliography id `nws-heat-illness`). Page metadata DC.date.created "February 25th 2025 4:58 PM".
- Read by the orchestrator (Firecrawl scrape, HTTP 200, live fetch) on 2026-12-11. Recorded verbatim as "Page 3" in `docs/research/searches/nws-heat-safety-read-2026-12-11.md`. I did not read the page myself: my session cannot resolve weather.gov or cdc.gov. I relied on that record.
- Heat Stroke section, verbatim from the record:
  - "Symptoms: Throbbing headache; confusion; slurred speech; nausea; dizziness; body temperature above 103°F; hot, red, dry or damp skin; rapid and strong pulse; fainting; loss of consciousness."
  - "First Aid: Call 911 or get the victim to a hospital immediately. Heat stroke is a severe medical emergency. Delay can be fatal. Move the victim to a cooler, preferably air-conditioned, environment. Reduce body temperature with cool cloths or bath. Use fan if heat index temperatures are below the high 90s. A fan can make you hotter at higher temperatures. Do NOT give fluids."
- Heat Exhaustion section (relevant to the fluids ruling): "Offer sips of water." Heat Cramps: "Give sips of water unless the person complains of nausea, then stop giving water."
- The page says it lists some of the CDC's warning signs and first-aid steps and links https://www.cdc.gov/niosh/heat-stress/about/illnesses.html. That linked page has not been read.

## Faithfulness check

- "Heat stroke is a severe medical emergency" and "Call 911 or get the person to a hospital immediately": page wording; "victim" became "person" (same meaning).
- Signs: confusion, slurred speech, fainting or loss of consciousness, and "hot, red, dry or damp skin" are all in the page's heat-stroke symptom list. "Signs include" correctly marks the list as partial. Nothing was added that the page does not list. The page also lists throbbing headache, nausea, dizziness, rapid and strong pulse, and body temperature above 103°F; these are omitted, which is acceptable for a strip.
- Fainting and dizziness also appear under heat exhaustion on the page, so some readers may call 911 for heat exhaustion. That is over-calling, the safer error, and I accept it.
- The sentence makes no individual-risk claim and does not ask readers to diagnose.

## Ruling: "Do not give fluids to someone with heat stroke": keep

- Source basis: the page says "Do NOT give fluids" in the same heat-stroke first-aid step. G1 tells everyone to "drink plenty", so without this line the two blocks would contradict each other in the one situation where the NWS says not to give fluids.
- Scope: keep the line tied to heat stroke. Do not widen it to "anything to drink" or to heat illness generally. The same page tells people to offer sips of water for cramps and heat exhaustion.
- Pairing rule: never show G1's drinking line without G2. G1 line 2 is advice for a person drinking for themselves; G2's line is about helping someone with heat stroke. Wren may mark the difference visually; this is not a wording problem.

## Recommendation: add a cooling sentence

G2 as drafted gives one prohibition and no first aid beyond calling for help. The page's other heat-stroke first-aid steps are about cooling. Proposed sentence, placed after the 911 sentence and before the fluids line:

> Move the person to a cooler place, preferably air-conditioned, and cool them with cool cloths.

Source basis: "Move the victim to a cooler, preferably air-conditioned, environment. Reduce body temperature with cool cloths or bath."

- I use "cool cloths" and leave out the page's "or bath". That is a subset of the page text, so it stays faithful. The reason for dropping "bath" is mine (see the next section).
- If Wren needs G2 shorter, the cooling sentence can be cut. "Do not give fluids" must then stay, and the linked page carries the cooling steps.
- The G2 reviewer note that says the cooling steps are "left to the linked page" must be updated if the sentence is added.
- No fan advice. The three official fan thresholds differ (NWS "During a Heat Wave": room temperature hotter than 90°F; NWS heat-stroke first aid: heat index below the high 90s; CDC "About Heat and Your Health": indoor temperatures less than 90°F). They are not merged.

## Uncited clinical reasoning (labelled: mine, not from any source read)

These are my clinical judgements. I have not cited them to a source, and they must not be presented as sourced.

1. Why oral fluids are withheld from someone with heat stroke: a confused or fainting person may choke or aspirate on drinks. I have not read a CDC or NIOSH source for this. The NWS instruction itself is sourced; the rationale is not.
2. Why "bath" is left out of the public strip: a confused or unconscious person in a bath is a drowning risk.
3. Why cooling matters beyond the prohibition: cooling while waiting for help is the central first-aid action for heat stroke, so a strip that only prohibits is lopsided.

I recommend the librarian read the linked CDC/NIOSH page (https://www.cdc.gov/niosh/heat-stress/about/illnesses.html) as corroboration. This is not blocking, because the NWS page states the instruction itself.

## Effect of the auditor's ruling

The auditor ruled that "While you wait" will be deleted from the NWS block and the headings become "(shortened; some words simplified)". The cooling sentence then reads: "Move the person to a cooler place, preferably air-conditioned, and cool them with cool cloths."

My verdict is unchanged, for three reasons.

- "While you wait" was my own addition. It is not on the page, and deleting it makes the block closer to the page. It also removes the only inferred phrase.
- The heading "(shortened; some words simplified)" correctly describes what remains: "victim" became "person", the sign list is shortened, and "Reduce body temperature with cool cloths" is rendered as "cool them with cool cloths".
- Condition: the cooling sentence must stay after the "Call 911 or get the person to a hospital immediately" sentence, never before it. Without "While you wait" the order carries the meaning. Placed second, it reads as first aid after the call, which matches the page's own order. Placed first, it could read as an alternative to calling. With the order kept, the clinical verdict stands.

## Limits

- Relied on the orchestrator's verbatim record; I did not read the page and did not check whether it changed after the read time.
- The linked CDC/NIOSH page is unread.
- Items 1 to 3 under "Uncited clinical reasoning" are my own judgement, not sourced.
- This review is not a methodology audit. The methodology auditor closes L2.

## Needs review by

Leila (heat-stress-scientist, author of G2); Ingrid (methodology-auditor, closes L2).
