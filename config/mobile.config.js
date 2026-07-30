const path = require("path");

const apkPath = process.env.FURGECHAT_APK ||
    path.resolve(__dirname, "../Assets/furgechat.apk");

const deviceId = process.env.ANDROID_UDID || "emulator-5554";

module.exports = {
    hostname: "127.0.0.1",
    port: 4723,
    path: "/",
    logLevel: "info",

    capabilities: {
        platformName: "Android",
        "appium:automationName": "UiAutomator2",
        "appium:deviceName": deviceId,
        "appium:udid": deviceId,
        "appium:app": apkPath,
        "appium:autoGrantPermissions": true,
        "appium:noReset": false,
        "appium:fullReset": false,
        "appium:newCommandTimeout": 120,
        "appium:disableWindowAnimation": true,
        "appium:appWaitActivity": "*"
    }
};
