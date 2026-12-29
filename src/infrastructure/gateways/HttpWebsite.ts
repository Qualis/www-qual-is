import { IWebsite } from "@/domain/gateways/IWebsite";
import { getIndexedWords } from "@/lib/indexedWords";

const SITEMAP_URLS = /(?<=<loc>)[^<]+/g;
const STATUSES_OF_MISSING_PAGES = [301, 302, 303, 307, 308, 404, 410];

export class HttpWebsite implements IWebsite {
  constructor(private readonly origin: string) {}

  async getPageUrls(): Promise<string[]> {
    const address = this.getAddress("/sitemap.xml");
    const urls = (await this.read(address))?.match(SITEMAP_URLS);
    if (!urls) {
      throw new Error(`${address} lists no pages`);
    }
    return urls;
  }

  async getPageWords(url: string): Promise<string | null> {
    const html = await this.read(this.getAddress(new URL(url).pathname));
    return html === null ? null : getIndexedWords(html);
  }

  private getAddress(path: string): string {
    return new URL(path, this.origin).href;
  }

  private async read(address: string): Promise<string | null> {
    const response = await fetch(address, { redirect: "manual" }).catch(
      (cause) => {
        throw new Error(`${address} cannot be reached`, { cause });
      }
    );
    if (STATUSES_OF_MISSING_PAGES.includes(response.status)) {
      return null;
    }
    if (!response.ok) {
      throw new Error(`${address} answered ${response.status}`);
    }
    return response.text();
  }
}
