export const SITE_AUTHOR = {
  name: "Sean Van Osselaer",
  initials: "SVO",
  nameWithInitials: "Sean Van Osselaer (SVO)",
  url: "https://www.qual.is/about",
  bio: "Fractional CTO specializing in AI-driven development, scalable architecture, and building high-performing engineering teams.",
};

export function findSiteAuthor(name: string) {
  return [SITE_AUTHOR.initials, SITE_AUTHOR.name].includes(name)
    ? SITE_AUTHOR
    : null;
}
