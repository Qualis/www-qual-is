import { request, type FullConfig } from "@playwright/test";

const PAGES_OPENED_BY_CLICKING = [
  "/",
  "/about",
  "/blog",
  "/blog/engineer",
  "/posts/leadership-and-management",
];

export default async function compilePagesBeforeTests({
  projects,
}: FullConfig) {
  const { baseURL = "http://localhost:3000" } = projects[0]?.use ?? {};
  const context = await request.newContext({ baseURL });
  for (const page of PAGES_OPENED_BY_CLICKING) {
    await context.get(page, { failOnStatusCode: true, timeout: 60000 });
  }
  await context.dispose();
}
