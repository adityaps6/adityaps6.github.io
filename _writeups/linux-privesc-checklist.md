---
title: "Linux privilege escalation: the order I actually check things"
date: 2026-10-14
category: Methodology
summary: >-
  A privesc checklist is only useful if it is ordered by cost. Here is the
  sequence I run on a fresh shell, and why each check sits where it does.
tags: [Linux, Privilege escalation, Methodology, Enumeration]
---

Most privilege escalation checklists are alphabetical, or grouped by category,
which is the wrong axis entirely. What you want is an ordering by **cost**: the
checks that take two seconds and frequently pay out go first, and the ones that
take twenty minutes of reading go last.

This is the sequence I run when a foothold drops me on a Linux box.

## 1. `sudo -l`, always first

```bash
sudo -l
```

Two seconds, no dependencies, and it either hands you the box or it does not. If
anything is runnable as root without a password, check it against
[GTFOBins](https://gtfobins.github.io/) before you do anything else. A
surprising proportion of boxes end here.

## 2. The identity basics

```bash
id; whoami; groups
cat /etc/passwd | grep -v nologin
```

Group membership matters more than people expect. `docker`, `lxd`, `disk` and
`adm` are all effectively root by a slightly longer path. Membership in any of
them is the finding.

## 3. SUID and capabilities

```bash
find / -perm -4000 2>/dev/null
getcap -r / 2>/dev/null
```

SUID binaries are the classic vector, and the `find` is cheap. What people skip
is `getcap`: capabilities achieve much the same thing with far less visibility,
and `cap_setuid` on a Python or Perl binary is an instant win.

Compare the SUID list against a stock installation of the same distribution.
Standard binaries (`passwd`, `mount`, `su`) are noise. It is the one that does
not belong, such as a custom binary, something in `/opt` or an unusual interpreter, that
is worth your attention.

## 4. Writable things that root touches

This is the highest-yield category, and it is really one question asked three
ways: **is there anything I can write to that root will later execute?**

```bash
# Scheduled jobs
cat /etc/crontab
ls -la /etc/cron.*
crontab -l

# World-writable files and directories
find / -type f -perm -o+w 2>/dev/null
find / -type d -perm -o+w 2>/dev/null
```

A cron job running as root that invokes a world-writable script is a direct path.
So is a cron job calling a command without an absolute path, if you can influence
`PATH`.

## 5. PATH and environment

```bash
echo $PATH
sudo -u root env 2>/dev/null
```

If a root-executed script calls `tar` rather than `/bin/tar`, and you control a
directory earlier in `PATH`, you control what `tar` means. This pairs directly
with the cron findings above. Neither is usually exploitable alone, and together
they often are.

## 6. Credentials lying around

```bash
grep -ri "password" /etc/ 2>/dev/null
grep -i "password\|passwd" ~/.bash_history 2>/dev/null
find / -name "*.conf" -o -name "*.config" 2>/dev/null | xargs grep -li "pass" 2>/dev/null
```

Noisy, and worth running anyway. Configuration files for databases, web
applications and backup scripts are the usual hits. Also worth checking: `.ssh`
directories you can read, and `.bash_history` for a user who typed a password
into the wrong prompt once.

Reused credentials are the real prize here. A database password from a web
application config is frequently also a system account password.

## 7. The slower structural checks

Last, because they take longer to evaluate:

```bash
# NFS exports, where no_root_squash is the one you want
cat /etc/exports

# Kernel and distribution version
uname -a; cat /etc/os-release

# Running processes, especially as root
ps aux | grep root

# Listening services not exposed externally
ss -tulpn
```

`no_root_squash` in `/etc/exports` means a file you create as root on your own
machine stays root-owned on the target. Mount the share, drop a SUID binary,
execute it locally.

Internal-only listening services deserve more attention than they usually get.
A service bound to `127.0.0.1` was not exposed to you during external recon, and
it is often running as root with weaker authentication precisely because somebody
assumed it was unreachable.

**Kernel exploits go last, deliberately.** They are unreliable, they frequently
panic the box, and on a shared or production system they are the option that
causes real damage. Exhaust the misconfigurations first.

## The actual point

Every item above is a misconfiguration rather than a vulnerability. Nothing here
requires an unpatched kernel or a CVE. It requires somebody to have made a
reasonable-looking decision with an unreasonable consequence. A cron job calling
a script in a writable directory is not a bug in cron.

That is why ordering by cost works. The cheap checks find the human mistakes, and
human mistakes are far more common than unpatched kernels.
