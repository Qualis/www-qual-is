---
title: "The Apprenticeship Gap"
excerpt: "The flattening of engineering organizations is sold as efficiency. But the coordination layer was also the apprenticeship layer, and nobody has a plan for what replaces it."
searchTitle: "The Apprenticeship Gap in Flat Engineering Teams"
searchDescription: "Flattening engineering teams also removes the managers who taught junior engineers. What breaks when that layer goes, and how to replace it."
inBrief: "Cutting middle managers removes coordination work that AI can absorb, but it also removes the people who taught early-career engineers judgment. Neither version of the new manager role replaces that teaching. Someone has to own it on purpose: give senior engineers time to mentor, write down why decisions were made, and spend 1:1 time where it is needed most."
topic: "manage"
related:
  - the-fork-in-the-org-chart
  - after-the-artifact
  - 1-on-1-structure
date: "2026-12-07"
author:
  name: SVO
  picture: "/assets/blog/authors/svo.png"
---

[The Fork in the Org Chart](/posts/the-fork-in-the-org-chart) opened in a leadership meeting. Someone floats the idea of "running flatter." The engineering managers go quiet. The staff engineers look interested. The person nobody mentions isn't in the room: an engineer two years into their career, still learning how to scope work, when to push back, and how to say "I don't understand" without losing face. Most of what they know about those things, they learned from one of the managers who just went quiet.

That post was about what the manager's job is turning into. This one is about the part of the job that never made it into the job description.

Most of the conversation about [flattening engineering organizations](/posts/smaller-flatter-hollower) focuses on what gets automated away: status reporting, scheduling, sprint ceremonies, cross-team coordination, the routing of information from one part of the organization to another. A [Harvard Business School study on Copilot adoption](https://leaddev.com/career-development/the-end-of-the-non-technical-engineering-manager) found that coding activity rose 12% while project management activity fell 25%. The coordination overhead that used to justify one manager for every six to eight engineers is thinning because the coordination is migrating into the tools themselves. When engineers can delegate large chunks of execution to coding agents, they can also absorb some of the stakeholder communication and priority-setting that used to require a dedicated human in the middle. As [one engineering leader put it](https://codeaholicguy.substack.com/p/what-changes-for-engineering-managers), engineers who have a few agent sessions running can also talk to the stakeholder, clarify the request, decide on the approach, and keep people updated. The switchboard operator metaphor is apt: once people could dial directly, the need for someone in the middle of every call faded.

This is the efficiency story, and it is largely true. What concerns me is a different story, one that gets much less airtime: the coordination layer was also the apprenticeship layer. And nobody seems to have a plan for what replaces it.

## The Hidden Curriculum

Think about how engineers actually learned to become good at their jobs over the past two decades. Not the technical skills, those were always somewhat self-taught or picked up from documentation and open source. The other skills: how to scope work, how to communicate risk without hedging everything into meaninglessness, how to push back on a product requirement that will create a maintenance burden, how to navigate organizational politics without becoming political, how to read the room in a cross-team meeting, how to make a decision when the data is ambiguous. Aristotle called this kind of knowledge _phronesis_, practical wisdom, and as I argued in [The Knowledge That Disappears](/posts/the-knowledge-that-disappears), it cannot be transferred as information.

These skills were transmitted through proximity to someone who was slightly further along in their career and whose explicit job included developing people. That person was usually a middle manager. Not always a good one. Not always a deliberate one. But the structure created a consistent mechanism: a mid-career engineer moved into management, took on a small team, and spent a meaningful portion of their time coaching, shielding, and modeling judgment for people who were two or three years behind them. The formal job description said "engineering manager." The actual function was closer to "master craftsperson in a guild," someone who had done the work, understood the context, and could narrate the reasoning behind decisions that looked arbitrary from the outside.

This is not an argument that the old model was well-designed. Much of what middle managers did was genuine overhead, the kind of work that should have been automated years ago. The problem is that the apprenticeship function was bundled with the coordination function, and when you automate the coordination away, the apprenticeship goes with it. Not because anyone decided it should, but because nobody factored it into the restructuring math.

I drew this line in [Leadership and Management](/posts/leadership-and-management): tracking progress and managing dependencies is managing; mentoring someone is leading. Flattening automates the first and takes the second with it. And because great leadership is often invisible, nobody sees it go.

Gallup's research on span of control found that [the average number of people reporting to a manager went from 10.9 in 2024 to 12.1 in 2025](https://www.gallup.com/workplace/700718/span-control-optimal-team-size-managers.aspx), nearly 50% higher than when Gallup first measured in 2013. At big tech companies, [engineering managers now supervise roughly 12 engineers on average, a 14% jump since 2019](https://blog.youmake.dev/articles/great-flattening-ai-gutting-middle-management-whats-next). Early-stage startups have flattened even faster, with roughly 15 engineers per manager, up 34% over the same period.

Consider what happens to the apprenticeship function at a 15:1 ratio. If you allocate even 20% of a 40-hour week to people development ([LeadDev's 2026 leadership report](https://leaddev.com/the-engineering-leadership-report-2026) suggests this is generous), each person on a team of fifteen gets about half an hour of your focused attention per week. Some of that goes to administrative 1:1 mechanics. The remainder, the time available for actual coaching, pattern-sharing, and modeling judgment, is measured in minutes. The people most likely to suffer are the ones who need it most: early-career engineers who have not yet developed the instincts that only come from watching someone navigate ambiguity up close.

## What the Fork Doesn't Fix

[The engineering manager role is forking into two paths](/posts/the-fork-in-the-org-chart): a tech lead manager who stays hands-on with a small team of three or four, and a multi-team manager who drops coding almost entirely and takes on a much wider span of control.

Both paths have clear logic. Neither path solves the apprenticeship problem.

The tech lead manager, by definition, oversees a very small team. If the organization has hundreds of engineers, there simply are not enough TLM slots to cover them all with meaningful mentorship. The multi-team manager has the span but not the bandwidth. And neither path recreates the specific thing the old middle management layer provided: a person whose primary job was developing other people, someone who was close enough to the work to understand the context but freed from enough of the execution to actually invest in coaching.

Will Larson made a related argument in his piece ["Middle management roles were also a trap"](https://lethain.com/middle-management-roles-were-also-a-trap/): the old system actively trained middle managers out of the skills that make good executives, selecting against technical depth in favor of budget ownership and headcount growth. He suggested that AI-driven flattening might paradoxically fix this by eliminating the roles that were stalling good future leaders anyway. That is probably true for the individuals who were stuck in those roles. It does not address what happens to the people those roles were meant to develop.

## What Actually Breaks

Three things are at risk when the apprenticeship layer thins, and they compound over time.

The first is judgment transfer. Senior engineers [develop judgment](/posts/after-the-artifact) through years of making decisions and observing their consequences. Middle managers were the primary mechanism for compressing that timeline. They could explain why a shortcut that saves a week now will cost a month in six months, not because they read it somewhere but because they lived it. Without that narration, every engineer has to learn the same lessons from scratch. The organization pays the tuition every time.

The second is contextual knowledge. Organizations are full of decisions that look arbitrary unless you know the history. Why does this service have a rate limiter set to an oddly specific number? Why does the team deploy on Tuesdays instead of Fridays? Why is this vendor contract structured the way it is? Middle managers were often the institutional memory for decisions that were too small for formal documentation but too important to forget. When those people leave, the knowledge goes with them. What remains is a codebase full of decisions that nobody understands well enough to safely change.

The third is psychological safety. Google's [Project Oxygen](https://rework.withgoogle.com/intl/en/guides/following-the-data-the-research-behind-great-managers) set out to prove that managers don't matter and found the opposite. Gallup says managers account for [70% of the variance in team engagement](https://www.gallup.com/404252/indicator-leadership-management.aspx). None of that changes because engineers have agents. People still need to feel safe enough to admit they are stuck, to flag a risk that might make them look pessimistic, to say "I don't understand" in a room full of people who seem to. That safety comes from a relationship with a specific person who has demonstrated, over time, that they will not punish honesty. Wider spans of control make it harder to build that relationship. Not impossible, but harder, in proportion to the number of people competing for the same manager's attention.

## What You Can Do About It

If you are an engineering leader navigating this flattening, the worst response is to pretend the apprenticeship function will take care of itself. It won't. Coordination can migrate into tooling because coordination is fundamentally about information routing. Apprenticeship cannot migrate into tooling because apprenticeship is fundamentally about relationship and trust. Here are some practices worth considering.

Separate the apprenticeship function from the management function explicitly. If your managers now have fifteen direct reports, they cannot be the primary developer of all fifteen. Identify your strongest senior and staff engineers, the ones who already mentor informally, and make it part of their formal role. Staff engineering is already [a role that requires leadership, but not management](/posts/leadership-and-management). Give them time for it. Measure whether it is happening. The worst version of the flattened org is one where everyone assumes someone else is handling the development of junior engineers and nobody actually is.

Treat contextual knowledge as a first-class engineering concern. If your middle management layer was the institutional memory, its departure creates a documentation crisis. Invest in [Architecture Decision Records](/posts/making-better-decisions-with-adr), team runbooks, and decision logs that capture not just what was decided but why. This is unsexy work. It is also the difference between an organization that can safely evolve its systems and one that is afraid to change anything because nobody remembers the reasoning behind the current state.

Design your 1:1 cadence around need, not calendar. Weekly 1:1s with every direct report made sense at a 6:1 ratio. At 15:1, they become a scheduling impossibility or a performance. Consider weekly cadence for people in transitions (new to the team, new to the role, working through a difficult project) and biweekly or monthly for people who are stable and self-directing. The time you save on routine check-ins goes to the people who actually need you in the room, and [a 1:1 structure](/posts/1-on-1-structure) with a standing development plan keeps it from drifting into status updates.

Be honest about the player-coach trap. The industry is celebrating the return of technically hands-on managers, and there is something genuinely healthy about leaders who stay close to the work. But Gallup's data is clear that heavy IC work on top of a growing team is exactly the combination that damages engagement most, and [it is the combination Coinbase now asks of its leaders](/posts/the-fork-in-the-org-chart). If you are going to be a player-coach, keep the team small enough that the coaching half does not become a fiction. The title "player-coach" is worthless if everyone on the team knows you're really just a player who also approves their time off.

## Collateral Damage

The flattening of engineering organizations is real, it is accelerating, and much of it represents genuine efficiency gains. The coordination overhead that the industry accumulated over two decades of growth was often excessive, and AI tools are right to absorb it.

But efficiency is a measure of output per unit of input. It does not tell you anything about what the system looks like in five years. An organization that eliminates its apprenticeship layer will not feel it this year. The effects are slow. They look like a gradual increase in architecture mistakes that nobody catches early enough, a rising rate of incidents caused by decisions that seemed reasonable at the time, a growing population of mid-career engineers who are technically proficient but have never watched someone model the kind of judgment that can only be transmitted through proximity and trust.

The question is not whether to flatten. The flattening is already here. The question is whether you are treating the apprenticeship function as collateral damage or as a problem worth solving on its own terms. Nobody decided to cut it. It went out with the coordination work it was bundled with. Smaller and flatter are already on the org chart. Hollower is still a choice.
