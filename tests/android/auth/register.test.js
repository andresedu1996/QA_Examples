const { expect } = require("chai");

const buildAndroidDriver =
    require("../../../utils/appium");

const RegisterPage =
    require(
        "../../../pages/android/RegisterPage"
    );

const LoginPage =
    require(
        "../../../pages/android/LoginPage"
    );

const {
    saveFailureScreenshot,
    closeAndroidDriver
} = require(
    "../../../utils/mobileTestUtils"
);

describe("Android Registration", function () {
    let driver;
    let registerPage;
    let loginPage;

    this.timeout(120000);

    before(async function () {
        driver =
            await buildAndroidDriver();

        registerPage =
            new RegisterPage(driver);

        loginPage =
            new LoginPage(driver);
    });

    afterEach(async function () {
        if (
            this.currentTest.state ===
                "failed" &&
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
            await closeAndroidDriver(
                driver
            );
        }
    });

    it(
        "should register a new account and login with it",
        async function () {
            const email =
                `androiduser${Date.now()}@example.com`;

            const password =
                "password123";

            console.log(
                `Creating Android account: ${email}`
            );

            await registerPage.open();

            const registrationSubmitted =
                await registerPage.register(
                    email,
                    password
                );

            expect(
                registrationSubmitted,
                "The registration should be submitted"
            ).to.equal(true);

            /*
             * The same Appium session is used so the
             * registered account remains available.
             */
            const loggedIn =
                await loginPage
                    .loginWithNewAccount(
                        email,
                        password
                    );

            expect(
                loggedIn,
                "The newly registered account should login successfully"
            ).to.equal(true);

            console.log(
                `New Android account verified successfully: ${email}`
            );
        }
    );
});