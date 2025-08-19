require("dotenv").config();
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const https = require("https");
const unzipper = require("unzipper");

const DEFAULT_DIR = path.resolve(__dirname, "drivers");

// 1. Chrome-Version ermitteln
function getChromeVersion() {
    try {
        if (process.platform === "win32") {
            const output = execSync(
                'reg query "HKEY_CURRENT_USER\\Software\\Google\\Chrome\\BLBeacon" /v version'
            ).toString();
            return output.match(/(\d+\.\d+\.\d+\.\d+)/)[0];
        } else if (process.platform === "darwin") {
            const output = execSync(
                '/Applications/Google\\ Chrome.app/Contents/MacOS/Google\\ Chrome --version'
            ).toString();
            return output.match(/(\d+\.\d+\.\d+\.\d+)/)[0];
        } else {
            const output = execSync("google-chrome --version || chromium-browser --version").toString();
            return output.match(/(\d+\.\d+\.\d+\.\d+)/)[0];
        }
    } catch (e) {
        console.error("❌ Chrome Version konnte nicht ermittelt werden");
        return null;
    }
}

// 2. Platform bestimmen
function getPlatform() {
    if (process.platform === "win32") return "win64";
    if (process.platform === "linux") return "linux64";
    if (process.platform === "darwin") {
        return process.arch === "arm64" ? "mac-arm64" : "mac-x64";
    }
    throw new Error(`Unsupported platform: ${process.platform}`);
}

// 3. JSON laden
function fetchJson(url) {
    return new Promise((resolve, reject) => {
        https
            .get(url, (res) => {
                let data = "";
                res.on("data", (chunk) => (data += chunk));
                res.on("end", () => {
                    try {
                        resolve(JSON.parse(data));
                    } catch (err) {
                        reject(err);
                    }
                });
            })
            .on("error", reject);
    });
}

// 4. Datei herunterladen und entpacken
async function downloadAndExtract(url, targetDir) {
    if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
    }
    const zipPath = path.join(targetDir, "chromedriver.zip");

    return new Promise((resolve, reject) => {
        https.get(url, (res) => {
            if (res.statusCode !== 200) {
                return reject(new Error(`Download fehlgeschlagen: ${res.statusCode}`));
            }
            const file = fs.createWriteStream(zipPath);
            res.pipe(file);
            file.on("finish", () => {
                file.close(async () => {
                    console.log("✅ ZIP geladen, entpacke...");
                    fs.createReadStream(zipPath)
                        .pipe(unzipper.Extract({ path: targetDir }))
                        .on("close", () => {
                            fs.unlinkSync(zipPath);
                            const driverPath = path.join(
                                targetDir,
                                "chromedriver-" + getPlatform(),
                                process.platform === "win32" ? "chromedriver.exe" : "chromedriver"
                            );
                            resolve(driverPath);
                        });
                });
            });
        }).on("error", reject);
    });
}

// 5. Hauptfunktion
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
