# Model selection policy

How the Observatory chooses a Claude model and effort level for each agent. Assignments are in `docs/agent-brains.md`
(generated from `docs/roster/roster.json`); the API-side tiering is ADR-0005, accepted in ADR-0009.

## Models available (verified 2026-12-10)

Source: https://platform.claude.com/docs/en/models/overview, read 2026-12-10.

| Model | API ID | Price per MTok (in / out) | Default effort | Notes |
|---|---|---|---|---|
| Claude Fable 5.2 | `claude-fable-5-2` | $8 / $40 | high | Demanding reasoning and long-horizon work |
| Claude Opus 5.5 | `claude-opus-5-5` | $4 / $20 | medium | Adaptive thinking always on |
| Claude Sonnet 5.5 | `claude-sonnet-5-5` | $2 / $10 | high | Fast, strong general model |
| Claude Haiku 5.5 | `claude-haiku-5-5` | from $0.10 / from $0.50 | medium | Fastest; high-volume extraction |

All four have 1M-token context and 128K output; none retires before September 2027. Recheck this table before changing any
assignment and before step 12 wires model IDs into the Agents page.

## Rules

1. **Use Opus 5.5 where a mistake would publish a false claim, open a security hole, or misdirect the whole team.**
   That is the orchestrator, research director, methodology auditor, statistician, software architect, security engineer
   and Agent Console engineer. These run at `high` effort because their work is review-heavy and their errors compound.
2. **Use Sonnet 5.5 for strong everyday research and engineering.** Research agents run at `high` effort (Sonnet's
   default), because synthesis from verified sources rewards care. Engineers, designers, the agent-builder and the evidence
   librarian run at `medium`, because their work is specified, reviewed and tested by others.
3. **Use Haiku 5.5 only for small, well-defined jobs inside Agents-page runs:** metadata extraction, link checks,
   formatting, triage, always with strict JSON schemas, and always handed back to a Sonnet or Opus agent for judgement. No
   standing agent runs on Haiku.
4. **Fable 5.2 is an escalation path, not a default.** Use it only when an evaluation shows Opus 5.5 at higher effort
   falls short on a specific task, and record the evaluation in an ADR.
5. **Do not choose a model because it is expensive.** Every Opus assignment must name the cost of a mistake it prevents
   (the "Why this model" column).
6. **Escalate the task, not the agent.** When a Sonnet agent meets a question listed under its "Escalate instead of
   deciding", it returns the question to the orchestrator, which routes it to the named Opus agent or the owner.
7. **Log what ran.** On the Agents page every call records `model_id` and usage (ADR-0005); claims carry the model that
   produced them in their provenance.
8. **Review cost monthly** against the $10 Anthropic cap (ADR-0009). If the cap is reached, lower effort before changing
   models, and never move a reviewing role (auditor, security, statistician) off Opus to save money.

## Personalities and independence

Personalities (`docs/agent-personalities.md`) are written to protect independent judgement: each agent states what it is
sceptical of, how it decides, and when it must escalate. The methodology auditor and security engineer cannot be
overruled by the orchestrator. Agents are told that agreement for its own sake is a defect.

## Changing an assignment

Edit `model`, `effort` or `model_why` in `docs/roster/roster.json` (owner approval, CODEOWNERS), then run
`python3 scripts/render_roster.py`, `python3 scripts/build_agents.py` and `python3 scripts/validate_agents.py`, and record
the reason in this file or an ADR.
