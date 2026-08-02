const { By, until } = require("selenium-webdriver");

/**
 * Selenium page object for the web chat experience.
 *
 * Keep selectors here rather than in tests so UI changes require one update.
 * Public methods model complete user actions and wait for their stable result.
 */
class ChatPage {

    /**
     * @param {import("selenium-webdriver").WebDriver} driver - Active browser session.
     */
    constructor(driver) {

        this.driver = driver;

        // Direct routes used to keep each workflow independent of prior tests.
        this.chatsUrl =
            "https://server.peafowl-eagle.ts.net/furgechat/chats";

        this.newChatUrl =
            "https://server.peafowl-eagle.ts.net/furgechat/new-chat";

        // Navigation elements retained for tests that navigate via the UI.
        this.chatsTab = By.id("nav-chats");
        this.newChatNav = By.id("nav-new-chat");

        // A chat item contains the rendered name and most recent preview.
        this.chatItems = By.css(".chat-item");

        // Fields and action used by the new-chat form.
        this.recipientInput = By.css("input[name='recipient']");
        this.messageInput = By.css("textarea[name='message']");
        this.createChatButton = By.id("create-chat-btn");

        // A second confirmation is required after submitting the form.
        this.confirmButton = By.id("confirm-modal-btn");
    }


    /** Navigate to Chats and wait for the list to render. */
    async openChats() {

        await this.driver.get(this.chatsUrl);

        await this.driver.wait(
            until.elementLocated(this.chatItems),
            10000
        );

    }


    /**
     * Return text for currently displayed chat cards. Hidden cards are ignored
     * because they are not part of the user's visible state.
     * @returns {Promise<string[]>}
     */
    async getVisibleChats() {

        const chats = await this.driver.findElements(
            this.chatItems
        );

        const results = [];

        console.log("\n========== VISIBLE CHATS ==========\n");

        for (const chat of chats) {

            if (await chat.isDisplayed()) {

                const text = await chat.getText();

                results.push(text);

                console.log(text);
                console.log("--------------------------");

            }

        }

        return results;

    }


    /** Navigate to the new-chat form and wait until it accepts input. */
    async openNewChat() {

        await this.driver.get(this.newChatUrl);

        await this.driver.wait(
            until.elementLocated(this.recipientInput),
            10000
        );

        console.log(
            "Opened:",
            await this.driver.getCurrentUrl()
        );

    }


    /**
     * Create and confirm a chat, then verify it is shown in the chat list.
     * Pointer actions intentionally simulate a real user click because normal
     * WebDriver clicks have been unreliable for these application controls.
     *
     * @param {string} username - Recipient name displayed in the new chat.
     * @param {string} message - Initial chat message.
     * @returns {Promise<void>}
     */
    async createNewChat(username, message) {

        //
        // Recipient
        //

        const recipient = await this.driver.wait(
            until.elementLocated(this.recipientInput),
            10000
        );

        await this.driver.wait(
            until.elementIsVisible(recipient),
            10000
        );

        await recipient.clear();
        await recipient.sendKeys(username);

        console.log(
            "Recipient:",
            await recipient.getAttribute("value")
        );


        //
        // Message
        //

        const messageBox = await this.driver.wait(
            until.elementLocated(this.messageInput),
            10000
        );

        await this.driver.wait(
            until.elementIsVisible(messageBox),
            10000
        );

        await messageBox.clear();
        await messageBox.sendKeys(message);

        console.log(
            "Message:",
            await messageBox.getAttribute("value")
        );


        //
        // Create Chat
        //

        const createButton = await this.driver.wait(
            until.elementLocated(this.createChatButton),
            10000
        );

        await this.driver.wait(
            until.elementIsVisible(createButton),
            10000
        );

        console.log(
            "Create button enabled:",
            await createButton.isEnabled()
        );

        // Use a pointer action so the application's click handler receives a
        // complete mouse interaction.
        await this.driver.actions({ bridge: true })
            .move({ origin: createButton })
            .click()
            .perform();

        console.log("Create Chat clicked");


        //
        // Confirmation Modal
        //

        const confirmButton = await this.driver.wait(
            until.elementLocated(this.confirmButton),
            10000
        );

        await this.driver.wait(
            until.elementIsVisible(confirmButton),
            10000
        );

        console.log("Confirmation modal detected");

        // Give the modal animation time to finish before interacting with it.
        await this.driver.sleep(500);

        // As above, use a pointer action for the confirmation control.
        await this.driver.actions({ bridge: true })
            .move({ origin: confirmButton })
            .click()
            .perform();

       console.log("Confirmation clicked");

        // The application persists asynchronously; wait before returning to
        // the list so its contents reflect the creation request.
await this.driver.sleep(5000);


        // Navigate directly to make the verification independent of routing
        // behavior after the modal closes.
await this.driver.get(this.chatsUrl);


        // Do not inspect the list until at least one chat card is located.
await this.driver.wait(
    until.elementLocated(this.chatItems),
    10000
);

console.log("Returned to Chats page");


        // Match case-insensitively because display capitalization is UI-owned.
const chats = await this.driver.findElements(
    this.chatItems
);

let found = false;

console.log("\n========== UPDATED CHAT LIST ==========\n");

for (const chat of chats) {

    if (await chat.isDisplayed()) {

        const text = await chat.getText();

        console.log(text);
        console.log("------------------------");

        // Verify new chat exists.
        if (
            text.toLowerCase().includes(username.toLowerCase())
        ) {
            found = true;
        }
    }
}

console.log(
    "Chat successfully created:",
    found
);

        // This page object owns the assertion so test callers get a direct,
        // actionable failure when creation did not complete.
if (!found) {
    throw new Error(
        `New chat with "${username}" was not found in the chat list.`
    );
}


        //
        // Debug
        //

        console.log(
            "Current URL:",
            await this.driver.getCurrentUrl()
        );

    }

}

module.exports = ChatPage;
