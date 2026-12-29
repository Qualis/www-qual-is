type Props = {
  text?: string | undefined;
};

export function InBrief({ text }: Props) {
  if (!text) {
    return null;
  }

  return (
    <section
      aria-labelledby="in-brief"
      className="not-prose mx-auto mb-10 mt-6 max-w-[40rem] border-l-4 border-[var(--topic)] pl-5 text-lg leading-relaxed"
    >
      <h2 id="in-brief" className="topic-heading text-xl font-bold">
        In brief
      </h2>
      <p className="mt-1">{text}</p>
    </section>
  );
}
