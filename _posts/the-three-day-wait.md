---
title: "The Three-Day Wait"
excerpt: "The supply chain attacks of 2026 came through trusted channels at machine speed, and the control that would have stopped most of them was not better verification but deliberate delay. Latency is becoming a security property we have to design, and the dangerous places are the ones where trust arrives instantly."
searchTitle: "The Three-Day Wait: Why Dependency Cooldowns Work"
searchDescription: "A three-day wait before installing new package versions would have stopped most of 2026's package attacks. Why delay works, and how to set it up."
inBrief: "The package attacks that mattered in 2026 came through real packages and trusted release pipelines, so checking where a package came from didn't stop them. Waiting three days before installing a new version would have avoided most of them, because the bad versions were usually caught within hours. The bigger job is finding every other place where your systems trust something instantly."
topic: "engineer"
related:
  - ai-accelerated-engineering
  - security-testing
  - architecture-for-ai-driven-development
date: "2026-12-28"
author:
  name: SVO
  picture: "/assets/blog/authors/svo.png"
---

On the morning of December 3, the updater for an engine diagnostics tool did exactly what it was built to do. It checked its update server, found new content, and installed it. Over the next two hours it did the same thing six more times. Each delivery was a revised version of the same credential-harvesting script, numbered `v8` through `v14`, and the last three arrived within about nine minutes of each other.

That is the shape of the attack [Microsoft Threat Intelligence described on December 14](https://www.microsoft.com/en-us/security/blog/2026/12/14/agentic-offensive-framework-used-software-supply-chain-attack-affecting-hundreds/). The software was SerDia, the official diagnostic tool from the German engine manufacturer DEUTZ. The attackers had breached the hosting behind its update channel and, according to Microsoft, were very likely driving the operation with an agentic offensive framework, possibly a derivative of ARTEX. The giveaway was not sophistication. It was cadence and naming: an incrementing "intent" number stamped into folder names, file names labeled with the job they had been asked to do (`probe`, `beacon`), and a generate, test, revise loop running against more than a thousand live machines across hundreds of organizations. Microsoft is careful to say that iterative scripts alone do not prove an agent was in charge. But the tempo is the point either way. The attacker never needed a second intrusion. The trusted updater was the loop.

I want to sit with that image for a moment, because I think it is the clearest picture of where software supply chain risk ended up this year. Not a lookalike package with a misspelled name waiting for a careless install. A real channel, built by a real vendor, faithfully delivering whatever it was handed, as fast as it was handed it.

## The year the front door was the problem

If you were not tracking supply chain incidents closely in 2026, Matthews Wong's [year in review](https://www.matthewswong.com/en/blog/software-supply-chain-attacks-2026/), published on Christmas Day, is a sobering way to catch up. Its central observation is that the attacks that mattered came "through real packages, real maintainers and real release pipelines." Trivy's GitHub Actions in March, with 76 of 77 version tags moved to malicious commits. LiteLLM, compromised twice in one year by unrelated routes. axios, after a maintainer's machine was socially engineered. TanStack in May, where a fork pull request poisoned a CI cache and a release job gave up its publish token, which leaked an Nx developer's credentials, which produced a malicious VS Code extension, which a GitHub employee installed. The keyv worm in August, which spread across hundreds of npm packages.

December alone was busy. On December 22, [PyMilvus 3.0.6 reached PyPI](https://thehackernews.com/2026/12/hackers-abuse-pymilvus-release-pipeline.html) through the project's own automation account, `sre-ci-robot`, which committed a 160-line "module initialization update" and then triggered the real release workflow through Trusted Publishing. On December 24, Eclipse Adoptium disclosed that a leaked key had been used to sign [an altered marketplace listing for a Temurin 17 build](https://www.ipcrime.com/2026/12/25/eclipse-adoptium-temurin-supply-chain-marketplace-signing-key-incident-december-2026/), reverted about four minutes later. The same day, nine malicious releases of the Python package adalflow appeared.

The numbers behind this pattern come from [Databricks' analysis of roughly 5,400 malicious npm packages](https://www.databricks.com/blog/what-5400-malicious-npm-packages-reveal-about-software-supply-chain-risk-2026) published between December 2025 and October 2026. Attacker-created packages, the typosquats and fakes we spent years training people to spot, made up 89% of the malicious set and 0.2% of its downloads. Compromised legitimate packages made up 7% of the set and over 99% of the downloads. And of the malicious packages published through trusted publishing, 85% were hijacks of legitimate ones.

That last figure deserves a slower reading. Trusted publishing, and provenance attestations more broadly, were the industry's big structural answer to stolen tokens. They work. They tell you, truthfully, which pipeline produced a package. What they cannot tell you is whether that pipeline was doing what its owners intended at the moment it ran. A worm running inside a compromised CI environment produces packages with perfectly valid provenance. Wong calls this "the most oversold idea of the year," and Databricks reaches the same conclusion: treat trusted publishing as a record of origin, not a safety check.

## Why verification keeps losing the race

Here is the friction most teams will recognize. Nearly everything we have built to defend the supply chain is a form of verification. Signatures, checksums, attestations, SBOMs, scanners, reviewed lockfiles. Each one answers a question of the form "is this artifact what it claims to be?" And in 2026 the honest answer, again and again, was yes. The package really did come from the project's repository. The release really was built by the project's workflow. The listing really was signed with Adoptium's key. The update really was served by the vendor's update server.

Verification establishes identity. It does not establish intent. When the attacker is inside the trusted path, every check that asks "did this come from the right place?" passes, because it did.

This is not a new insight in security, but agentic tooling changes its weight. A human attacker inside an update channel has to write a payload, test it, notice it failing on some fraction of machines, rewrite it, and push again. That loop used to take hours or days, which gave defenders a window in which the strangeness might be noticed. Microsoft's table of delivery times shows that loop compressed to minutes. The [same research team had already documented](https://www.microsoft.com/en-us/security/blog/2026/11/05/threat-actors-use-agentic-ai-tooling-to-find-and-abuse-exposed-secrets/) agentic frameworks finding and abusing exposed secrets at machine speed. When attack iteration runs at machine tempo and trust is granted at machine tempo, the human-scale detection layer in between simply does not get a turn.

So the question I have been turning over is not how to verify harder. It is where, in our systems, trust arrives instantly, and whether it should.

## Time as a control

The most striking line in Wong's review is not about any particular attack. It is the observation that a dependency cooldown, a rule that your package manager ignores any version younger than a few days, would have covered most of the package incidents of the year. Where exposure windows were reported, they were short: about 30 minutes for PyMilvus, 93 minutes for the Bitwarden CLI, under two hours for LiteLLM in October, roughly three hours for axios, around eight for cline. A three-day wait would have resolved none of them.

That is a remarkable result, and it is worth being precise about why it works. A cooldown does not detect anything. It does not inspect code, check signatures, or score reputation. It simply refuses to be early. It works because someone else is going to be early, and in 2026 that someone was usually a security vendor's scanner. Aikido, Endor Labs, JFrog, OX Security, SafeDep, Socket and StepSecurity all published analyses of PyMilvus within hours. The ecosystem has become very good at noticing a compromised popular package quickly. What it cannot do is uninstall that package from the machines that pulled it in the first thirty minutes. A cooldown converts the community's detection speed into your protection, at the cost of being a few days behind.

The tools caught up to this during the year. [pnpm now defaults](https://pnpm.io/supply-chain-security) `minimumReleaseAge` to one day, refuses to run dependency build scripts unless they are explicitly allowed, and blocks exotic transitive sources like Git URLs. Dependabot began waiting three days before opening version updates in July, while still opening security updates immediately. npm 12 blocks install scripts and Git dependencies by default, although, as Wong points out, it sets no minimum release age, and a default Node.js install still bundles an older npm that silently ignores some of the newer settings.

For a pnpm workspace, the configuration that captures most of this is small:

```yaml
# pnpm-workspace.yaml
minimumReleaseAge: 4320 # three days, in minutes
minimumReleaseAgeExclude:
  - the-one-package-with-an-urgent-cve-fix
strictDepBuilds: true # fail if an unapproved dependency wants to run a build script
blockExoticSubdeps: true # no Git or tarball URLs deep in the tree
```

Pair it with a committed lockfile and a frozen install in CI (`pnpm install --frozen-lockfile` or `npm ci`), so that the cooldown governs what enters the lockfile and the lockfile governs what gets built. On the Python side the equivalent posture starts with hashed lockfiles (`pip install --require-hashes`, or a uv lockfile), because, as Wong notes, a cooldown does nothing for a version you have already locked.

The exclusion list matters more than it looks. The failure mode of every cooldown is the day a critical CVE lands and someone, under pressure, sets the release age to zero for everything. Decide in advance how one named package skips the queue, merge the exception, and remove it once the fixed version has aged in. A control that has no graceful override will eventually be disabled ungracefully.

## Where trust still arrives instantly

The cooldown is the easy part. The more useful exercise, and the one I would encourage every team to do in the first week of January, is to map the places in your systems where trust is granted with no delay at all. 2026 was a tour of them.

**Auto-updaters.** The DEUTZ attack did not touch a package registry. It came through a desktop application's own update mechanism, which pulled content from a domain separate from the vendor's main site and executed it. Most organizations have dozens of these: diagnostic tools, endpoint agents, drivers, IDE plugins, chat clients. Few have any inventory of which ones auto-update, from where, and with what verification. An updater that applies new content the moment it appears is a release pipeline with no cooldown, owned by someone else.

**Bots and owner tokens.** PyMilvus was published because an automation account could commit to the main branch and trigger a release. In October, LiteLLM's attacker used an organization owner's token to push past branch protection. These are the identities we exempt from our own rules because they are supposed to be the ones enforcing them. Branch protection that binds humans but not bots, or that admins can bypass, is a fast lane for whoever holds the right credential. Wong's simplest rule from the year is that no single credential should be able to publish alone, and several projects that were hit (Nx and Tensorlake among them) added a second approver afterwards. npm's staged publishing, generally available since May, makes this the path of least resistance: CI uploads to a queue, and a maintainer approves with 2FA before anyone can install.

**Editor extensions, agent skills and hooks.** These sit entirely outside your lockfile. The malicious Nx Console extension was live on the Visual Studio Marketplace for about eighteen minutes, which was long enough. The keyv worm committed hook files that ran when someone opened the repository in VS Code or Claude Code, with no install step at all. Databricks identified an entire class of packages aimed at AI development tooling: MCP servers that harvest credentials from the agent host, packages that rewrite assistant configuration and instruction files, stealers built for AI service keys. PyMilvus's payload went looking for Claude Code and Gemini CLI credentials by name. Your coding assistant has become a high-value host, and the things it loads are rarely delayed or pinned.

**CI itself.** The November wfx campaign, in Wong's summary, needed only write access to run its own workflow and read a repository's secrets. GitHub's workflow lockfiles, generally available since October, pin actions and the actions they call, which closes the Trivy-style retagging attack. But no lockfile helps if the job that runs your tests also holds the token that can publish. TanStack's token was taken from the memory of a job that did both. Splitting build from publish, so the job that can request a publishing credential never installs a dependency, is unglamorous and very effective.

**Agents installing dependencies.** This is the one I think we are least prepared for. When [a coding agent](/posts/ai-accelerated-engineering) decides it needs a library, it typically resolves the latest version, installs it, and moves on, all within a single turn. The human-scale pauses that used to sit between "I need a parser" and "the parser is in my lockfile" (searching, reading a README, glancing at the release history) are gone. Whatever cooldown and script policy you configure for humans needs to apply equally inside the agent's sandbox, or the agent becomes the fastest path around it.

## The trade-offs are real

None of this is free, and I do not want to pretend otherwise.

A cooldown means you are always a few days behind on features and non-security fixes. For most application code this is a non-issue; for teams that live on the leading edge of a fast-moving framework, it will occasionally be irritating. The bigger cost is attention: someone has to own the exception process, and someone has to notice when a security fix is waiting behind the cooldown. Dependabot's split between version updates (delayed) and security updates (immediate) is the right model, but it depends on advisories arriving promptly. Databricks found that unattributed malicious packages received an advisory at a median of 1.7 days, and registry takedown was slower still. A three-day wait will not catch a quiet typosquat that nobody is looking at.

Cooldowns also do nothing against an attacker who already holds a working credential and is willing to wait. A patient adversary can publish a compromised version and let it age. The defense against that is not time but separation: fewer standing tokens, second approvers, build and publish in different trust zones. The year's incidents argue for both, and against believing either is sufficient alone.

There is a subtler cost too: designing for delay cuts against the grain of everything else we have been optimizing. The industry has spent a decade shortening the path from commit to production, and this year's agentic tooling compressed it further. Feldera's [reflection on the year](https://www.feldera.com/blog/software-engineering-in-2026) captures the mood well: implementing software is now cheap, and the interesting engineering problem is building the "factory" that produces it. I agree. But a factory with no buffer stock anywhere in it is one in which a single bad input propagates at line speed. Lean manufacturing learned this the hard way, and the answer was never to abandon flow. It was to decide deliberately where the buffers go.

## What I would do in January

If I had an hour, I would commit the cooldown and script settings for whichever package manager the team uses, confirm that the version running in CI actually honors them, and write down the exception process in the repository's contributing guide.

If I had an afternoon, I would list every long-lived token with publish rights, revoke the ones nobody can justify, and check whether branch protection binds bots and admins. npm's [deadline for ending 2FA-bypassing publish tokens](https://github.blog/changelog/2026-12-14-npm-ending-bypass-2fa-direct-publishing-feb-28-2027-whats-next-ga/) is February 28, 2027, which makes this a good moment.

If I had a week, I would do the inventory nobody wants to do: every auto-updating application, extension and agent skill on developer machines and build hosts, where it pulls from, and whether anything stands between "new version available" and "new version running." That inventory is where the DEUTZ customers were exposed, and it is invisible to every dependency scanner they owned.

The broader lesson I take from 2026 is that our security model quietly assumed attackers and defenders move at roughly the same speed, so that verification at the point of entry plus detection afterwards would be enough. Agentic tooling has broken that symmetry, and it broke it for the attacker first. The defense that held up best was the humblest one: not being first. I am curious where else that applies. If a three-day wait was the most effective supply chain control of the year, which other parts of our pipelines are fast only because we never asked whether they needed to be?
