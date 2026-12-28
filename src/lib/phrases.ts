function splitAtPhrase(text: string, phrase: string) {
  const start = text.indexOf(phrase);
  return start === -1
    ? [text]
    : [text.slice(0, start), phrase, text.slice(start + phrase.length)].filter(
        (part) => part !== ""
      );
}

export function splitAtPhrases(
  text: string,
  phrases: readonly string[]
): readonly string[] {
  return phrases.reduce<readonly string[]>(
    (parts, phrase) => parts.flatMap((part) => splitAtPhrase(part, phrase)),
    [text]
  );
}
