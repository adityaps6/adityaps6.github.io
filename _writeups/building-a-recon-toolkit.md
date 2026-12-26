---
title: "Automating the boring half of recon"
date: 2026-11-22
category: Tooling
summary: >-
  Every box starts with the same fifteen commands. Here is how I turned that into
  three Python tools, and the design decisions I got wrong the first time.
tags: [Python, Nmap, Recon, Automation, HTB]
---

The first twenty minutes of every engagement look identical. Port scan. Service
versions. If there is a web server, directory brute force and a technology
fingerprint. If there is SMB, enumerate shares and null sessions. If there is
SNMP, walk it. None of it is interesting, all of it is necessary, and doing it by
hand means you are typing instead of thinking.

So I wrote [a toolkit](https://github.com/adityaps6/tool_kit) for it. Three tools,
each solving a different part of the problem.

## recon.py: chaining the scan into the enumeration

The core idea is that an Nmap scan already tells you what to do next. `-sC -sV`
gives you services and versions; those services determine which enumeration
modules are worth running. Rather than reading the output and deciding manually,
`recon.py` parses it and dispatches.

The module map is deliberately small:

| Service seen | What runs |
|---|---|
| HTTP/HTTPS | `dirsearch`, `ffuf`, `nikto`, `whatweb` |
| SMB | share enumeration, null session checks |
| SNMP | community string checks and a walk |
| FTP | anonymous login, directory listing |
| A domain name | subdomain enumeration |

Everything writes into a per-target directory under `results/`, because the thing
that actually wastes time is not running the scan. It is finding the output of a
scan you ran forty minutes ago.

### Parallelism, and the mistake I made

The obvious win is running independent modules concurrently, which I did with
`ThreadPoolExecutor`. The non-obvious part is that this is only safe because
these are I/O-bound subprocess calls. My first version let the pool size default
and cheerfully fired a dozen concurrent scanners at one host.

That is a bad idea for two reasons. The honest one is that you flood a small
target and your results get less reliable, not more. Timeouts start looking like
closed ports. The practical one is that it is loud. A box that would not have
noticed a sequential scan definitely notices twelve.

So thread count became an explicit flag with a conservative default:

```bash
python3 recon.py 10.10.10.10 -o results/htb_machine -T 10
```

If you are tuning this for your own use, the number you want depends far more on
the target than on your own machine.

## explr.py: from CVE to proof of concept

Finding that a target runs a vulnerable version is the easy half. The tedious
half is finding a working proof of concept, because PoCs live in scattered GitHub
repos with inconsistent naming, and a meaningful number of them do not work.

`explr.py` searches multiple sources in parallel for a given CVE:

- **GitHub**, for repositories and loose PoC files, filtered to the extensions that
  usually matter (`.py`, `.sh`, `.rb`, `.pl`, `.txt`)
- **grep.app**, for code references across Python, JavaScript, YAML, JSON and
  Markdown, which catches PoCs living inside larger projects that repo search
  misses entirely

```bash
python3 explr.py CVE-2023-12345 -o my_results/
```

Output lands as JSON for further processing, plus a plain-text file of grep.app
hits with snippets and branch information, so you can eyeball relevance before
cloning anything.

> A word of caution that applies to everyone, not just me: you are downloading
> attack code written by strangers. Read it before you run it. "PoC" and
> "payload aimed at you" look identical until you open the file.

## pwny.py: ranking, not just listing

A product-and-version lookup frequently returns dozens of CVEs, and a flat list
sorted by ID is close to useless. `pwny.py` ranks them by the three things that
actually determine whether a CVE is worth your next thirty minutes:

1. **Severity**, the obvious one, and the least useful on its own
2. **Remote versus local**, since a local privesc CVE is irrelevant if you have no shell yet
3. **Authentication required**, because a pre-auth bug and a post-auth bug are different findings

```bash
./pwny.py cve apache 2.4.49
./pwny.py webtest http://10.10.10.10/index.php
```

The `webtest` module fires quick probes for XSS, SQLi, LFI, RFI and command
injection with simple detection heuristics. I want to be precise about what this
is: it is a triage signal, not a scanner. It tells you where to look by hand. The
heuristics are deliberately shallow, and anything it flags still needs manual
confirmation before it becomes a finding.

## What I would change

Being honest about the current state:

- **`recon.py` has a known bug** in how it invokes `dirsearch`, which I am
  working through. The output parsing assumes a format that does not hold across
  versions.
- **`tenum.py` is unfinished.** It integrates `amass` and `subfinder` with
  optional async DNS resolution, and it is not reliable yet.
- **Error handling is thin.** When an external tool is missing, the failure
  should be a clear message, not a traceback.

The broader lesson is one I keep relearning: automation that you do not fully
understand is worse than no automation, because it produces output you trust
without having earned that trust. Every module here exists because I ran the
commands by hand first, enough times to know what the output should look like
when something is wrong.
