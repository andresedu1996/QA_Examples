const buildAndroidDriver =
    require("../../../utils/appium");

const LoginPage =
    require("../../../pages/android/LoginPage");

const {
    dumpAndroidUi
} = require(
    "../../../utils/dumpAndroidUi"
);

const {
    closeAndroidDriver
} = require(
    "../../../utils/mobileTestUtils"
);

describe("Inspect Android New Chat UI", function () {
    let driver;

    this.timeout(120000);

    before(async function () {
        driver =
            await buildAndroidDriver();
    });

    after(async function () {
        if (driver) {
            await closeAndroidDriver(driver);
        }
    });

    it(
        "should capture the dashboard and New DM modal elements",
        async function () {
            const loginPage =
                new LoginPage(driver);

            await loginPage.login(
                "admin",
                "password123"
            );

            await dumpAndroidUi(
                driver,
                "01-dashboard"
            );

            console.log(
                "\nTap the lower-right New Chat widget manually now."
            );

            await driver.pause(15000);

            await dumpAndroidUi(
                driver,
                "02-new-dm-modal"
            );

            console.log(
                "\nTap one contact manually now."
            );

            await driver.pause(15000);

            await dumpAndroidUi(
                driver,
                "03-conversation"
            );
        }
    );
});