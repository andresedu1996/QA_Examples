const { expect } = require("chai");

const buildAndroidDriver =
    require("../../../utils/appium");

const LoginPage =
    require(
        "../../../pages/android/LoginPage"
    );

const ChatPage =
    require(
        "../../../pages/android/ChatPage"
    );

const {
    saveFailureScreenshot,
    closeAndroidDriver
} = require(
    "../../../utils/mobileTestUtils"
);

// End-to-end DM scenario that is resilient to the state retained by noReset.
describe("Android New Chat", function () {
    let driver;
    let chatPage;

    this.timeout(240000);

    before(async function () {
        driver =
            await buildAndroidDriver();

        chatPage =
            new ChatPage(driver);

        /*
         * noReset may reopen the application:
         *
         * - already logged in;
         * - inside an existing conversation;
         * - with the New DM modal open;
         * - on the Login screen.
         */
        const dashboardReady =
            await chatPage.returnToDashboard();

        /*
         * Only perform Login when the dashboard
         * could not be reached from the current state.
         */
        if (!dashboardReady) {
            const loginPage =
                new LoginPage(driver);

            await loginPage.login(
                "admin",
                "password123"
            );

            await chatPage.waitForDashboard();
        }
    });

    // Capture the visual state before Appium is closed when an action fails.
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
            await closeAndroidDriver(
                driver
            );
        }
    });

    it(
        // The first message is sent by createNewChat; sendMessage exercises the
        // composer again after the conversation is open.
        "should create a new DM and send messages",
        async function () {
            /*
             * Use a unique short contact name so
             * the test cannot accidentally select
             * an older chat row.
             */
            const contactName =
                `QA Test`;

            const assessmentMessage =
                "Hey user! This is done for assessment";

            const followUpMessage =
                "This is a second Android automation message.";

            await chatPage.openNewChat();

            /*
             * createNewChat():
             *
             * 1. Creates the contact.
             * 2. Opens the new chat row.
             * 3. Sends the assessment message.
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
