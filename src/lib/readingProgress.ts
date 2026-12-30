export interface ReadingNode {
  readonly id: string;
  readonly title: string;
  readonly words: number;
}

export interface PostSection extends ReadingNode {
  readonly subsections?: readonly ReadingNode[];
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
const SUBSECTION_WITH_HEADING =
  /<h3 id="([^"]*)">(.*?)<\/h3>([\s\S]*?)(?=<h3 id="|$)/g;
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
const LONG_SECTION_SHARE = 1 / 4;
const MINIMUM_SUBSECTIONS = 2;
const MINIMUM_PIXELS_PER_STOP = 60;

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

function countAllWords(nodes: readonly ReadingNode[]) {
  return nodes.reduce((total, { words }) => total + words, 0);
}

function parseSubsection(match: RegExpExecArray): ReadingNode {
  const [html, id, title] = match as unknown as HeadingMatch;
  return { id, title: getPlainText(title), words: countWords(html) };
}

function parseSectionWithHeading(
  match: RegExpExecArray,
  postWords: number
): PostSection {
  const [, id, title, body] = match as unknown as HeadingMatch;
  const section = { id, title: getPlainText(title), words: countWords(body) };
  const subsections = [...body.matchAll(SUBSECTION_WITH_HEADING)].map(
    parseSubsection
  );
  const isLong = section.words >= postWords * LONG_SECTION_SHARE;
  const wordsBeforeSubsections = section.words - countAllWords(subsections);
  return isLong && subsections.length >= MINIMUM_SUBSECTIONS
    ? { ...section, words: wordsBeforeSubsections, subsections }
    : section;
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
  const postWords = countWords(html);
  const start = {
    id: POST_START_ID,
    title: "Start",
    words: countWords(html.slice(0, first?.index)),
  };
  const sections =
    headings.length > 0
      ? headings.map((heading) => parseSectionWithHeading(heading, postWords))
      : breaks.map(parsePartAfterBreak).filter(({ words }) => words > 0);
  return start.words > 0 || sections.length === 0
    ? [start, ...sections]
    : sections;
}

export function getReadingNodes(
  sections: readonly PostSection[]
): ReadingNode[] {
  return sections.flatMap((section) => [
    section,
    ...(section.subsections ?? []),
  ]);
}

export function getSectionStops(
  headingDistances: readonly number[],
  endDistance: number
) {
  return [...headingDistances, endDistance].map((distance, index) =>
    Math.min(
      distance,
      endDistance - MINIMUM_PIXELS_PER_STOP * (headingDistances.length - index)
    )
  );
}

export function delayNextStops(
  stops: readonly number[],
  restDistances: readonly number[],
  pickedIndex: number
) {
  const pickedDistance =
    restDistances.find((_distance, index) => index === pickedIndex) ??
    -Infinity;
  return stops.map((stop, index) =>
    index > pickedIndex
      ? Math.max(
          stop,
          pickedDistance + MINIMUM_PIXELS_PER_STOP * (index - pickedIndex)
        )
      : stop
  );
}

function limitToOneSection(fill: number) {
  return Math.min(1, Math.max(0, fill));
}

export function getReadingPosition(stops: readonly number[]) {
  const [firstStop = 0, ...nextStops] = stops;
  return nextStops.reduce(
    ({ position, start }, finish) => ({
      position: position + limitToOneSection(-start / (finish - start)),
      start: finish,
    }),
    { position: 0, start: firstStop }
  ).position;
}

export function getSectionFill(position: number, index: number) {
  return limitToOneSection(position - index);
}

export function getMinutesLeft(
  nodes: readonly ReadingNode[],
  position: number
) {
  const unreadWords = nodes.reduce(
    (total, { words }, index) =>
      total + words * (1 - getSectionFill(position, index)),
    0
  );
  return Math.ceil(unreadWords / WORDS_PER_MINUTE);
}
