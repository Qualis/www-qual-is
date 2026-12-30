---
title: "Helping You Determine if a Job Offer is the Right Fit"
excerpt: "Uncertain about a job offer? A Radar Chart can help you compare key factors between your current role and the new opportunity. By assigning weightings and scores, you can visualize which job aligns better with your priorities."
searchTitle: "Is This Job Offer Right for You?"
searchDescription: "Compare a job offer with your current role on a radar chart. Weight what matters to you, score both jobs and see which fits better."
topic: "think"
related:
  - engineering-manager-first-90-day-okr
  - leadership-and-management
date: "2022-03-10"
lastModified: "2026-12-30"
author:
  name: SVO
  picture: "/assets/blog/authors/svo.png"
---

When I recently received a job offer, I was on the fence about whether it was the right next opportunity for me. I put together a [Radar Chart](https://en.wikipedia.org/wiki/Radar_chart) to help me understand what was important to me, and how that matched up with both my existing role and the one on offer.

## Compare Three Things, Not Two

It is tempting to put the two jobs side by side and look for a winner. My chart has a third shape:

- **What I want**
- **What I currently have**
- **What I could have**

Without the first one, you only learn how the jobs differ. With it, you can see which job is closer to what you are after.

## What I Scored

I scored twelve things. This is the order I put them in, from most to least important to me:

1. Fun
2. Flexibility
3. Broad learning
4. Leadership learning
5. Potential business impact
6. Pay
7. Leadership
8. Technical work
9. Stability
10. Career growth
11. Amount of work
12. Office politics

Each one gets a value between **1 and 5** for each of the three shapes, where **1** is a little and **5** is a lot. More is not always better: what I wanted from office politics was a 2.

Your list and its order will be different, so start with those before you score anything.

## How the Weighting Works

The order matters because the things at the top of the list count for more. Each value gets up to 6 extra points for its place in the list, and then 1 is taken off, so that everything is drawn between 0 and 10:

- **Fun** is first in my list, so it gets all 6. A value of 5 is drawn at 10, on the outer edge.
- **Office politics** is last, so it gets none. A value of 5 is drawn at 4.

The extra points are added rather than multiplied, so even a 1 for fun is drawn at 6. That means you should compare the three shapes along one line at a time, not one line with another.

## How to Read the Chart

![Radar chart of twelve things that matter in a job, comparing what I want, what I currently have and what I could have](/assets/blog/job-on-offer-is-the-right-one/example.png "Example")

Look for the gaps between what you want and each job, starting with the things at the top of your list. This is what mine showed:

- **Fun and flexibility:** the offer matched what I wanted, with a 5 for both. My existing role had a 3 for both.
- **Pay and technical work:** the offer had more than I wanted, and my existing role had less.
- **Leadership and leadership learning:** the offer was one point short, and my existing role was one point over.
- **Stability:** this was the biggest gap in the offer. I wanted a 4 and it had a 2, while my existing role had a 5.

The chart does not make the decision for you. It shows you what you would be trading, which in my case was stability and some leadership for more fun, flexibility and technical work.

## Make Your Own

Fork this [GitHub repository](https://github.com/svo/accept-new-job-guidance) and change two lists in the **index.html** file:

1. **weightings** - put the things that matter to you in order, with the **least** important first.
2. **data** - give each of them a value between 1 and 5 for what you want, what you currently have and what you could have. Use the same names as in the first list.

Then open the file in your browser. The chart is drawn with [D3.js](https://d3js.org/) and [radar-chart-d3](https://github.com/tpreusse/radar-chart-d3/). If you would rather not touch any code, a radar chart in a spreadsheet does the same job.
