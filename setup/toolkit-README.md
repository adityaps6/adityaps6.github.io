<!-- Replacement README.md for github.com/adityaps6/tool_kit -->

# Recon &amp; Exploitation Toolkit

Python tooling that automates the repetitive half of an engagement —
reconnaissance chaining, CVE-to-PoC discovery, and exploitation triage.
Built for penetration testing, red teaming and CTF work, because the first
twenty minutes of every box look identical and typing them out is not thinking.

> **Authorised testing only.** Everything here is for systems you own or have
> explicit written permission to test. Several modules are loud by design and
> will show up in any competent monitoring.

---

## Tools

| Tool | Purpose | Status |
|---|---|---|
| `recon.py` | Nmap-driven enumeration chaining | ⚠️ Working, known `dirsearch` parsing bug |
| `explr.py` | CVE → proof-of-concept finder | ✅ Stable |
| `pwny.py` | CVE ranking, exploit templates, web probes | ✅ Stable |
| `find_enum.py` | Locate usable wordlists on the system | ✅ Stable |
| `tenum.py` | Subdomain enumeration with async DNS | 🚧 In development, not reliable yet |

---

## `recon.py` — scan into enumeration

Runs `nmap -sC -sV`, parses the services it finds, and dispatches the
enumeration modules that match. Output is organised per target under `results/`.

| Service found | What runs |
|---|---|
| HTTP/HTTPS | `dirsearch`, `ffuf`, `nikto`, `whatweb` |
| SMB | share enumeration, null session checks |
| SNMP | community string checks, walk |
| FTP | anonymous login, directory listing |
| Domain name | subdomain enumeration |

```bash
python3 recon.py 10.10.10.10                          # basic
python3 recon.py 10.10.10.10 -o results/htb_machine   # choose output dir
python3 recon.py 10.10.10.10 -o results/ -T 10        # more threads
```

Modules run in parallel via `ThreadPoolExecutor`. **Keep `-T` conservative.**
Flooding a small target makes results less reliable — timeouts start looking
like closed ports — and it is far noisier than a sequential scan.

**Known issue:** output parsing for `dirsearch` assumes a format that does not
hold across versions. Being worked on.

## `explr.py` — CVE to proof of concept

Searches multiple sources in parallel for PoCs matching a CVE, because they live
in scattered repos with inconsistent naming.

- **GitHub** — repositories and loose PoC files (`.py`, `.sh`, `.rb`, `.pl`, `.txt`)
- **grep.app** — code references across Python, JavaScript, YAML, JSON and
  Markdown, which catches PoCs inside larger projects that repo search misses

```bash
python3 explr.py CVE-2023-12345
python3 explr.py CVE-2023-12345 -o my_results/
```

Writes JSON for further processing, plus a plain-text file of grep.app hits with
snippets and branch info so you can judge relevance before cloning anything.

> Read any PoC before you run it. You are executing attack code written by
> strangers, and "proof of concept" and "payload aimed at you" look identical
> until you open the file.

## `pwny.py` — ranking, not listing

A product-and-version lookup returns dozens of CVEs; a flat list sorted by ID is
close to useless. `pwny.py` ranks by the three things that decide whether a CVE
deserves your next thirty minutes: **severity**, **remote vs local**, and
**whether authentication is required**.

```bash
./pwny.py cve apache 2.4.49
./pwny.py exploit tomcat_rce --target 10.10.10.10 --path testapp --payload "<% out.println('pwned'); %>"
./pwny.py webtest http://10.10.10.10/index.php
```

`webtest` fires quick probes for XSS, SQLi, LFI, RFI and command injection.
**This is a triage signal, not a scanner.** The heuristics are deliberately
shallow — anything it flags needs manual confirmation before it is a finding.

## `find_enum.py` — wordlist discovery

Scans `~/SecLists`, `/usr/share/wordlists` and `/usr/share/seclists` for usable
wordlists, skipping archives and anything over 50 MB.

```bash
python3 find_enum.py <mode>
```

---

## Install

```bash
git clone https://github.com/adityaps6/tool_kit
cd tool_kit
pip3 install -r requirements.txt
```

**Python 3.8+.** External tools are used when present: `nmap`, `dirsearch`,
`ffuf`, `nikto`, `whatweb`, `gobuster`, `amass`, `subfinder`.

## Roadmap

- Fix `dirsearch` output parsing in `recon.py`
- Finish `tenum.py` subdomain enumeration
- Clear error messages when an external tool is missing, instead of a traceback
- Test coverage for the parsers

## Licence

MIT — see [LICENSE](LICENSE).
