---
title: "HTB: <Machine Name>"
date: 2026-12-18
category: Machine walkthrough
platform: Hack The Box
difficulty: Medium
draft: true          # ← set to false (or delete the line) to publish
summary: >-
  One or two sentences: what the chain was, end to end. Readers decide from this
  whether to keep going.
tags: [HTB, Linux, Enumeration, Privilege escalation]
---

<!-- ───────────────────────────────────────────────────────────────
     BEFORE YOU PUBLISH — CHECK THE MACHINE IS RETIRED.
     Hack The Box prohibits writeups for active machines.
     Active = the writeup comes down and the account takes the hit.
     ─────────────────────────────────────────────────────────────── -->

## Overview

What the box was, what the path looked like in three lines. Name the key
vulnerability class so a reader scanning for "SSTI" or "Kerberoasting" finds it.

## Reconnaissance

```bash
nmap -sC -sV -oA scans/<name> <ip>
```

Paste the trimmed output — ports, versions, anything unusual. Cut the noise.

**What stood out:** the one or two things that shaped your next move, and why.

## Enumeration

The services you dug into and what you found. Include the commands.

## Foothold

The vulnerability, why it exists, and how you reached code execution.

```bash
# exploitation steps
```

> **The dead ends.** This is the section that separates a writeup from a command
> dump. What did you try that did not work, and what made you abandon it? Anyone
> can replay a working chain; showing the pruning is what demonstrates judgement.

## Privilege escalation

How you went from the foothold user to root or SYSTEM.

```bash
# privesc steps
```

## Root

Confirm access. **Do not paste flag values** — they are per-user and posting them
helps nobody.

## What I took from it

Two or three sentences. The technique worth remembering, or the misconfiguration
pattern that will show up again. If there is a defensive angle — what detection
would have caught this — say it. Almost nobody does, and it is the thing that
makes a security engineer look like a security engineer rather than a hobbyist.
