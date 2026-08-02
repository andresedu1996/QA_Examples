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

describe("Android Login", function () {
    let driver;
    let loginPage;

    this.timeout(240000);

    before(async function () {
        driver =
            await buildAndroidDriver();

        loginPage =
            new LoginPage(driver);
    });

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