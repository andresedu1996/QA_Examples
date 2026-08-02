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

/*
 * Registration-only is the default.
 *
 * Set VERIFY_REGISTERED_LOGIN=true only when
 * testing whether the app supports login using
 * newly registered email accounts.
 */
const verifyRegisteredLogin =
    process.env.VERIFY_REGISTERED_LOGIN ===
    "true";

// Default coverage verifies registration submission; optional coverage checks
// whether the backend also accepts new accounts on the Login screen.
describe("Android Registration", function () {
    let driver;
    let registerPage;
    let loginPage;

    this.timeout(240000);

    // Only construct LoginPage when the optional integration check is enabled.
    before(async function () {
        driver =
            await buildAndroidDriver();

        registerPage =
            new RegisterPage(driver);

        if (verifyRegisteredLogin) {
            loginPage =
                new LoginPage(driver);
        }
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
        "should register a new account using email and password",
        async function () {
            // A timestamped address keeps repeated device runs independent.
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
             * Optional integration verification.
             *
             * This is disabled by default because the
             * Login screen advertises fixed admin credentials.
             */
            if (verifyRegisteredLogin) {
                const loginScreenReady =
                    await registerPage
                        .isLoginScreenDisplayed(
                            10000
                        );

                expect(
                    loginScreenReady,
                    "The app must return to Login before " +
                    "the new account can be tested"
                ).to.equal(true);

                /*
                 * Use the normal login method with explicit
                 * credentials. Do not depend on a separate
                 * loginWithNewAccount method.
                 */
                const loggedIn =
                    await loginPage.login(
                        email,
                        password
                    );

                expect(
                    loggedIn,
                    "The newly registered account should login"
                ).to.equal(true);

                console.log(
                    `New account login verified: ${email}`
                );
            } else {
                console.log(
                    "New-account login verification was skipped"
                );
            }
        }
    );
});
