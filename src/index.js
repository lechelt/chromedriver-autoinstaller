import path from "path";
import { fileURLToPath } from 'url';
import {getChromeVersion} from "./utils/getChromeVersion.mjs";
import {fetchJson} from "./utils/fetchJson.mjs";
import {getPlatform} from "./utils/getPlatform.mjs";
import {downloadAndExtract} from "./utils/downloadAndExtract.mjs";
import dotenv from "dotenv";

dotenv.config();
const __filename = fileURLToPath(import.meta.url); // get the resolved path to the file
const __dirname = path.dirname(__filename); // get the name of the directory
const DEFAULT_DIR = path.resolve(__dirname, "drivers");

(async () => {
    const targetDir = process.env.CHROMEDRIVER_DIR || DEFAULT_DIR;
    const chromeVersion = getChromeVersion();
    if (!chromeVersion) return;

    const major = chromeVersion.split(".")[0];
    console.log(`🌍 Lokale Chrome-Version: ${chromeVersion} (Major: ${major})`);

    // API mit allen bekannten Versionen inkl. Download-Links
    const releases = await fetchJson(
        "https://googlechromelabs.github.io/chrome-for-testing/known-good-versions-with-downloads.json"
    );

    // passende Version suchen (gleiche Major wie lokal installiert)
    const versionInfo = releases.versions.find((v) =>
        v.version.startsWith(major + ".")
    );
    if (!versionInfo) {
        console.error(`❌ Keine passende ChromeDriver-Version für Chrome ${major} gefunden`);
        return;
    }

    const platform = getPlatform();
    const download = versionInfo.downloads.chromedriver.find(
        (d) => d.platform === platform
    );
    if (!download) {
        console.error(`❌ Keine ChromeDriver-Downloads für ${platform} gefunden`);
        return;
    }

    console.log(`📦 Verwende ChromeDriver-Version: ${versionInfo.version}`);
    console.log(`📥 Lade von: ${download.url}`);

    const driverPath = await downloadAndExtract(download.url, targetDir);

    console.log(`🚀 Fertig! Chromedriver installiert in: ${driverPath}`);
})();
