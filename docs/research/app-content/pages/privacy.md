---
title: Privacy - what this app does with your information
route: /about/privacy
page_spec: P09 (docs/product/page-specs.md)
status: draft, not published. Must be reviewed by the security-engineer (Vera) and the netlify-engineer (Nico) before release. A human publishes.
author: research-director (Miriam), 2026-12-11
revision: "4, 2026-12-11. Rev 4 after docs/research/audits/release1-content-recheck-2026-12-11.md ruling Q3 points (a)-(d), with facts verified against the code by the orchestrator: (b) no-JavaScript tract form sends typed text to the host as a page address; (c) append-only audit log (user id, request IP of privileged actions) kept after account deletion; (d) sign-up depends on O1; (a) the 'Before release' note stays until signed. Rev 1 followed docs/research/audits/release1-content-audit-2026-12-11.md C21 (PV1, PV2). Rev 2 corrects the place-search fact (Release 1 has no place search; tract-ID lookup only; Census Bureau geocoder link) per the orchestrator's correction of 2026-12-11, and applies flow review B-04/B-05 (no staff text on the page). Rev 3 replaces 'no accounts or sign-in' with an 'If you create an account' section, from the orchestrator's code facts of 2026-12-11 (flow review B-04, F-16)."
rule: "State only what Release 1 actually does (docs/research/audits/red-team.md, item 10, fix 4). No retention period is stated for host logs. Any change to the build (accounts, address search, analytics) requires this page to be revised and re-reviewed before that release."
open: "Owner decision 13 (whether a future release adds address search through a geocoder) is open; the visible note below stays until it is decided."
before_release_note: "The visible 'Before release' note stays until the security-engineer (Vera) and the netlify-engineer (Nico) sign this page; it is then removed or reworded in the same change that records their sign-off (re-check ruling Q3 (a))."
security_review: "Before release, the security-engineer (Vera) and the netlify-engineer (Nico) review every statement on this page against the build, including the account section (facts supplied by the orchestrator from the code on 2026-12-11; sign-up availability depends on owner decision O1; Google sign-in is not mentioned until it exists)."
census_geocoder_link: "https://geocoding.geo.census.gov/geocoder/geographies/address?form, read 2026-12-11 (docs/research/searches/nws-heat-safety-read-2026-12-11.md). A link target, not a source for any claim."
reviewers: security-engineer (Vera) and netlify-engineer (Nico) check every statement against the build; methodology-auditor (Ingrid)
---

<!-- Staff note (not for display): every statement below is a build fact supplied by the orchestrator on 2026-12-11.
Do not add statements that are not in the build. -->

# Privacy: what this app does with your information

This page describes Release 1 as it is built.

> **Before release:** the project's security engineer and Netlify engineer will review this page against the built app.
> **Open decision:** whether a future release adds address search to this site is still open for the project owner
> (decision 13). Release 1 has no address search. If one is added later, this page will be updated before that release
> to say which service is used and what is sent to it.

## If you create an account

- **What accounts are for.** The site has sign-in, sign-up, password-reset and account pages. Accounts are for using
  the research tools when they open in a later release; you do not need one to read the site. Whether anyone may sign
  up publicly is still an open decision for the project owner, so sign-up may be switched off.
- **How sign-in works.** Sign-in uses Supabase Auth, the project's database and sign-in provider, with an email address
  and password.
- **What is stored.** Supabase stores your email address and your account record. The Observatory keeps an optional
  display name (up to 100 characters) and a role ("user" unless the project owner changes it; only the project owner
  can change it).
- **Audit log.** For signed-in users, an append-only audit log records the user id and the request IP address of
  privileged actions (role changes and submissions). It is kept for accountability and is not removed when an account
  is deleted. Apart from the items in this section, the Observatory keeps no other personal data about account
  holders.
- **In your browser.** While you are signed in, the Supabase sign-in library keeps your session token in your
  browser's local storage so that you stay signed in. Signing out removes it.
- **Not saved offline.** The installed app never saves account pages or anything to do with sign-in.
- **Deleting your account.** You can ask for your account to be deleted through the project's GitHub issues page (see
  Contact below). Deletion is by request. Audit log entries are not removed (see "Audit log" above).

## Finding your area: no address search here

This site has no address or place search; do not type an address here. The Atlas opens a census tract by its
11-digit tract ID.

If JavaScript is turned off or fails in your browser, the tract form sends whatever was typed into it to our host as
part of the page address, so it appears in the host's request logs. With JavaScript on, the form checks that what
was typed is an 11-digit ID before opening the tract page.

Opening a tract requests a public page whose address contains the tract ID (/atlas/tract/ followed by the ID). Like
any other page address, that tract ID appears in the standard request logs of our host, Netlify (see "What the host
records" below).

If you do not know your tract ID, you can find it from an address with the
[U.S. Census Bureau's address lookup](https://geocoding.geo.census.gov/geocoder/geographies/address?form) (opens
another site). You type the address on the Census Bureau's site, not on this one. The Observatory sends nothing to that
site and never sees the address.

## No analytics, advertising or tracking cookies

The app has no analytics, no advertising and no tracking cookies.

## What the host records

The app is a set of static files hosted on Netlify. As the host, Netlify keeps standard server request logs, which
include your IP address, the time and the page requested. For a tract page, the page requested includes the tract ID;
without JavaScript, it includes whatever was typed into the tract form.

## Heat alerts

The heat-alert panel asks the Observatory's own server function for alerts. That function fetches public National
Weather Service (NWS) alerts for fixed South Florida forecast zones. Nothing about you is sent to the NWS.

## Offline copy on your device

When you install the app, it saves only public pages and the public data release on your device, so they work
offline. It never saves account pages or anything to do with sign-in. Clearing this site's data in your browser
removes the saved pages.

## Contact

Questions or problems: [the project's GitHub issues page](https://github.com/powermath801722/climate-resilience-observatory/issues)
(opens another site). Posting there needs a free GitHub account, and issues are public, so please do not include
personal information.
