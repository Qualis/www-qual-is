import Image from "next/image";

type LogoStyle = React.CSSProperties & Record<"--share", string>;

interface Company {
  readonly name: string;
  readonly logo: string;
  readonly width: number;
  readonly height: number;
}

const COMPANIES: readonly Company[] = [
  { name: "Loc8", logo: "loc8", width: 150, height: 50 },
  { name: "Smartpath", logo: "smartpath", width: 150, height: 41 },
  { name: "Qualis", logo: "qualis", width: 76, height: 76 },
  { name: "Sensis", logo: "sensis", width: 135, height: 46 },
  { name: "Aconex", logo: "aconex", width: 165, height: 26 },
  { name: "MYOB", logo: "myob", width: 120, height: 45 },
  { name: "Aglet", logo: "aglet", width: 165, height: 33 },
  { name: "Onlife", logo: "onlife", width: 165, height: 34 },
  { name: "Atlassian", logo: "atlassian", width: 180, height: 29 },
];

const WIDEST = Math.max(...COMPANIES.map(({ width }) => width));

export function Companies() {
  return (
    <section
      aria-labelledby="companies"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8"
    >
      <h2
        id="companies"
        className="mb-10 text-center text-lg font-semibold text-accent-3 dark:text-accent-1 md:mb-14"
      >
        Companies I&apos;ve worked for and with
      </h2>
      <ul className="grid grid-cols-3 items-center justify-items-center gap-x-6 gap-y-12 md:gap-y-14 lg:flex lg:flex-wrap lg:justify-center">
        {COMPANIES.map(({ name, logo, width, height }) => (
          <li key={name} className="flex w-full justify-center lg:w-[18%]">
            <Image
              src={`/assets/companies/${logo}.svg`}
              alt={name}
              width={width}
              height={height}
              unoptimized
              style={{ "--share": `${(width / WIDEST) * 100}%` } as LogoStyle}
              className="opacity-50 max-lg:w-[var(--share)] dark:invert"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
