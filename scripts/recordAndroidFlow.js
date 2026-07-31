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
        "android-manual-flow"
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

async function captureScreen(
    driver,
    fileName
) {
    const screenshotPath =
        path.join(
            outputDirectory,
            `${fileName}.png`
        );

    const sourcePath =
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
        sourcePath,
        source,
        "utf8"
    );

    console.log(
        `Saved: ${screenshotPath}`
    );

    console.log(
        `Saved: ${sourcePath}`
    );
}

async function run() {
    let driver;

    try {
        console.log(
            "Opening Android app..."
        );

        driver =
            await buildAndroidDriver();

        console.log(
            "Android app opened."
        );

        await waitForEnter(
            "Place the app on the All Messages Dashboard."
        );

        await captureScreen(
            driver,
            "01-dashboard"
        );

        await waitForEnter(
            "Tap the lower-right chat widget. " +
            "Wait until the Start New DM modal opens."
        );

        await captureScreen(
            driver,
            "02-new-dm-modal"
        );

        await waitForEnter(
            "Enter a contact name, but DO NOT press Create yet."
        );

        await captureScreen(
            driver,
            "03-new-dm-filled"
        );

        await waitForEnter(
            "Press Create. Wait until the dashboard returns " +
            "and the new chat row appears."
        );

        await captureScreen(
            driver,
            "04-dm-created-dashboard"
        );

        await waitForEnter(
            "Tap the newly created chat row, such as Test qa. " +
            "Wait until the conversation screen opens."
        );

        await captureScreen(
            driver,
            "05-chat-open"
        );

        await waitForEnter(
            "Tap the message composer so it is focused. " +
            "Do not type the message yet."
        );

        await captureScreen(
            driver,
            "06-composer-focused"
        );

        await waitForEnter(
            'Type and send: "Hey user! This is done for assessment". ' +
            "Wait until the message appears in the conversation."
        );

        await captureScreen(
            driver,
            "07-message-sent"
        );

        console.log(
            "\nAndroid New Chat flow captured successfully."
        );
    } catch (error) {
        console.error(
            "\nManual capture failed:"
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
            `\nFiles saved under:\n${outputDirectory}`
        );
    }
}

run();