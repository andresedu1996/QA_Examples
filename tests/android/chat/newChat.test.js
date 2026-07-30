const { expect } = require("chai");

const buildAndroidDriver = require("../../../utils/appium");
const LoginPage = require("../../../pages/android/LoginPage");
const ChatPage = require("../../../pages/android/ChatPage");
const testData = require("../../../utils/mobileTestData");
const {
    saveFailureScreenshot,
    closeAndroidDriver
} = require("../../../utils/mobileTestUtils");

describe("Android New Chat", function () {
    let driver;
    let chatPage;

    this.timeout(120000);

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

    it("should create a new chat and send messages", async function () {
        await chatPage.openNewChat();

        const created = await chatPage.createNewChat(
            testData.recipient,
            testData.messages.assessment
        );

        const followUpSent = await chatPage.sendMessage(
            testData.messages.followUp
        );

        expect(created).to.equal(true);
        expect(followUpSent).to.equal(true);
    });
});
