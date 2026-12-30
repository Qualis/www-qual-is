import { remark } from "remark";
import html from "remark-html";

const TEXT_AFTER_BREAK = /<hr>\s*<(\w+)>/g;

function getUniqueId(id: string, usedIds: Set<string>) {
  let uniqueId = id;
  for (let copy = 2; usedIds.has(uniqueId); copy++) {
    uniqueId = `${id}-${copy}`;
  }
  usedIds.add(uniqueId);
  return uniqueId;
}

function addPartIds(htmlContent: string, usedIds: Set<string>) {
  let part = 1;
  return htmlContent.replace(TEXT_AFTER_BREAK, (_match, tag) => {
    part += 1;
    return `<hr>\n<${tag} id="${getUniqueId(`part-${part}`, usedIds)}">`;
  });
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

  if (!htmlContent.includes("<h2")) {
    htmlContent = addPartIds(htmlContent, usedIds);
  }

  htmlContent = htmlContent.replace(/<a href="([^"]+)">/g, (_match, href) => {
    if (href.startsWith("#")) {
      return `<a href="${href}">`;
    }
    return `<a href="${href}" target="_blank" rel="noopener noreferrer">`;
  });

  return htmlContent;
}
