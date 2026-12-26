import { remark } from "remark";
import html from "remark-html";

function getUniqueId(id: string, usedIds: Set<string>) {
  let uniqueId = id;
  for (let copy = 2; usedIds.has(uniqueId); copy++) {
    uniqueId = `${id}-${copy}`;
  }
  usedIds.add(uniqueId);
  return uniqueId;
}

export default async function markdownToHtml(markdown: string) {
  const result = await remark()
    .use(html, {
      sanitize: false,
    })
    .process(markdown);

  let htmlContent = result.toString();

  const usedIds = new Set<string>();

  htmlContent = htmlContent.replace(
    /<h([1-6])>(.*?)<\/h\1>/g,
    (_match, level, content) => {
      const id = content
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-");
      const uniqueId = getUniqueId(id || "section", usedIds);
      return `<h${level} id="${uniqueId}">${content}</h${level}>`;
    }
  );

  htmlContent = htmlContent.replace(/<a href="([^"]+)">/g, (_match, href) => {
    if (href.startsWith("#")) {
      return `<a href="${href}">`;
    }
    return `<a href="${href}" target="_blank" rel="noopener noreferrer">`;
  });

  return htmlContent;
}
