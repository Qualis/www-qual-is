---
title: "Technical Due Diligence Checklist: Start with What Can Stop the Deal"
excerpt: "Most technical due diligence checklists give every item the same weight. This one starts with the few that can stop a sale or an investment."
searchTitle: "Technical Due Diligence Checklist by Deal Risk"
searchDescription: "A technical due diligence checklist sorted by consequence: what can stop a sale or an investment, what changes the price, and what can wait."
inBrief: "Technical due diligence is a review of a company's technology before an investment or a sale. Start with what can stop the deal: who owns the code, undisclosed breaches, and whether the product does what you say. Next comes what changes the price, such as open source licenses, security, and dependence on one person. Old components and thin tests can usually wait."
topic: "lead"
related:
  - fractional-or-full-time-cto
  - fractional-cto-first-90-days
  - running-a-successful-pir
date: "2026-06-22"
lastModified: "2026-12-29"
author:
  name: SVO
  picture: "/assets/blog/authors/svo.png"
---

Before an investor or a buyer signs, they will usually have someone review the company's technology. A full review typically takes [two to three weeks](https://www.blackduck.com/blog/software-due-diligence-for-pe-vc.html). That is too short to fix much of what it finds, so the preparation has to come first.

Most checklists give every item the same weight. This one is sorted by what tends to happen when the answer is bad. It is written for the company being reviewed, with a section for buyers near the end.

## The Checklist at a Glance

<table>
  <thead>
    <tr>
      <th scope="col">A bad answer can</th>
      <th scope="col">What to check</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Stop the deal</th>
      <td>Who owns the code, breaches or legal claims you haven't disclosed, and whether the product does what you say</td>
    </tr>
    <tr>
      <th scope="row">Change the price or the terms</th>
      <td>Open source licenses, code written by AI, security, dependence on one person, limits on growth, and supplier contracts</td>
    </tr>
    <tr>
      <th scope="row">Usually wait until afterwards</th>
      <td>Old components, thin tests, missing documentation, and untidy code</td>
    </tr>
  </tbody>
</table>

The order is a rule of thumb. Something in the second group can still stop a deal if it is serious enough, or if the buyer finds it before you mention it.

## What Can Stop the Deal

<table>
  <thead>
    <tr>
      <th scope="col">Question</th>
      <th scope="col">Evidence to have ready</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Does the company own all of its code?</th>
      <td>Signed agreements in which every founder, employee, contractor, and agency assigns their work to the company</td>
    </tr>
    <tr>
      <th scope="row">Has there been a breach, a loss of data, or a legal claim?</th>
      <td>A log of each one: what happened, who was affected, who was told, and what changed</td>
    </tr>
    <tr>
      <th scope="row">Does the product do what you say?</th>
      <td>A live demonstration, and usage figures taken from the system itself</td>
    </tr>
  </tbody>
</table>

**Ownership** is easy to get wrong, because paying for code doesn't always make it yours. In Australia, [a contractor owns what they create](https://www.business.qld.gov.au/running-business/protecting-business/ip/ip-kit/browse-ip-topics/ownership-of-intellectual-property-created-by-your-employees-and-contractors-or-consultants/IP-contractors-consultants) unless the contract says otherwise. In the US, software isn't one of the [nine kinds of commissioned work](https://www.copyright.gov/circs/circ30.pdf) that can count as "made for hire", so you need a written assignment there too. Check the agency that built the first version, the friend who helped for a weekend, and anything a founder wrote before the company existed.

**Breaches** do less damage when you raise them yourself. After Yahoo disclosed its data breaches, Verizon still bought the business, but the two companies [cut the price by US$350 million](https://www.sec.gov/Archives/edgar/data/0001011006/000119312517049548/d353690dex991.htm) and agreed to share some of the legal liabilities. A buyer can put a price on a problem they know about. If they find one you didn't mention, they will wonder what else is missing.

## What Can Change the Price or the Terms

<table>
  <thead>
    <tr>
      <th scope="col">Question</th>
      <th scope="col">Evidence to have ready</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Which open source components are in the product, and under which licenses?</th>
      <td>A generated list of components and licenses, with any conflicts marked</td>
    </tr>
    <tr>
      <th scope="row">Which parts were written by AI tools?</th>
      <td>The tools, their terms, and how their output is reviewed</td>
    </tr>
    <tr>
      <th scope="row">Who could get in?</th>
      <td>The latest penetration test, what has been fixed since, and a list of who can reach live systems</td>
    </tr>
    <tr>
      <th scope="row">Could you recover?</th>
      <td>The date and result of the last restore from a backup</td>
    </tr>
    <tr>
      <th scope="row">What does only one person know?</th>
      <td>A list of systems, with the people who can run each one</td>
    </tr>
    <tr>
      <th scope="row">What breaks with ten times the customers?</th>
      <td>The first limit you would reach, and a rough cost to raise it</td>
    </tr>
    <tr>
      <th scope="row">What does it cost to run?</th>
      <td>A year of cloud and supplier bills, next to customer numbers</td>
    </tr>
    <tr>
      <th scope="row">Do supplier contracts carry over to a new owner?</th>
      <td>The contracts, with any terms about a change of ownership marked</td>
    </tr>
  </tbody>
</table>

**Licenses** are almost certain to come up. Black Duck, which sells code audits, found components with license conflicts in [94% of the deals it audited](https://assets.blackduck.com/image/upload/wp-risk-ma-numbers.pdf) in the year to October 2025. At that rate, a conflict alone is unlikely to end a deal. The same paper says buyers are more likely to ask for fixes before closing, extra protections, money held in escrow, a lower price, or more time.

**Code written by AI** raises a newer question. The US Copyright Office [concluded in January 2025](https://www.copyright.gov/newsnet/2025/1060.html) that AI output is protected only where a person has determined enough of its expression, and that prompts alone don't count. If a tool wrote a core part of your product, be ready to show what your engineers designed, changed, and reviewed.

**Large fixes** will be counted. DFIN, which sells software for running deals, says a need to [change platforms or overhaul security](https://www.dfinsolutions.com/knowledge-hub/blog/technical-due-diligence) may lead to a new valuation. Having your own estimate gives you somewhere to negotiate from.

## What Can Usually Wait

These are common, and a buyer will expect to find some of them:

- **Old components.** Black Duck found parts more than four years out of date in nearly every deal. Update the ones with serious known vulnerabilities now, and list the rest.
- **Thin tests.** Say which parts of the product are well covered and which aren't.
- **Missing documentation.** Start with one page that shows the main systems and how they connect.
- **Untidy code.** Point out the parts that slow the team down.

Write them all down, with a rough estimate for each. The list shows that you know your own system, and it gives the buyer a plan for the months after the deal.

## What to Do with the Time You Have

- **Three months or more.** Get missing signatures first. A former contractor may be hard to find, and has little reason to hurry. Then replace the worst license conflicts, run a penetration test, and teach a second person every system that only one person knows.
- **One month.** Get the signatures, generate the list of components, restore a backup, and write up past incidents.
- **One week.** Collect what already exists, and write the list of known problems. Leave the code alone, because a rushed change is a new risk.

Whichever it is, don't start a rewrite. A half-finished one is harder to explain than the old system.

## If You Are the Buyer

Use the same questions, and ask to see things happen:

- Watch a change go from a developer's machine to live customers.
- Watch a backup being restored.
- Read the last three [incident reviews](/posts/running-a-successful-pir).
- Talk to the engineers without their managers, and ask what they would fix first. Compare their answers with the list you were given.

Then decide what each finding means for the deal. It can be fixed before closing, covered by extra protections, taken off the price, or planned for afterwards.

## Who Should Run It

**For the buyer**, the reviewer should be independent of the company and have nothing to gain from the result. Companies rarely hand their code to a possible buyer, so this is often an outside specialist.

**For the company being reviewed**, someone senior has to lead the preparation, answer the technical questions, and be honest about the weak points. If nobody on the team can do that, it is one of the cases where [a fractional CTO fits](/posts/fractional-or-full-time-cto#when-a-fractional-cto-fits). Their [first month](/posts/fractional-cto-first-90-days) covers much of the same ground: urgent risks, a written assessment, and three priorities.

**For both**, a lawyer should check ownership, licenses, and contracts. This checklist covers what to collect. What it means legally depends on where you are.
