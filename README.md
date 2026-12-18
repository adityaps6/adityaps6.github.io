# adityaps6.github.io

Source for [adityaps6.github.io](https://adityaps6.github.io) — my security
portfolio. Jekyll, built natively by GitHub Pages, with a hand-written theme
(no gem theme, no framework, no third-party requests).

## Updating content

Almost everything is data, not markup. Edit a YAML file and push:

| File | Holds |
|---|---|
| `_data/profile.yml` | Name, headline, the three pillars, about text |
| `_data/stats.yml` | The headline numbers strip |
| `_data/experience.yml` | Job history |
| `_data/projects.yml` | Project cards |
| `_data/skills.yml` | Skill groups |
| `_data/credentials.yml` | Education and certifications |
| `_config.yml` | Contact email, social links, site metadata |

## Adding a writeup

Drop a Markdown file in `_writeups/`. The filename becomes the URL.

```markdown
---
title: "HTB: Example"
date: 2026-12-18
category: Machine walkthrough
summary: One or two sentences shown in the index.
tags: [HTB, Linux]
---

Body in Markdown.
```

Add `draft: true` to the front matter to keep it out of the published site.
Two scaffolds are in `_writeups/_TEMPLATE-*.md`.

> **Before publishing a Hack The Box writeup, check the machine is retired.**
> HTB prohibits writeups for active machines.

## Running it locally

```bash
bundle install
bundle exec jekyll serve
```

Then open `http://127.0.0.1:4000`.

## Notes

- `setup/` is excluded from the build — it holds the profile README and
  maintenance scripts.
- The site ships a strict `Content-Security-Policy` and loads no external
  resources. If you add an embed or a font, the CSP in `_includes/head.html`
  needs updating or it will be blocked.
