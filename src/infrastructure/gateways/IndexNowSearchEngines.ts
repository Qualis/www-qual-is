import { ISearchEngines } from "@/domain/gateways/ISearchEngines";

const INDEXNOW_URL = "https://api.indexnow.org/indexnow";

export class IndexNowSearchEngines implements ISearchEngines {
  constructor(
    private readonly host: string,
    private readonly key: string
  ) {}

  async announce(urls: string[]): Promise<void> {
    const response = await fetch(INDEXNOW_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: this.host, key: this.key, urlList: urls }),
    });
    if (!response.ok) {
      throw new Error(
        `IndexNow answered ${response.status}: ${await response.text()}`
      );
    }
  }
}
