export interface PostSection {
  readonly id: string;
  readonly title: string;
  readonly words: number;
}

type SectionMatch = readonly [
  html: string,
  id: string,
  title: string,
  body: string,
];

export const POST_START_ID = "post-start";

const SECTION = /<h2 id="([^"]*)">(.*?)<\/h2>([\s\S]*?)(?=<h2 id="|$)/g;
const FIRST_HEADING_ONWARDS = /<h2 id="[\s\S]*$/;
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

function parseSection(match: RegExpExecArray): PostSection {
  const [, id, title, body] = match as unknown as SectionMatch;
  return { id, title: getPlainText(title), words: countWords(body) };
}

export function getPostSections(html: string): PostSection[] {
  const sections = Array.from(html.matchAll(SECTION), parseSection);
  const start = {
    id: POST_START_ID,
    title: "Start",
    words: countWords(html.replace(FIRST_HEADING_ONWARDS, "")),
  };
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
