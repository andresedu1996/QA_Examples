const path = require("path");

const apkPath =
    process.env.FURGECHAT_APK ||
    path.resolve(
        __dirname,
        "../Assets/furgechat.apk"
    );

const deviceId =
    process.env.ANDROID_UDID ||
    "emulator-5554";

module.exports = {
    hostname: "127.0.0.1",
    port: 4723,
    path: "/",
    logLevel: "info",

    /*
     * Allow WebdriverIO enough time for Appium
     * to create the Android session.
     */
    connectionRetryTimeout: 180000,
    connectionRetryCount: 1,

    capabilities: {
        platformName: "Android",

        "appium:automationName":
            "UiAutomator2",

        "appium:deviceName":
            deviceId,

        "appium:udid":
            deviceId,

        "appium:app":
            apkPath,

        "appium:appPackage":
            "com.example.native_chat_app",

        "appium:autoGrantPermissions":
            true,

        /*
         * Keep false so each test starts from
         * a clean application state.
         */
        "appium:noReset":
            false,

        "appium:fullReset":
            false,

        /*
         * The previous value was the default
         * 20 seconds. Give ADB up to 2 minutes.
         */
        "appium:adbExecTimeout":
            120000,

        "appium:androidInstallTimeout":
            120000,

        "appium:uiautomator2ServerInstallTimeout":
            120000,

        "appium:uiautomator2ServerLaunchTimeout":
            120000,

        "appium:appWaitDuration":
            60000,

        "appium:newCommandTimeout":
            180,

        "appium:disableWindowAnimation":
            true,

        "appium:appWaitActivity":
            "*"
    }
};