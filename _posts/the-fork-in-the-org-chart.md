---
title: "The Fork in the Org Chart"
excerpt: "The engineering manager role is splitting into two distinct jobs. Companies are making opposite bets on which one survives, and the data says neither side has it figured out."
searchTitle: "The Engineering Manager Role Is Splitting in Two"
searchDescription: "The engineering manager role is splitting into two jobs, and companies are making opposite bets. What the data shows, and what works so far."
inBrief: "The engineering manager role is splitting into two jobs: a tech lead manager who stays hands-on with three or four people, and a multi-team manager who looks after people across many teams. Companies are making opposite bets on which they need, and the data shows no consensus. What works so far is choosing deliberately, and not asking one person to do both."
topic: "manage"
related:
  - the-apprenticeship-gap
  - smaller-flatter-hollower
  - leadership-and-management
date: "2026-11-30"
author:
  name: SVO
  picture: "/assets/blog/authors/svo.png"
---

You have probably had this conversation in the last six months. Someone on your leadership team floats the idea of "running flatter," maybe citing Meta's 50-to-1 ratio or Coinbase's five-layer cap. The engineering managers in the room go quiet. The staff engineers look interested. And nobody quite says what everyone is thinking: we don't actually know what we want the EM role to be anymore.

This isn't new anxiety. The engineering manager role has always carried a certain structural ambiguity, sitting between the code and the people, between delivery and development. But in 2026, that ambiguity is resolving into something more specific. The role isn't disappearing. It's forking.

Last week, in [Smaller, Flatter, Hollower](/posts/smaller-flatter-hollower), I argued that three reasonable cuts are adding up to a problem most engineering leaders aren't connecting. This post follows the middle one, flatter, into the manager's job itself.

## Two Jobs Wearing One Title

In June, Stephane Moreau at Zopa Bank [wrote for LeadDev](https://leaddev.com/career-development/the-engineering-manager-role-is-splitting-in-two) that the engineering manager job is splitting along a clean line. On one side: the tech lead manager, a senior engineer who sets technical direction, still writes code, and handles coordination for a team of three or four. On the other: the multi-team manager, who runs one-on-ones for people working on unrelated problems, handles performance cycles, and reports upward. Same title on the offer letter. Entirely different jobs.

Moreau's argument is that AI-augmented teams are shrinking. When a product manager can prototype with AI tools and two engineers build the guardrails, the old eight-person squad doesn't make sense anymore. [GitLab's 2026 DevSecOps survey](https://about.gitlab.com/developer-survey/) found average team sizes dropped from 7.2 to 5.4 engineers for equivalent scope. Senior-to-junior ratios shifted from 1:3 to 1:1.5 as junior-level tasks became automatable. The team got smaller and more senior, and the question became: what is the manager of that team actually for?

If you stay near the code, you become the tech lead manager. You're setting architectural direction, reviewing AI-generated output, and handling people stuff for a handful of reports. Will Larson has [argued](https://lethain.com/tech-lead-managers/) that this combination is "a considerably harder first management role than pure team management" and "usually a trap for first-time managers." Moreau's counter is that the trap was designed for full-size teams, and a team of three changes the math. Maybe. The harder problem is the career ceiling: the route from tech lead manager to director or VP of engineering isn't standardized anywhere, because the role assumes you stay close to the work, and director-level jobs assume you don't.

If you span many teams, you become the multi-team manager. You're running one-on-ones with people whose technical work you don't deeply understand, managing performance across different problem domains, and acting as a conduit between the teams and the organization. Moreau expects these roles to be filled partly by professional managers from product, program management, or operations backgrounds. He envisions new levels keyed to team count: an associate manager for one or two teams, a manager for three to five, a senior manager above that.

Both versions are real jobs. They are specializations of a role that used to average two different skill sets together, and averaging is exactly what stops making sense once half the work gets automated away. The problem is that most companies haven't chosen, because the fork is arriving through layoffs and reorganizations rather than deliberate design.

In 2025, I argued in [Leadership and Management](/posts/leadership-and-management) that an engineering manager doesn't need to be the most technical person on the team, and that a manager who is can fall into a trap of authority: engineers defer to them by default, and decisions bottleneck. Reading Moreau, I think I was describing the multi-team manager. The tech lead manager is a different job. With three or four reports, staying close to the code is the point, and the trap is something to manage by handing decisions to the people closest to the problem. What doesn't work is asking one person to do both jobs at once, with a tech lead manager's hands-on load and a multi-team manager's span. That is what Coinbase is now asking for.

## The Companies Are Already Choosing (and Un-choosing)

The flattening moves of the past two years tell a story of confident action followed by quiet reversal.

Amazon went first. Andy Jassy told staff in [September 2024](https://www.aboutamazon.com/news/company-news/ceo-andy-jassy-latest-update-on-amazon-return-to-office-manager-team-ratio) that the company had added too many layers and set a target of 15% more individual contributors per manager. Google followed, [cutting 35% of managers](https://www.techinasia.com/news/google-cuts-35-of-managers-overseeing-small-teams-in-past-year) overseeing small teams by August 2025. In March 2026, Meta's new Applied AI unit launched at [50 employees per manager](https://fortune.com/2026/03/14/metas-ai-team-50-flat-management-structure/), double what Fortune described as the usual outer limit.

Then Coinbase's Brian Armstrong published [a memo](https://www.coinbase.com/blog/building-a-leaner-and-faster-coinbase) setting a maximum of five layers below the CEO, ruling out pure managers, and declaring that leaders would carry "as many as 15+ direct reports." Block went further: after cutting 40% of its workforce, some engineering managers were assigned [as many as 175 direct reports](https://www.theguardian.com/technology/2026/may/15/ai-manager-purge-tech), according to internal org charts reported by the Guardian.

And then the reversals started.

By September 2026, Business Insider [reported](https://www.businessinsider.com/meta-asks-some-ai-employees-to-become-managers-again-2026-9) that Meta had begun asking Applied AI engineers whether they'd like to move back into management. The 50-to-1 unit, the one that LeadDev used as the picture of the managerless future, was recruiting managers. Six months. That's how long the experiment lasted before the organization started pulling people back into the role it had just eliminated.

This isn't a 2026 phenomenon. It's a cycle. In 2002, Google had about 300 engineers when Larry Page and Sergey Brin tried to remove all managers entirely. It lasted a couple of months before too many people went directly to Page with questions about expense reports, interpersonal conflicts, and other operational issues. Six years later, with 20,000 employees, Google ran [Project Oxygen](https://hbr.org/2013/12/how-google-sold-its-engineers-on-management), which confirmed that good managers correlated strongly with team performance and engineer satisfaction. And now, twenty years later, Google is flattening again.

The layoffs make headlines. The rebuilding happens in silence. No company announces a plan to hire hundreds of managers. They just quietly post the requisitions six months after the cuts.

## What the Data Actually Shows

If you only read the headlines, you'd think the management layer is in free fall. The data tells a more complicated story.

The [2026 LeadDev Engineering Leadership Report](https://leaddev.com/the-engineering-leadership-report-2026), which surveyed 600 engineering leaders between March and April 2026, found that 22% of respondents reported a decline in managerial roles at their organization. But 19% reported an increase. That's a nearly balanced picture, nothing like the one-directional narrative most people carry around.

Where roles did shrink, the middle absorbed most of it: 65% of cuts hit middle management, 59% hit line management. But the flattening is climbing. Upper management was significantly impacted in 23% of cases, up from 18% in 2025 and 13% in 2024. The report's authors put it plainly: "the flattening is becoming less selective in who it affects."

Meanwhile, restructuring, not contraction, is the dominant change. 67% of respondents reported restructuring teams and divisions as the most common significant change, a figure that has held steady for three years. Reorganization is the constant. Actual headcount reduction is the exception.

What is moving quickly is the content of the job. The share of engineering managers doing [more hands-on technical work than the year before](https://leaddev.com/management/engineering-managers-are-back-in-the-codebase) rose from 20% in 2025 to 35% in 2026, suggesting the tech lead manager path is gaining momentum fast.

The [Larridin AI Impact Report from Q3 2026](https://larridin.com/blog/engineering-org-design-for-ai), based on a poll of approximately 98 engineering leaders at LeadDev New York, found something even more revealing: companies are making opposite bets simultaneously. 23.5% widened manager spans. Exactly 23.5% narrowed them. Some created more tech lead roles. Others added engineering managers. Some removed engineering manager roles entirely. And 29.6% hadn't changed their organization at all.

There is no consensus. There is no playbook. Companies are changing one piece, watching what happens, and adjusting.

## The Coinbase Problem

Coinbase's memo is worth examining closely because it asks for both futures in the same person. Armstrong wants every leader to be "a strong and active individual contributor" while also carrying 15 or more direct reports. That's the tech lead manager's habits combined with the multi-team manager's span.

Gallup's data suggests this is a dangerous combination. Their [survey of US managers](https://www.gallup.com/workplace/700718/span-control-optimal-team-size-managers.aspx) found that 97% of managers already do some individual contributor work, with a median of 40% of their time. Managers above that 40% line report lower engagement, and it gets worse as the number of reports grows. Managers below the line stay more engaged regardless of team size.

There's a nuance in the data: highly talented managers hold up even at 25 or more reports with a heavy individual workload. Managers of medium and low talent don't. Gallup also found that wider teams hurt remote and hybrid managers more than on-site ones.

So Coinbase's structure works, but only if every single one of your managers happens to be exceptional, and only if they're mostly in the office. The memo sets the structure and doesn't say how Coinbase will identify which leaders can sustain it.

This is the trap that organizational consultant Suzan Bond [describes](https://www.constellaryhq.com/articles/five-kinds-of-organizational-debt) as the accumulation of organizational debt. Similar to tech debt, it's the gradual buildup of dysfunction that undermines how good work gets done. Relational debt, the kind that comes from strained, neglected, or transactional relationships, accumulates fastest after a flattening. When you expand an EM's role to be more technical and cover more reports, something has to give. The thing that gives is always the people work, because shipping is visible and mentoring isn't. It is the same blind spot I described in [After the Artifact](/posts/after-the-artifact): the work that prevents problems shows up nowhere in the throughput charts.

Bond raises a question that she hears constantly in workshops: "How do I keep the team together when they prefer to talk to AI rather than talk to each other?" AI isn't just shrinking teams. It's reducing the ambient human contact that makes teams cohere. Remove the manager who maintained those connections and you don't get a flatter organization. You get a lonelier one.

## What Actually Works (So Far)

The companies that seem to be navigating the fork most effectively share a few characteristics.

First, they're choosing deliberately rather than arriving at a structure through layoffs. There's a difference between deciding that your teams are small enough to warrant tech lead managers and discovering you have tech lead managers because you cut half your management layer and the survivors absorbed the work. The first is a design choice. The second is an accident wearing a strategy's clothes.

Second, they're separating the question of team size from the question of manager span. A team of four doesn't necessarily mean each manager should run four teams. The [Faros AI Q2 2026 report](https://www.faros.ai/research/ai-acceleration-whiplash), built on telemetry from 22,000 developers across 4,000 teams, found median code review time up fivefold and incidents per pull request up threefold at organizations with high AI adoption. [The coordination load isn't shrinking](/posts/smaller-flatter-hollower) just because the teams are. If anything, the work per engineer is growing more complex, which means the management work per team may be growing too.

Third, they're treating the transition as a phased experiment rather than a one-time reorganization. The companies getting this right are naming the problem first (is it ownership? review load? uneven adoption?), making a targeted change, measuring whether it worked, and then deciding what comes next.

## Reading Your Own Org Chart

If you're an engineering leader staring at this fork, three diagnostic questions can help clarify which side your organization actually needs.

What did the last person promoted into management look like? If they were a strong technical contributor who took on a small team, your organization is drifting toward the tech lead manager model. If they were a people-oriented leader who coordinates across teams, you're drifting toward the multi-team manager model. If you're not sure, that's the most important signal of all: your organization hasn't decided, and your managers are living in the ambiguity.

How much of the week does the job leave for individual work? Gallup puts the engagement threshold at 40%. If your managers are spending more than that on IC work while also carrying wide teams, you're in the zone where engagement drops and organizational debt compounds.

Has your team-to-manager ratio risen past 10-to-1 in the last year? If yes, was that a decision someone made, or did it happen because positions went unfilled after attrition? The answer tells you whether you're designing your organization or just watching it erode.

The engineering manager role isn't dying. It's diverging into two related but distinct jobs, and the organizations that treat this as a design problem rather than a cost problem will navigate it better. The ones that try to get both jobs from the same person, at the same time, for the same salary, will discover what Google discovered in 2002, what Meta discovered in 2026, and what every company in between has discovered in the intervening decades: people management is work, it compounds when neglected, and its absence shows up everywhere except on a dashboard.
