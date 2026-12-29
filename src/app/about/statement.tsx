import Image from "next/image";

const LINES = [
  "Sean Van Osselaer",
  "(SVO) is a fractional",
  "CTO connecting the",
  "dots between code,",
  "people and strategy",
];

export function Statement() {
  return (
    <div className="statement [container-type:inline-size]">
      <div className="statement-front relative isolate flex flex-col justify-center pt-[54cqw] text-accent-3 dark:text-accent-1 md:min-h-[44cqw] md:pt-0">
        <div className="absolute right-0 top-0 -z-10 aspect-square w-[80cqw] md:h-full md:w-auto">
          <div className="statement-circle absolute inset-0 rounded-full bg-accent-2 [print-color-adjust:exact] dark:bg-primary" />
          <Image
            src="/assets/blog/authors/svo.png"
            alt="Sean Van Osselaer (SVO)"
            width={800}
            height={800}
            sizes="(min-width: 768px) 20rem, 46vw"
            priority
            className="absolute right-[6.3%] top-[6.3%] h-[57.2%] w-[57.2%] rounded-full"
          />
        </div>
        <h1 className="text-[8.6cqw] font-bold leading-[1.1] tracking-tight md:text-[6.6cqw]">
          {LINES.map((line) => (
            <span key={line} className="block">
              {line}{" "}
            </span>
          ))}
        </h1>
      </div>
    </div>
  );
}
