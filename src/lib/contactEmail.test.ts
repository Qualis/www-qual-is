import { describe, it, expect } from "vitest";
import { getContactEmail } from "./contactEmail";

function readLink(href: string) {
  const { pathname, searchParams } = new URL(href);
  return {
    address: pathname,
    subject: searchParams.get("subject"),
    body: searchParams.get("body"),
  };
}

describe("getContactEmail", () => {
  it("should link to the plain address when nothing was picked", () => {
    expect(getContactEmail([]).href).toBe("mailto:svo@qual.is");
  });

  it("should have no text when nothing was picked", () => {
    const { subject, body } = getContactEmail([]);

    expect({ subject, body }).toEqual({ subject: "", body: "" });
  });

  it("should greet without a name", () => {
    expect(getContactEmail(["Bugs multiply"]).body).toMatch(/^Hi,\r\n/);
  });

  it("should list the picks in the order they were given", () => {
    const { body } = getContactEmail(["Bugs multiply", "Changes take weeks"]);

    expect(body).toContain("- Bugs multiply\r\n- Changes take weeks");
  });

  it("should end with a question so that it can be sent as it is", () => {
    expect(getContactEmail(["Bugs multiply"]).body).toMatch(/\?$/);
  });

  it("should put the same subject and text in the link", () => {
    const { href, subject, body } = getContactEmail(["Bugs multiply"]);

    expect(readLink(href)).toEqual({ address: "svo@qual.is", subject, body });
  });

  it("should keep symbols in a pick intact in the link", () => {
    const { href } = getContactEmail(["R&D can't keep up? 50% + more"]);

    expect(readLink(href).body).toContain("- R&D can't keep up? 50% + more");
  });

  it("should write spaces the way mail programs read them", () => {
    expect(getContactEmail(["Bugs multiply"]).href).toContain(
      "Bugs%20multiply"
    );
  });
});
