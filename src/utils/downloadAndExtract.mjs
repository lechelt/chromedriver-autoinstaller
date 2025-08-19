import fs from "fs";
import unzipper from "unzipper";
import path from "path";
import https from "https";
import {getPlatform} from "./getPlatform.mjs";

export const downloadAndExtract = async (url, targetDir) => {
    if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, {recursive: true});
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
                        .pipe(unzipper.Extract({path: targetDir}))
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