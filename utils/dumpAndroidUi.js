const fs = require("fs");
const path = require("path");

async function getAttributeSafely(element, attribute) {
    try {
        return await element.getAttribute(attribute);
    } catch (_) {
        return "";
    }
}

async function dumpAndroidUi(driver, name) {
    const outputDirectory =
        path.resolve("artifacts", "android-ui");

    fs.mkdirSync(outputDirectory, {
        recursive: true
    });

    const screenshotPath =
        path.join(
            outputDirectory,
            `${name}.png`
        );

    const sourcePath =
        path.join(
            outputDirectory,
            `${name}.xml`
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

    const clickableElements =
        await driver.$$(
            '//*[@clickable="true"]'
        );

    console.log(
        `\n========== ${name} ==========`
    );

    console.log(
        `Clickable elements found: ${clickableElements.length}`
    );

    for (
        let index = 0;
        index < clickableElements.length;
        index++
    ) {
        const element =
            clickableElements[index];

        try {
            if (!(await element.isDisplayed())) {
                continue;
            }

            const elementClass =
                await getAttributeSafely(
                    element,
                    "class"
                );

            const text =
                await getAttributeSafely(
                    element,
                    "text"
                );

            const description =
                await getAttributeSafely(
                    element,
                    "content-desc"
                );

            const resourceId =
                await getAttributeSafely(
                    element,
                    "resource-id"
                );

            const rect =
                await element.getRect();

            console.log(
                [
                    `\nElement ${index + 1}`,
                    `class="${elementClass}"`,
                    `text="${text}"`,
                    `content-desc="${description}"`,
                    `resource-id="${resourceId}"`,
                    `x=${rect.x}`,
                    `y=${rect.y}`,
                    `width=${rect.width}`,
                    `height=${rect.height}`
                ].join("\n")
            );
        } catch (error) {
            console.log(
                `Could not inspect element ${index + 1}: ${error.message}`
            );
        }
    }

    console.log(
        `\nScreenshot saved: ${screenshotPath}`
    );

    console.log(
        `Page source saved: ${sourcePath}`
    );
}

module.exports = {
    dumpAndroidUi
};