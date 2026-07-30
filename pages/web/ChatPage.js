const { By, until } = require("selenium-webdriver");

class ChatPage {

    constructor(driver) {

        this.driver = driver;

        // URLs
        this.chatsUrl =
            "https://server.peafowl-eagle.ts.net/furgechat/chats";

        this.newChatUrl =
            "https://server.peafowl-eagle.ts.net/furgechat/new-chat";

        // Navigation
        this.chatsTab = By.id("nav-chats");
        this.newChatNav = By.id("nav-new-chat");

        // Chats
        this.chatItems = By.css(".chat-item");

        // New Chat
        this.recipientInput = By.css("input[name='recipient']");
        this.messageInput = By.css("textarea[name='message']");
        this.createChatButton = By.id("create-chat-btn");

        // Confirmation Modal
        this.confirmButton = By.id("confirm-modal-btn");
    }


    async openChats() {

        await this.driver.get(this.chatsUrl);

        await this.driver.wait(
            until.elementLocated(this.chatItems),
            10000
        );

    }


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

        // Perform a real mouse click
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

        // Give modal animation time to finish
        await this.driver.sleep(500);

        // Real pointer click (important)
        await this.driver.actions({ bridge: true })
            .move({ origin: confirmButton })
            .click()
            .perform();

       console.log("Confirmation clicked");

// Wait for the application to create the chat
await this.driver.sleep(5000);


// Navigate back to Chats
await this.driver.get(this.chatsUrl);


// Wait for chat list
await this.driver.wait(
    until.elementLocated(this.chatItems),
    10000
);

console.log("Returned to Chats page");


// Get visible chats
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

        // Verify new chat exists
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

// Optional: Fail the test if the chat wasn't created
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