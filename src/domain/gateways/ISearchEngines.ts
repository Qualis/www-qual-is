export interface ISearchEngines {
  announce(urls: string[]): Promise<void>;
}
