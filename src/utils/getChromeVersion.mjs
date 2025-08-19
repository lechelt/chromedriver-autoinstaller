import {execSync} from "child_process";

export const getChromeVersion = () => {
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