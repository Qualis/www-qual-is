const CONTACT_LINK = "mailto:svo@qual.is";
const LINE_BREAK = "\r\n";
const SUBJECT = "Fractional CTO: this sounds like us";

export interface ContactEmail {
  readonly href: string;
  readonly subject: string;
  readonly body: string;
}

export function getContactEmail(picks: readonly string[]): ContactEmail {
  if (picks.length === 0) {
    return { href: CONTACT_LINK, subject: "", body: "" };
  }
  const body = [
    "Hi Sean,",
    "",
    "This sounds like us:",
    ...picks.map((pick) => `- ${pick}`),
    "",
    "Can we talk about it?",
  ].join(LINE_BREAK);
  return {
    href: `${CONTACT_LINK}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(body)}`,
    subject: SUBJECT,
    body,
  };
}
