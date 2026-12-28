export interface PostSection {
  readonly id: string;
  readonly title: string;
  readonly words: number;
}

type HeadingMatch = readonly [
  html: string,
  id: string,
  title: string,
  body: string,
];
type PartMatch = readonly [html: string, id: string, body: string];

export const POST_START_ID = "post-start";
export const POST_END_ID = "post-end";

const SECTION_WITH_HEADING =
  /<h2 id="([^"]*)">(.*?)<\/h2>([\s\S]*?)(?=<h2 id="|$)/g;
const PART_AFTER_BREAK =
  /<hr>\s*<\w+ id="([^"]*)">([\s\S]*?)(?=<hr>\s*<\w+ id="|$)/g;
const END_OF_BLOCK = /<\/(?:p|h\d|li|pre)>/;
const MINIMUM_NAME_WORDS = 3;
const MAXIMUM_NAME_WORDS = 6;
const CLAUSE_END = /[,.:;?!]$/;
const SHORT_WORD_LETTERS = 3;
const HTML_TAG = /<[^>]*>/g;
const HTML_CHARACTER_CODE = /&#x([0-9a-f]+);/gi;
const WORDS_PER_MINUTE = 230;
const PIXELS_PER_LATE_STOP = 60;
const REACHED_WITHIN_PIXELS = 2;

function countWords(html: string) {
  return html.replace(HTML_TAG, " ").split(/\s+/).filter(Boolean).length;
}

function getPlainText(html: string) {
  return html
    .replace(HTML_TAG, "")
    .replace(HTML_CHARACTER_CODE, (_match, code) =>
      String.fromCodePoint(parseInt(code, 16))
    );
}

function getOpeningWords(text: string) {
  const words = text.split(/\s+/);
  if (words.length <= MAXIMUM_NAME_WORDS) {
    return text;
  }
  const opening = words.slice(0, MAXIMUM_NAME_WORDS);
  const clauseEnd = opening.findIndex(
    (word, index) => index + 1 >= MINIMUM_NAME_WORDS && CLAUSE_END.test(word)
  );
  const lastLongWord = opening.findLastIndex(
    ({ length }) => length > SHORT_WORD_LETTERS
  );
  const nameLength = clauseEnd + 1 || lastLongWord + 1 || opening.length;
  const name = opening.slice(0, nameLength).join(" ").replace(CLAUSE_END, "");
  return `${name}…`;
}

function parseSectionWithHeading(match: RegExpExecArray) {
  const [, id, title, body] = match as unknown as HeadingMatch;
  return { id, title: getPlainText(title), words: countWords(body) };
}

function parsePartAfterBreak(match: RegExpExecArray) {
  const [, id, body] = match as unknown as PartMatch;
  const firstText = body
    .split(END_OF_BLOCK)
    .map((block) => getPlainText(block).trim())
    .find(Boolean);
  return {
    id,
    title: getOpeningWords(firstText ?? ""),
    words: countWords(body),
  };
}

export function getPostSections(html: string): PostSection[] {
  const headings = [...html.matchAll(SECTION_WITH_HEADING)];
  const breaks = [...html.matchAll(PART_AFTER_BREAK)];
  const [first] = headings.length > 0 ? headings : breaks;
  const start = {
    id: POST_START_ID,
    title: "Start",
    words: countWords(html.slice(0, first?.index)),
  };
  const sections =
    headings.length > 0
      ? headings.map(parseSectionWithHeading)
      : breaks.map(parsePartAfterBreak).filter(({ words }) => words > 0);
  return start.words > 0 || sections.length === 0
    ? [start, ...sections]
    : sections;
}

export function getSectionStops(
  headingDistances: number[],
  endDistance: number
) {
  return headingDistances.map((distance, index) =>
    Math.min(
      distance,
      endDistance - PIXELS_PER_LATE_STOP * (headingDistances.length - index)
    )
  );
}

function limitToOneSection(fill: number) {
  return Math.min(1, Math.max(0, fill));
}

function treatNearlyReachedAsReached(distance: number) {
  return Math.abs(distance) <= REACHED_WITHIN_PIXELS ? 0 : distance;
}

export function getReadingPosition(stops: number[], endDistance: number) {
  return stops.map(treatNearlyReachedAsReached).reduceRight(
    ({ position, finish }, start) => ({
      position: position + limitToOneSection(-start / (finish - start)),
      finish: start,
    }),
    { position: 0, finish: treatNearlyReachedAsReached(endDistance) }
  ).position;
}

export function getSectionFill(position: number, index: number) {
  return limitToOneSection(position - index);
}

export function getMinutesLeft(
  sections: readonly PostSection[],
  position: number
) {
  const unreadWords = sections.reduce(
    (total, { words }, index) =>
      total + words * (1 - getSectionFill(position, index)),
    0
  );
  return Math.ceil(unreadWords / WORDS_PER_MINUTE);
}
