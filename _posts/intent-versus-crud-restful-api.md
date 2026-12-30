---
title: "Using Intent Rather Than Domain in Your RESTful API"
excerpt: "Designing RESTful APIs around user intent rather than domain entities leads to a more intuitive and maintainable system. Instead of CRUD operations on a bill entity, an intent-based split-bill resource encapsulates the entire process. This approach improves UX, supports event-driven architectures, enhances traceability, and keeps business logic encapsulated, making APIs more effective and scalable."
searchTitle: "Design REST APIs Around Intent, Not CRUD"
searchDescription: "Model what the user is trying to do, not your internal entities. A split-bill example shows how intent-based REST APIs stay easier to maintain."
topic: "engineer"
related:
  - architecture-for-ai-driven-development
  - making-better-decisions-with-adr
date: "2022-03-15"
lastModified: "2026-12-30"
author:
  name: SVO
  picture: "/assets/blog/authors/svo.png"
---

An alternative to designing your **RESTful** API around domain **CRUD** operations is to design it around **resources** that reflect a business process or domain event. The API then models what the user is trying to do, rather than exposing the entities you happen to store.

Splitting a bill with a friend is a good example, as it touches more than one entity but is a single thing to the user.

## The CRUD Version

With **CRUD** operations on domain entities, the caller has to know what splitting a bill means for each of them. It could look something like this:

1. `GET /bill/{id}` to read the current amount.
2. `PUT /bill/{id}` to reduce it by the friend's share.
3. `POST /bill` to create a bill for the friend.
4. `POST /email` to let the friend know.

This works, but look at what the caller is now responsible for:

- **The rules.** Every caller has to know the steps and their order, so a change to how bills are split means a change to every caller.
- **The failures.** If the third request fails, the first bill has already been reduced and nobody has been asked for the rest.
- **The meaning.** The API sees an updated bill and a new bill. Nothing records that somebody split one.

## The Intent Version

Instead, you can introduce a **split-bill** resource that captures all the information for splitting a bill, and **POST** to it.

### Request

```
POST /split-bill
Content-Type: application/json
```

```json
{
  "bill-to-split": "/bill/53d88bdc-a37a-11ec-b909-0242ac120002",
  "user-to-split-with": "/user/C6943737-32D5-4CAB-B536-91D1B9540568",
  "user-to-split-with-pays-amount": 10000
}
```

### Response

```
201 Created
Location: /split-bill/E26CC223-E96C-4B24-9AC4-727AE0FE1C94
Link: </bill/53d88bdc-a37a-11ec-b909-0242ac120002>; rel="bill"
Link: </email/356FF116-A362-11EC-B909-0242AC120002>; rel="email"
```

- The **Location** header identifies the split that was created, so it can be read later with a **GET**.
- The **Link** headers point to what was created or updated along the way, in this case the original bill and the email to the friend. See [Link Header](https://www.w3.org/wiki/LinkHeader) for more on these.

The caller says what it wants and how much the friend pays. What that means for the bills and the email stays behind the API.

## What You Gain

1. **Business logic stays in one place.** Internal domain knowledge does not bleed out to callers, so you can change how a split works without changing them.
2. **The API reads like the product.** Resources match what users do, which makes them easier to understand and maintain.
3. **It suits event-driven architectures.** The resource can map to a command that starts other business processes.
4. **You get a trail of what happened.** Each **split-bill** is a record of something a user did, so the resource can be treated as an audit log.
5. **Related resources are easy to find.** Callers follow the links in the response rather than working out the addresses themselves.

## Do You Need the Other Methods?

It may not be logical to support all the **HTTP** methods for an intent-based route, but nothing prevents it if required. Being able to **GET** a split makes sense, as the response gives you its address. Being able to **PUT** one may not, as it describes something that has already happened.

## When CRUD Is Enough

Sometimes the intent really is to create or change a record, such as a user correcting their own phone number. There, a **PUT** already says what the user is trying to do, and a separate resource would add nothing.

The question to ask is whether the caller needs to know your domain to get the result it wants. If it does, model the intent, and you will have a cleaner and [more maintainable architecture](/posts/architecture-for-ai-driven-development).
