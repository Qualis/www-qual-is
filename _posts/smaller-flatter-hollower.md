---
title: "Smaller, Flatter, Hollower"
excerpt: "Organizations are shrinking teams, flattening hierarchies, and cutting junior hiring simultaneously. Each move is rational in isolation. Together, they create a compounding organizational debt that most leaders aren't tracking."
searchTitle: "Smaller, Flatter, Hollower Engineering Teams"
searchDescription: "Smaller teams, flatter hierarchies and less junior hiring each make sense alone. Together they create an organizational debt few leaders track."
inBrief: "Smaller teams, fewer managers and less junior hiring each make sense alone. Together they compound: more teams need more coordination, fewer people are left to do it or to teach, and nobody is coming up behind today's senior engineers. Before cutting, name who will do each kind of coordination work, and treat the junior pipeline as more than a hiring decision."
topic: "manage"
related:
  - the-apprenticeship-gap
  - the-fork-in-the-org-chart
  - organisation-template
date: "2026-11-23"
author:
  name: SVO
  picture: "/assets/blog/authors/svo.png"
---

In February 2026, Block cut 4,000 of its 10,000 employees. CEO Jack Dorsey didn't frame it as a temporary belt-tightening measure. He published a manifesto with Sequoia's Roelof Botha arguing that [AI should replace the entire coordination function of middle management](https://www.forbes.com/sites/josipamajic/2026/04/01/jack-dorsey-bets-4000-jobs-that-ai-can-replace-the-org-chart/), permanently. The traditional manager layer would give way to a three-role model: individual contributors, directly responsible individuals, and player-coaches. "Block is intelligence," someone reportedly said on an internal call.

Block's move was dramatic, but it was also just the loudest version of something happening quietly across the industry. Gartner predicts that [by 2029, 60% of organizations will adopt smaller engineering teams at scale](https://www.gartner.com/en/newsroom/press-releases/2026-07-07-gartner-predicts-60-percent-of-organizations-will-adopt-smaller-software-engineering-teams-by-2029), up from 15% today. Meanwhile, entry-level developer hiring has [fallen 67% since 2022](https://www.infoq.com/news/2026/04/junior-developer-pipeline-crisis/).

Three organizational moves, happening at once. Teams are getting smaller. Hierarchies are getting flatter. And the junior pipeline that feeds the whole system is being hollowed out. Each move has a rational justification. Together, they create a compounding problem that most engineering leaders aren't connecting.

In [After the Artifact](/posts/after-the-artifact), I wrote about what happens to technical credibility when AI makes the artifact cheap. This is the first of three posts about what happens to the org chart, starting with how the three cuts compound. [The Fork in the Org Chart](/posts/the-fork-in-the-org-chart) follows the flattening into the manager's job itself, and [The Apprenticeship Gap](/posts/the-apprenticeship-gap) looks at the teaching that job did without anyone writing it down.

## The Rational Case for Each Cut

Start with smaller teams. The logic is clean. AI agents handle routine technical work, so you need fewer people per team. [Gartner's research](https://www.gartner.com/en/articles/software-engineering-tiny-teams) describes "tiny teams" of two to five engineers, AI-enhanced, autonomous, and accountable for a specific product or feature set. Many engineering leaders already operate this way, and 75% of those surveyed expect headcount to stay the same or grow, because smaller teams means more teams pursuing more projects. It's not a layoff strategy. It's a restructuring toward higher leverage per person.

Flatter hierarchies follow a similar thread. AI has absorbed the coordination work that used to justify one manager for every six to eight engineers: status reporting, sprint ceremonies, workflow tracking, the cross-team scheduling that filled calendar after calendar. With the coordination half of the job automated, the engineering manager role [forks into two separate jobs](/posts/the-fork-in-the-org-chart), and fewer people do management full time.

And cutting junior hiring? The arithmetic seems obvious. If AI handles the boilerplate, bug fixes, and straightforward implementation that juniors used to cut their teeth on, why bear the 12-to-18-month productivity cost of training someone whose first year of work has been automated away? The demand has shifted toward engineers with systems-level judgment: people who can architect, evaluate, and take accountability for what gets shipped.

Three moves. Three clean justifications. And a problem that none of the justifications account for.

## The Coordination Surface Doesn't Shrink

Here is what the quarterly logic misses. Smaller teams means more teams. Gartner's own model explicitly says this: organizations will "increase the number of teams they operate to meet growing business demand for innovation." A company that used to have ten teams of eight engineers now has twenty teams of four. The coordination surface between those teams (the interfaces, the dependencies, the alignment decisions) didn't shrink. It roughly doubled.

Who handles that coordination? Under the old model, it was the middle management layer: engineering managers, program managers, the people whose job was to make sure Team A's API changes didn't break Team B's deployment pipeline, that the three teams working on adjacent features were building toward a coherent product, that architectural decisions propagated across organizational boundaries. That layer is precisely what organizations like Block are declaring obsolete.

The bet is that AI will fill the gap. Dorsey and Botha [propose](https://block.xyz/inside/from-hierarchy-to-intelligence) using AI as the "connective tissue" that replaces what managers do. But as [Charter's Brian Elliott notes](https://www.charterworks.com/what-ais-impact-on-engineering-tells-us-about-where-org-design-is-headed/), this is by their own admission an unproven theory. The coordination work that AI handles well (status updates, scheduling, workflow tracking) is not the same as the coordination work that matters most: architectural alignment, priority trade-offs, cross-team negotiation, the judgment calls about what not to build. AI is excellent at summarizing what happened. It is not yet good at deciding what should happen next when multiple teams disagree about the answer.

This creates a specific kind of organizational debt. When you remove a layer of management, the coordination work doesn't disappear. It either gets pushed down to individual contributors (who now spend their time in alignment meetings instead of building), pushed up to directors and VPs (who lack the context to make the right calls), or it simply doesn't happen, and teams drift apart until something breaks in production. None of these outcomes shows up in the same quarter the management layer gets cut. All of them show up eventually. It is the same pattern I described in [The Knowledge That Disappears](/posts/the-knowledge-that-disappears), at the scale of an org chart: optimize for what is legible, and you wear away the illegible work that was holding everything up.

One chief product officer interviewed by Charter described a version of this in real time: engineers had enthusiastically adopted AI coding agents that sped up feature delivery, but growth hadn't followed. Speed without direction produced waste at a higher velocity. The bottleneck was never writing code. It was knowing what to build, and that knowledge lives in the coordination layer everyone is racing to eliminate.

## The Pipeline Problem Compounds Everything

Layer on the third cut, the collapse of junior hiring, and the picture gets worse. [Microsoft Azure CTO Mark Russinovich and VP Scott Hanselman published a paper in CACM](https://dl.acm.org/doi/10.1145/3779312) arguing that agentic AI tools create what they call "AI drag" on early-career developers: seniors get a massive productivity boost while juniors lack the judgment to steer, verify, and integrate AI output. The result is a new incentive structure where companies hire seniors and automate juniors.

The arithmetic is unforgiving. It takes [five to nine years to grow a new graduate into a reliable senior engineer](https://managed-code.com/blog-post/broken-junior-pipeline). Cut junior hiring for three consecutive years and you don't feel the pain now. You feel it as a proportional shortage of senior candidates five to ten years later. The industry is eating its seed corn.

This has happened before on a smaller scale. Hiring freezes after 2008 created a noticeable shortage of engineers with three-to-five years of experience by 2012. The current cut is deeper and more structural.

But the compounding effect with the other two cuts is what makes this genuinely dangerous. Smaller teams mean each person carries more responsibility. Flatter hierarchies mean fewer people whose job it is to teach, mentor, and develop others. And a hollowed-out junior pipeline means no one coming up behind the current senior cohort to eventually take over. The [mentorship layer is disappearing](/posts/the-apprenticeship-gap) at the same time the mentorship need is increasing. Senior engineers who used to hand routine work to juniors now absorb it themselves, spending hours reviewing and fixing AI-generated code instead of coaching the next generation. Without juniors to teach, [senior growth also stalls](https://www.infoq.com/news/2026/04/junior-developer-pipeline-crisis/).

Russinovich and Hanselman propose borrowing from medical education: a preceptor program that pairs early-career developers with experienced mentors, with learning treated as an explicit organizational deliverable rather than a byproduct of shipping. [IBM went the opposite direction from the industry in early 2026](https://managed-code.com/blog-post/broken-junior-pipeline), reportedly tripling its junior intake while restructuring the role around interpreting customer needs and validating AI outputs, on the explicit bet that companies maintaining their pipelines now will have the mid-level talent in 2031 that everyone else will be bidding for.

## What This Asks of Engineering Managers

If you manage engineering teams today, the temptation is to treat these three trends as separate optimization problems. Smaller teams are a structure question. Flatter hierarchies are an org design question. Junior hiring is a talent pipeline question. The mistake is solving any of them without considering the other two, because the interactions between them are where the real risk lives.

If your organization is flattening management, be specific about where the coordination work goes. Not "AI handles it" as a hand-wave, but a concrete answer for each type of coordination. Status reporting and scheduling? AI is probably fine. Architectural alignment across teams? That needs a human with judgment and authority. Priority trade-offs between competing projects? That needs someone with enough context to make the call and enough trust to make it stick. Write the answers down, one row per kind of coordination, the way the RACI and RAPID models in my [organization template](/posts/organisation-template) do. If you can't name who does each of these after the restructuring, the work hasn't been automated. It's been orphaned.

Design for the interaction between team size and team count. Twenty small teams need more explicit interfaces, clearer ownership boundaries, and better platform engineering support than ten larger ones. [Gartner's tiny teams model](https://www.gartner.com/en/articles/software-engineering-tiny-teams) only works when supported by robust platform engineering capabilities. Without that foundation, small teams spend their new autonomy managing infrastructure and tooling rather than building product. The investment in platform teams is not optional. It's the structural precondition that makes small teams viable.

Treat the junior pipeline as a first-class organizational concern, not a hiring decision. Measure your senior-to-junior ratio. Track where new mid-level engineers come from. If the answer is "we hire them from companies that trained them," recognize you're free-riding on a pipeline that's collapsing industry-wide. The IBM approach (restructuring the junior role around AI output validation rather than eliminating it) points toward what sustainable looks like. So does the preceptor model: pair juniors with seniors specifically to review AI output together, treating the development of judgment as an organizational goal with the same priority as shipping features.

## The Question Underneath

The deepest version of this problem is about what engineering organizations are for. If the answer is "shipping code as efficiently as possible," then smaller, flatter, and hollower is the optimal direction. AI writes the code, seniors review it, the coordination layer gets automated, and the pipeline question is someone else's problem in someone else's future.

But if engineering organizations exist to build and sustain the capacity for judgment (to maintain the institutional knowledge that makes complex systems work, and the human pipeline that renews that knowledge over time) then the current trajectory has a cost that doesn't show up in quarterly metrics. You can optimize your way into a structure that ships faster today and can't understand what it shipped by 2031.

The organizations that will navigate this well are the ones willing to hold the tension: use AI for leverage without mistaking the removal of humans for the same thing as the removal of overhead. Some of that overhead was waste. Some of it was load-bearing. Knowing the difference is, for now, still [a job for people](/posts/after-the-artifact).
