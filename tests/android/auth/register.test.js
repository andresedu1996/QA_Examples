const { expect } = require("chai");

const buildAndroidDriver = require("../../../utils/appium");
const RegisterPage = require("../../../pages/android/RegisterPage");
const {
    saveFailureScreenshot,
    closeAndroidDriver
} = require("../../../utils/mobileTestUtils");

describe("Android Registration", function () {
    let driver;
    let registerPage;

    this.timeout(90000);

    before(async function () {
        driver = await buildAndroidDriver();
        registerPage = new RegisterPage(driver);
    });

    afterEach(async function () {
        if (this.currentTest.state === "failed") {
            await saveFailureScreenshot(driver, this.currentTest.fullTitle());
        }
    });

    after(async function () {
        await closeAndroidDriver(driver);
    });

    it("should register a new user using email and password", async function () {
        const email = `androidUser${Date.now()}@example.com`;
        const password = "password123";

        await registerPage.open();

        const registered = await registerPage.register(email, password);

        expect(registered).to.equal(true);
    });
});
