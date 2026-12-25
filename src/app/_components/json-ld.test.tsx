import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { JsonLd } from "./json-ld";

describe("JsonLd", () => {
  it("should include the data in the server HTML", () => {
    const html = renderToStaticMarkup(<JsonLd data={{ name: "Q & A" }} />);

    expect(html).toBe(
      '<script type="application/ld+json">{"name":"Q & A"}</script>'
    );
  });

  it("should escape opening angle brackets when the data contains markup", () => {
    const html = renderToStaticMarkup(
      <JsonLd data={{ name: "</script><b>" }} />
    );

    expect(html).toContain('{"name":"\\u003c/script>\\u003cb>"}');
  });
});
