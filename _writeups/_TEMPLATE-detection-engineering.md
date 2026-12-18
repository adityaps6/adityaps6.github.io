---
title: "Detecting <technique>: from ATT&CK to a tuned Splunk rule"
date: 2026-12-18
category: Detection engineering
draft: true          # ← set to false (or delete the line) to publish
summary: >-
  Walking one attacker technique from MITRE ATT&CK through telemetry selection,
  a working detection, and the tuning that kept it from drowning the queue.
tags: [Detection engineering, Splunk, MITRE ATT&CK, Blue team]
---

<!-- ───────────────────────────────────────────────────────────────
     THIS IS THE HIGHEST-VALUE WRITEUP ON THE SITE.
     Almost nobody writes both offence and defence. You can.

     SCRUB BEFORE PUBLISHING. Nothing from the TCS engagement that
     identifies the client, their infrastructure, or real detection
     logic. Rebuild the technique generically — the methodology is
     yours, the client's environment is not.

     Safe framing: "a technique I have tuned detections for",
     demonstrated on a lab or generic dataset.
     ─────────────────────────────────────────────────────────────── -->

## The technique

What it is, the ATT&CK ID, and why attackers reach for it. One paragraph.

## What it looks like in telemetry

The observable. Which log source, which fields, which event IDs. Be specific —
this is where the credibility lives.

| Source | Field | Signal |
|---|---|---|
| Sysmon Event ID 1 | `ParentImage`, `CommandLine` | … |
| … | … | … |

## A first detection

```spl
index=... sourcetype=...
| search ...
| stats count by host, user
```

Write the naive version first, honestly. It is the one that generates 400 alerts
a day, and saying so sets up the rest of the piece.

## Why it fires on everything

The legitimate behaviour that looks identical. Name the actual business process —
the backup agent, the deployment tool, the admin script — that produces the same
observable.

**This is the section that proves four years in a SOC.** Anyone can copy a
detection from a blog. Knowing what it collides with in a real environment is
earned.

## Tuning

What you excluded, what you kept, and the reasoning. Be explicit about the
trade-off: every exclusion is a blind spot you accepted on purpose.

```spl
# tuned version
```

## Validating it

How you proved it still catches the thing. Atomic Red Team, a manual
reproduction, a purple-team exercise — whatever you actually did.

## What it still misses

The honest limitations. Evasions that would slip past, and what you would need to
close them. Ending on known gaps rather than a victory lap is what a senior
reader looks for.
