type Props = {
  children: string;
};

function keepHyphenatedWordsWhole(title: string) {
  return title.split(/(\S+-\S+)/).map((words, index) =>
    index % 2 === 1 ? (
      <span key={index} className="whitespace-nowrap">
        {words}
      </span>
    ) : (
      words
    )
  );
}

export function PostTitle({ children }: Props) {
  return (
    <h1 className="text-balance break-words pl-5 pr-4 text-[1.75rem] font-bold leading-[1.1] tracking-tight md:pl-8 md:text-4xl md:leading-[1.1] lg:text-[2.75rem] lg:leading-[1.1]">
      {keepHyphenatedWordsWhole(children)}
    </h1>
  );
}
