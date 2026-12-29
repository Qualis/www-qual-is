const INDEXED_PARTS =
  /<title>[^<]*<\/title>|<meta name="description"[^>]*>|<main[^]*?<\/main>/g;
const DESCRIPTION = /<meta name="description" content="([^"]*)"[^>]*>/g;
const SCRIPTS_AND_STYLES = /<script[^]*?<\/script>|<style[^]*?<\/style>/g;
const TAGS = /<[^>]*>/g;
const WHITE_SPACE = /\s+/g;

export function getIndexedWords(html: string): string {
  const indexedParts = html.match(INDEXED_PARTS) ?? [];
  return indexedParts
    .join(" ")
    .replace(DESCRIPTION, "$1")
    .replace(SCRIPTS_AND_STYLES, " ")
    .replace(TAGS, " ")
    .replace(WHITE_SPACE, " ")
    .trim();
}
