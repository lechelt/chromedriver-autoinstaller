require("dotenv").config(); // .env einlesen
const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");

const DEFAULT_CHROMEDRIVER_DIR = path.join(__dirname,  "./drivers");
const DEFAULT_CHROMEDRIVER_VERSION = "latest";

function updateChromedriver() {
    const targetDir = process.env.CHROMEDRIVER_DIR || DEFAULT_CHROMEDRIVER_DIR;
    const version = process.env.CHROMEDRIVER_VERSION || DEFAULT_CHROMEDRIVER_VERSION;

    if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
    }

    const env = {
        ...process.env,
        CHROMEDRIVER_FILEPATH: targetDir,
    };

    console.log(`📥 Load ChromeDriver v${version} to: ${targetDir}`);

    exec(`npm install chromedriver@${version} --no-save`, { env }, (err, stdout, stderr) => {
        if (err) {
            console.error("❌ Fehler beim Installieren:", err);
            return;
        }
        console.log(stdout);
        console.log("✅ Chromedriver erfolgreich installiert!");
    });
}

updateChromedriver();