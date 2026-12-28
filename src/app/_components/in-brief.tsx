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
      className="not-prose mx-auto mb-10 mt-6 max-w-[40rem] border-l-4 border-primary pl-5 text-lg leading-relaxed dark:border-primary-dark"
    >
      <h2
        id="in-brief"
        className="font-bold text-primary dark:text-primary-dark"
      >
        In brief
      </h2>
      <p className="mt-1">{text}</p>
    </section>
  );
}
