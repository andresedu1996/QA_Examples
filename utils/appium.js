const fs = require("fs");
const { remote } = require("webdriverio");
const config = require("../config/mobile.config");

/**
 * Create the Appium/WebdriverIO Android session defined in mobile.config.
 * Validating the APK first turns a cryptic Appium startup failure into an
 * actionable local setup error.
 */
async function buildAndroidDriver() {
    const apkPath = config.capabilities["appium:app"];

    if (!fs.existsSync(apkPath)) {
        throw new Error(
            `APK not found at: ${apkPath}\n` +
            "Place furgechat.apk inside Assets/ or set the FURGECHAT_APK environment variable."
        );
    }

    return remote(config);
}

module.exports = buildAndroidDriver;
