const { expect } = require("chai");

const buildAndroidDriver = require("../../../utils/appium");
const LoginPage = require("../../../pages/android/LoginPage");
const ChatPage = require("../../../pages/android/ChatPage");
const testData = require("../../../utils/mobileTestData");
const {
    saveFailureScreenshot,
    closeAndroidDriver
} = require("../../../utils/mobileTestUtils");

// Authenticated smoke test for parsing dashboard chat rows on Android.
describe("Android Chats", function () {
    let driver;
    let chatPage;

    this.timeout(90000);

    // Log in before creating ChatPage: the dashboard is behind authentication.
    before(async function () {
        driver = await buildAndroidDriver();

        const loginPage = new LoginPage(driver);
        await loginPage.login(
            testData.admin.username,
            testData.admin.password
        );

        chatPage = new ChatPage(driver);
    });

    afterEach(async function () {
        if (this.currentTest.state === "failed") {
            await saveFailureScreenshot(driver, this.currentTest.fullTitle());
        }
    });

    after(async function () {
        await closeAndroidDriver(driver);
    });

    // Expect at least one row because the fixed admin account has seeded chats.
    it("should print all visible chats on All Messages Dashboard", async function () {
        await chatPage.openChats();

        const visibleChats = await chatPage.getVisibleChats();

        expect(visibleChats).to.be.an("array");
        expect(visibleChats.length).to.be.greaterThan(0);
    });
});
