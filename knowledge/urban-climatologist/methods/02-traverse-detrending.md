---
title: Traverse detrending (proposed method, statistician to approve)
agent: urban-climatologist
sources:
  - {id: "oke1976-canopy-boundary"}
  - {id: "ziter2019-canopy-impervious"}
  - {id: "shandas2019-ground-satellite"}
summary: Two ways to separate time from space in mobile traverse data - fixed-reference adjustment and loop-closure linear adjustment - with their assumptions; demonstrated on synthetic data in examples/traverse_detrend_synthetic.py.
related: [.claude/skills/in-situ-sensing/SKILL.md, knowledge/urban-climatologist/examples/traverse_detrend_synthetic.output.txt]
---

# Traverse detrending

STATUS: PROPOSED METHOD, STATISTICIAN TO APPROVE. Not used for any result yet.

Traverses confound time and space; detrending is needed [ziter2019-canopy-impervious] and has been part of traverse practice
since [oke1976-canopy-boundary] (car traverses). The literature abstracts read do not specify a standard algorithm, so the two
options below are our proposal.

## Option 1: fixed-reference adjustment

`T_adj(x) = T_obs(x, t) - [T_ref(t) - T_ref(t0)]`, with t0 the common reference time (e.g. traverse start) and T_ref a fixed,
shielded station logging every minute.

- Assumes the background change seen at the reference applies everywhere on the route.
- Fails if a sea-breeze front or storm outflow crosses part of the route during the run.

## Option 2: loop-closure linear adjustment

Route starts and ends at the same point; the difference between the two visits is attributed to background change and removed
linearly in time.

- Needs no fixed station; assumes linear background change.
- Error grows when evening cooling is non-linear.

## Synthetic demonstration (examples/traverse_detrend_synthetic.output.txt)

On one synthetic 60-minute run with non-linear cooling of 1.6 C, RMSE against the true anomaly was 0.47 C raw, 0.13 C with the
fixed reference, 0.18 C with loop closure. These numbers show the mechanics only; they say nothing about real traverses.

## Before approval, the statistician should decide

- Whether to combine options (fixed reference plus loop check as QC).
- How to propagate sensor noise and detrending error into segment means.
- Minimum runs per route and per weather regime.
- Sensor response time versus vehicle speed (lag correction).
