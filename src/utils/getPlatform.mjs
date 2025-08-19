export const getPlatform = () => {
    if (process.platform === "win32") return "win64";
    if (process.platform === "linux") return "linux64";
    if (process.platform === "darwin") {
        return process.arch === "arm64" ? "mac-arm64" : "mac-x64";
    }
    throw new Error(`Unsupported platform: ${process.platform}`);
}