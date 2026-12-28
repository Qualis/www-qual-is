---
title: "A Fractional CTO's First 90 Days: What You Should See"
excerpt: "At two days a week, 90 days is only about 26 working days. Here is what a fractional CTO should give you at each stage, and what to have ready before they start."
searchTitle: "A Fractional CTO's First 90 Days: What to Expect"
searchDescription: "What a fractional CTO should give you by weeks 2, 4, 8 and 13, what to have ready before they start, and the signs that it isn't working."
inBrief: "At two days a week, a fractional CTO's first 90 days are about 26 working days. By week 2 you should have a list of urgent risks. By week 4, a written assessment with three priorities and a baseline. By week 8, the big decision made and a plan for the next quarter. By week 13, results against the baseline and a recommendation on whether to continue."
topic: "lead"
related:
  - fractional-or-full-time-cto
  - technical-due-diligence-checklist
  - making-better-decisions-with-adr
date: "2026-11-02"
lastModified: "2026-12-29"
author:
  name: SVO
  picture: "/assets/blog/authors/svo.png"
---

A fractional CTO [does a CTO's job part-time](/posts/fractional-or-full-time-cto#what-a-fractional-cto-does), usually for several companies at once. That limits what the first 90 days can hold. At two days a week, 90 days is about 26 working days. A full-time CTO gets about 65.

The usual 90-day plan was written for someone who is there every day. This one is for 26 days. It covers what you should have at each stage, and what you need to do to get it.

It also answers one of the [questions to ask before you sign](/posts/fractional-or-full-time-cto#questions-to-ask-before-you-sign): what will you be able to see after the first 30 days?

## The Plan in 26 Days

<table>
  <thead>
    <tr>
      <th scope="col">When</th>
      <th scope="col">Working days</th>
      <th scope="col">What you should have at the end</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Weeks 1 and 2</th>
      <td>4</td>
      <td>A list of urgent risks, each with an owner</td>
    </tr>
    <tr>
      <th scope="row">Weeks 3 and 4</th>
      <td>4</td>
      <td>A written assessment with three priorities, and a baseline to measure against</td>
    </tr>
    <tr>
      <th scope="row">Weeks 5 to 8</th>
      <td>8</td>
      <td>The big decision made, a plan for the next quarter, and one improvement finished</td>
    </tr>
    <tr>
      <th scope="row">Weeks 9 to 13</th>
      <td>10</td>
      <td>Results against the baseline, work handed to your team, and a recommendation on what happens next</td>
    </tr>
  </tbody>
</table>

This assumes two days a week and no holidays, and meetings come out of the same days. At one day a week, the first month's work takes two months. At three days it could fit into three weeks, if your team has the time to answer questions at that pace.

## What to Have Ready Before They Start

A week lost to missing passwords is a quarter of the first month. Have these ready for the first day:

- **Access.** They need to be able to read the code, the cloud accounts, the monitoring, and the backlog. Read-only is enough to begin with. Keep a list of what you grant, so you can remove it when they leave.
- **Bills and contracts.** List every technology supplier, what it costs, and when it renews.
- **History.** Gather notes on recent outages, projects that ran late, and any earlier assessment.
- **The commercial picture.** Explain what you have promised customers, how much money you have left to work with, and what the business needs from technology this year.
- **One person who can say yes.** They should be able to approve spending and change priorities, and have a fixed time each week to do it.
- **A word with the team.** Tell your engineers who is coming, why, and what that person can decide. Otherwise they may assume they are being assessed for their jobs.

## Weeks 1 and 2: Find What Could Hurt You

The first four days are for problems that can't wait for a plan. These questions find many of them:

- When did you last restore something from a backup? As Google's reliability handbook puts it, ["No one really wants to make backups; what people really want are restores."](https://sre.google/sre-book/data-integrity/)
- Who can change or delete your live systems, and have any of them left the company?
- Whose name is on the domain, the cloud account, and the app store accounts?
- Which jobs can only one person do?
- What caused the last serious outage, and could it happen again tomorrow?

They should also talk to each engineer alone. The people doing the work often know what is wrong already, and can tell you why it hasn't been fixed.

**By the end of week 2**, you should have one page of urgent risks. Each one needs an owner and a decision: fix it now, fix it later, or accept it.

Almost everything else should stay as it is. Four days isn't long enough to learn why things were built the way they were.

## Weeks 3 and 4: Agree on What Is Wrong

**By the end of week 4**, you should have a written assessment that is short enough to read in one sitting. It should tell you:

- What is working and should be left alone.
- What is holding the business back, with the evidence for each point.
- The top three priorities, in order, and what will have to wait because of them.
- What you will measure, and where each measure stands today.

The last item is easy to skip, but without it you can't tell later whether anything improved. For software delivery, [DORA's five measures](https://dora.dev/guides/dora-metrics/) are a good start:

- How long a change takes to reach production.
- How often you deploy.
- How quickly you recover when a deployment fails.
- What share of deployments need urgent attention afterwards.
- What share of deployments are unplanned work caused by an incident.

If you don't measure any of this yet, DORA suggests setting a baseline with its [Quick Check](https://dora.dev/quickcheck/), which is five multiple-choice questions.

Read the assessment together, and say where you disagree. If nothing in it surprises you, ask what was left out.

## Weeks 5 to 8: Make the Big Decision

If you hired a fractional CTO because of a big decision, such as a rebuild or a choice of platform, this is when it should be made. **By the end of week 8**, you should have:

- **The decision in writing.** It should include the options you turned down and why. An [Architecture Decision Record](/posts/making-better-decisions-with-adr) is a good format for this.
- **A plan for the next quarter.** The work should be in order, with rough costs, and tied to what the business needs.
- **One finished improvement.** It can be small, such as a quicker release or one fewer alert that wakes someone at night.
- **Rules for the other three days.** Your team should know what they can decide alone, what can wait for the CTO's next day, and what is worth a phone call. Without this, work stops whenever the CTO isn't there.

## Weeks 9 to 13: Show That It Lasts

The last ten days should show whether the work carries on when the CTO isn't there. **By the end of week 13**, you should have:

- **The baseline, measured again.** Look for movement in the right direction. Thirteen weeks is too short to expect much more. Be careful about turning the measures into targets, because DORA warns that teams become more likely to game them.
- **Something handed over.** At least one job the CTO did at the start should now belong to someone on your team.
- **A hiring plan, if you need one.** A search for a full-time CTO takes [about four months](/posts/fractional-or-full-time-cto#the-costs-outside-the-table), so it may have started by now, but it is unlikely to be finished.
- **A recommendation about the CTO's own role.** They might suggest carrying on, doing fewer days, changing focus, or stopping. If they suggest more days, check whether it is [time to hire full-time](/posts/fractional-or-full-time-cto#when-to-hire-full-time).

## What Not to Expect

**Full speed.** McKinsey, citing a 2008 study, says [92% of leaders hired from outside](https://www.mckinsey.com/capabilities/people-and-organizational-performance/our-insights/successfully-transitioning-to-new-leadership-roles) take far more than 90 days to become fully productive. After 26 days, look for evidence that you chose the right person.

**A rewrite.** If someone proposes one in the first month, ask what they would do if it weren't an option.

**A lot of code.** If you need features built, hire a senior engineer.

## Signs It Isn't Working

- The first month ends with nothing in writing.
- They recommend big changes before they have talked to your engineers.
- Your team waits for the CTO's next day to make ordinary decisions.
- Every problem turns out to need more of the CTO's time.
- They have never told you anything you didn't want to hear.

If you see any of these, say so that week. Waiting a month to raise it uses up eight of the 26 days.

## Put It in the Agreement

Before you sign, copy the table from this post into the agreement and change it to suit your situation. Then agree on what happens at week 4 if the assessment isn't there, or isn't useful. If someone won't commit to a version of it, ask what they would commit to instead.
