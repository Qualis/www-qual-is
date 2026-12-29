import { ISearchEngines } from "@/domain/gateways/ISearchEngines";
import { IWebsite } from "@/domain/gateways/IWebsite";

type PageWords = ReadonlyMap<string, string | null>;

async function readPages(
  website: IWebsite,
  urls: Iterable<string>
): Promise<PageWords> {
  return new Map(
    await Promise.all(
      [...new Set(urls)].map(
        async (url) => [url, await website.getPageWords(url)] as const
      )
    )
  );
}

export class AnnounceChangedPagesUseCase {
  constructor(
    private readonly liveSite: IWebsite,
    private readonly newVersion: IWebsite,
    private readonly searchEngines: ISearchEngines,
    private readonly pause: () => Promise<void>,
    private readonly report: (message: string) => void
  ) {}

  async execute(): Promise<void> {
    const livePages = await this.retry(async () =>
      readPages(this.liveSite, await this.liveSite.getPageUrls())
    );
    const newPages = await this.retry(async () =>
      readPages(this.newVersion, [
        ...livePages.keys(),
        ...(await this.newVersion.getPageUrls()),
      ])
    );
    const changedUrls = [...newPages.keys()].filter(
      (url) => newPages.get(url) !== livePages.get(url)
    );

    if (changedUrls.length === 0) {
      this.report("No page changed.");
      return;
    }

    this.report(
      ["Waiting for these pages to go live:", ...changedUrls].join("\n")
    );
    await this.waitUntilLive(changedUrls, newPages);
    await this.searchEngines.announce(changedUrls);
    this.report("Announced.");
  }

  private async waitUntilLive(
    changedUrls: string[],
    newPages: PageWords
  ): Promise<void> {
    while (!(await this.retry(() => this.areLive(changedUrls, newPages)))) {
      await this.pause();
    }
  }

  private async areLive(
    changedUrls: string[],
    newPages: PageWords
  ): Promise<boolean> {
    const livePages = await readPages(this.liveSite, changedUrls);
    return changedUrls.every((url) => livePages.get(url) === newPages.get(url));
  }

  private async retry<T>(read: () => Promise<T>): Promise<T> {
    try {
      return await read();
    } catch (error) {
      this.report(`Trying again soon. ${error}`);
      await this.pause();
      return this.retry(read);
    }
  }
}
