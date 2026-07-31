const fs = require("fs");
const path = require("path");
const readline = require("readline");

const buildAndroidDriver =
    require("../utils/appium");

const {
    closeAndroidDriver
} = require("../utils/mobileTestUtils");

const outputDirectory =
    path.resolve(
        "artifacts",
        "android-login-ui"
    );

fs.mkdirSync(outputDirectory, {
    recursive: true
});

function waitForEnter(message) {
    const terminal =
        readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });

    return new Promise(resolve => {
        terminal.question(
            `\n${message}\nPress ENTER when ready... `,
            () => {
                terminal.close();
                resolve();
            }
        );
    });
}

async function capture(
    driver,
    fileName
) {
    const screenshotPath =
        path.join(
            outputDirectory,
            `${fileName}.png`
        );

    const xmlPath =
        path.join(
            outputDirectory,
            `${fileName}.xml`
        );

    await driver.saveScreenshot(
        screenshotPath
    );

    const source =
        await driver.getPageSource();

    fs.writeFileSync(
        xmlPath,
        source,
        "utf8"
    );

    console.log(
        `Saved screenshot: ${screenshotPath}`
    );

    console.log(
        `Saved XML: ${xmlPath}`
    );
}

async function run() {
    let driver;

    try {
        driver =
            await buildAndroidDriver();

        await waitForEnter(
            "Manually place the app on the Login screen. " +
            "Make sure the username, password, and Login button are visible. " +
            "Hide the keyboard before pressing ENTER."
        );

        await capture(
            driver,
            "01-login-ready"
        );

        await waitForEnter(
            "Tap the Login button manually once. " +
            "Wait approximately two seconds, then press ENTER."
        );

        await capture(
            driver,
            "02-after-login-click"
        );

        console.log(
            "\nLogin UI captured successfully."
        );
    } catch (error) {
        console.error(
            "\nLogin capture failed:"
        );

        console.error(error);

        process.exitCode = 1;
    } finally {
        if (driver) {
            try {
                await closeAndroidDriver(
                    driver
                );
            } catch (_) {
                try {
                    await driver.deleteSession();
                } catch (_) {}
            }
        }

        console.log(
            `\nFiles are located at:\n${outputDirectory}`
        );
    }
}

run();