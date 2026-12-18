# Repository cleanup — what was done and why

## Offensive_Security

**Problem:** 13 commercial Packt ebook PDFs (~350 MB) were committed and served
publicly. That is redistribution without a licence, and it made the repository
296 MB to clone. The README also described the repo as "private" when it is
public, listed folders that do not exist, and had a broken markdown link
(`[here] (url)` — the space breaks it).

**Fix:**

```bash
pip install git-filter-repo

git filter-repo --force --invert-paths \
  --path-glob '*.pdf' \
  --path-glob '*.DS_Store' \
  --path 'Cheatsheet/SPOILER_message.txt'

git reflog expire --expire=now --all && git gc --prune=now
```

Then a normal commit: rename `Hacking Books/` → `Book Notes/`, keep the Python
notes markdown, add `.gitignore`, rewrite `README.md`.

**Result:** 296 MB → ~460 KB. All 16 original commits preserved. All 22 markdown
files kept.

> `filter-repo` rewrites every commit hash, so this needs a force-push and any
> existing clone must be re-cloned.

## tool_kit

Replace `README.md` with `setup/toolkit-README.md`. Also worth doing:

- Rename `Requirements&Installation.txt` → `requirements.txt` (the `&` makes it
  awkward to reference and it is not the conventional name)
- Add a `LICENSE` file (MIT is referenced by the README)
- **Move the status comments out of the source files.** `recon.py` opens with
  "Facing some issues with recon.py which are being looked at" and `tenum.py`
  with "NOT FUNCTIONAINIG AS EXPECTED". Anyone opening the repo sees those
  first. The README status table now carries that information, which reads as
  deliberate rather than apologetic.

## Open question: the copied training notes

Several files are close transcriptions of TryHackMe rooms and HTB Academy
modules — the `NMAP/` series (~14,000 words, 51 externally-hosted TryHackMe
images), both `Crypto & Password Cracking/` files, `Cheatsheet/OS COMMAND
INJECTION.md`, and much of `Cheatsheet/XSS Cheatsheet.md`.

The README now attributes them. Attribution does not resolve the underlying
problem: both platforms' terms prohibit republishing course content.

Options, cheapest first:

1. **Make the repo private.** Keeps the notes, removes the exposure. The
   portfolio then links to `tool_kit` only.
2. **Delete the copied files**, keep what is yours — the privesc methodology,
   reverse shells, the SQLi/curl/SQLMap/FFUF cheatsheets, the Python notes.
3. **Rewrite them in your own words** as genuine writeups on the portfolio.
   Most work, most value.

Leaving them public with attribution is the status quo, and it is the option
with real downside if anyone checks.
