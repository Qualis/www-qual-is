import { describe, it, expect } from "vitest";
import { getIndexedWords } from "./indexedWords";

const buildPage = ({
  title = "Title",
  description = "Description",
  navigation = "Navigation",
  main = "<p>Text</p>",
  script = "",
}) =>
  `<html><head><title>${title}</title>` +
  `<meta name="description" content="${description}"/></head>` +
  `<body><nav>${navigation}</nav><main class="page">${main}</main>` +
  `<script>${script}</script></body></html>`;

describe("getIndexedWords", () => {
  it("should return the title, the description and the main text", () => {
    expect(getIndexedWords(buildPage({}))).toBe("Title Description Text");
  });

  it("should leave out the words around the main text", () => {
    expect(getIndexedWords(buildPage({ navigation: "Elsewhere" }))).not.toMatch(
      "Elsewhere"
    );
  });

  it("should read the same when only the markup differs", () => {
    const before = buildPage({ main: '<p class="blue">Some text</p>' });
    const after = buildPage({ main: "<div>\n<b>Some</b>\n<i>text</i></div>" });

    expect(getIndexedWords(after)).toBe(getIndexedWords(before));
  });

  it("should leave out scripts and styles within the main text", () => {
    const main = "<script>a > b</script><style>p > a {}</style><p>Text</p>";

    expect(getIndexedWords(buildPage({ main }))).toBe("Title Description Text");
  });

  it("should stop at the end of the main text when a script repeats it", () => {
    const script = '"</main>"';

    expect(getIndexedWords(buildPage({ script }))).toBe(
      "Title Description Text"
    );
  });

  it("should return no words when the page has none of these parts", () => {
    expect(getIndexedWords("<html><body>Error</body></html>")).toBe("");
  });
});
