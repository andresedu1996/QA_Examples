const fs = require("fs");
const path = require("path");

function safeName(value) {
    return String(value)
        .replace(/[^a-z0-9-_]+/gi, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase();
}

async function saveFailureScreenshot(driver, testTitle) {
    if (!driver) return;

    const directory = path.resolve(__dirname, "../screenshots/android");
    fs.mkdirSync(directory, { recursive: true });

    const filePath = path.join(
        directory,
        `${safeName(testTitle)}-${Date.now()}.png`
    );

    try {
        await driver.saveScreenshot(filePath);
        console.log(`Failure screenshot: ${filePath}`);
    } catch (error) {
        console.warn("Could not save failure screenshot:", error.message);
    }
}

async function closeAndroidDriver(driver) {
    if (!driver) return;

    try {
        await driver.deleteSession();
    } catch (error) {
        console.warn("Could not close Appium session:", error.message);
    }
}

module.exports = {
    saveFailureScreenshot,
    closeAndroidDriver
};
