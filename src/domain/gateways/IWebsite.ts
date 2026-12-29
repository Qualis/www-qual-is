export interface IWebsite {
  getPageUrls(): Promise<string[]>;
  getPageWords(url: string): Promise<string | null>;
}
