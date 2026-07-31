const { expect } = require("chai");

const buildAndroidDriver =
    require("../../../utils/appium");

const LoginPage =
    require("../../../pages/android/LoginPage");

const ChatPage =
    require("../../../pages/android/ChatPage");

const {
    saveFailureScreenshot,
    closeAndroidDriver
} = require("../../../utils/mobileTestUtils");

describe("Android New Chat", function () {
    let driver;
    let chatPage;

    this.timeout(120000);

    before(async function () {
        driver =
            await buildAndroidDriver();

        chatPage =
            new ChatPage(driver);

        /*
         * noReset may reopen the app:
         * - already logged in
         * - in an existing conversation
         * - with the New DM modal open
         */
        const dashboardReady =
            await chatPage.returnToDashboard();

        /*
         * Only run Login when the dashboard could
         * not be reached from the existing session.
         */
        if (!dashboardReady) {
            const loginPage =
                new LoginPage(driver);

            await loginPage.login();

            await chatPage.waitForDashboard();
        }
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
        "should create a new DM and send messages",
        async function () {
            /*
             * Use a unique name so the test does not
             * accidentally open an older chat row.
             */
            const contactName =
                `QA Automation`;

            const assessmentMessage =
                "Hey user! This is done for assessment";

            const followUpMessage =
                "This is a second Android automation message.";

            await chatPage.openNewChat();

            /*
             * This creates the contact, opens the
             * new row, and sends the first message.
             */
            const created =
                await chatPage.createNewChat(
                    contactName,
                    assessmentMessage
                );

            const followUpSent =
                await chatPage.sendMessage(
                    followUpMessage
                );

            expect(
                created,
                "The Android DM should be created"
            ).to.equal(true);

            expect(
                followUpSent,
                "The second Android message should be sent"
            ).to.equal(true);
        }
    );
});