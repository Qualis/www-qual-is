import { AnnounceChangedPagesUseCase } from "@/application/use-cases/AnnounceChangedPages";
import { HttpWebsite } from "@/infrastructure/gateways/HttpWebsite";
import { IndexNowSearchEngines } from "@/infrastructure/gateways/IndexNowSearchEngines";

const LIVE_SITE_HOST = "www.qual.is";
const NEW_VERSION_ORIGIN = "http://localhost:3000";
const PUBLISHED_INDEXNOW_KEY = "1162101b40c25cf7277f008bf9555b77";
const MILLISECONDS_BETWEEN_CHECKS = 15_000;

new AnnounceChangedPagesUseCase(
  new HttpWebsite(`https://${LIVE_SITE_HOST}`),
  new HttpWebsite(NEW_VERSION_ORIGIN),
  new IndexNowSearchEngines(LIVE_SITE_HOST, PUBLISHED_INDEXNOW_KEY),
  () =>
    new Promise((resolve) => setTimeout(resolve, MILLISECONDS_BETWEEN_CHECKS)),
  (message) => process.stdout.write(`${message}\n`)
).execute();
