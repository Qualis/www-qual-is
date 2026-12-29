import cn from "classnames";
import Image from "next/image";

const LINES = [
  "Sean Van Osselaer",
  "is a fractional CTO",
  "connecting the dots",
  "between code, people",
  "and strategy",
];

export function Statement() {
  return (
    <div className="[container-type:inline-size]">
      <div className="relative isolate flex flex-col justify-center overflow-hidden border-b-[12px] border-highlight bg-quiet pb-8 pt-[46cqw] text-accent-3 [print-color-adjust:exact] dark:bg-quiet-dark dark:text-accent-1 md:min-h-[46cqw] md:py-[2.5cqw]">
        <div className="absolute right-0 top-0 -z-10 aspect-square w-[80cqw] rounded-full bg-highlight dark:bg-primary md:h-full md:w-auto">
          <Image
            src="/assets/blog/authors/svo.png"
            alt="Sean Van Osselaer (SVO)"
            width={800}
            height={800}
            sizes="(min-width: 768px) 20rem, 40vw"
            priority
            className="absolute right-[8.2%] top-[8.2%] h-[44%] w-[44%] rounded-full"
          />
        </div>
        <span className="mb-4 self-start bg-highlight py-1.5 pl-5 pr-6 text-lg font-bold leading-snug text-accent-3 md:mb-[1.6cqw] md:pl-8 md:pr-9 md:text-xl">
          About
        </span>
        <h1 className="pl-5 text-[7.9cqw] font-bold leading-[1.1] tracking-tight md:pl-8 md:text-[6.4cqw]">
          {LINES.map((line, index) => (
            <span
              key={line}
              className={cn("block", { "pl-[0.75em]": index % 2 === 1 })}
            >
              {line}{" "}
            </span>
          ))}
        </h1>
      </div>
    </div>
  );
}
