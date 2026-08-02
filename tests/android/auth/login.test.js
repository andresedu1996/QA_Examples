const { expect } = require("chai");

const buildAndroidDriver =
    require("../../../utils/appium");

const LoginPage =
    require("../../../pages/android/LoginPage");

const testData =
    require("../../../utils/mobileTestData");

const {
    saveFailureScreenshot,
    closeAndroidDriver
} = require(
    "../../../utils/mobileTestUtils"
);

// Uses the stable administrator account supplied by mobileTestData.
describe("Android Login", function () {
    let driver;
    let loginPage;

    this.timeout(240000);

    // Start Appium once for the suite and inject its driver into the page object.
    before(async function () {
        driver =
            await buildAndroidDriver();

        loginPage =
            new LoginPage(driver);
    });

    // Preserve a screenshot whenever a device-only issue prevents diagnosis.
    afterEach(async function () {
        if (
            this.currentTest.state === "failed" &&
            driver
        ) {
            await saveFailureScreenshot(
                driver,
                this.currentTest.fullTitle()
            );
        }
    });

    after(async function () {
        if (driver) {
            await closeAndroidDriver(driver);
        }
    });

    // The page object waits for the dashboard, making this a real auth check.
    it(
        "should login using the fixed admin credentials",
        async function () {
            const loggedIn =
                await loginPage.login(
                    testData.admin.username,
                    testData.admin.password
                );

            expect(loggedIn)
                .to.equal(true);
        }
    );
});
