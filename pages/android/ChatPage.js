const BasePage = require("./BasePage");

class ChatPage extends BasePage {
    constructor(driver) {
        super(driver);

        this.dashboardMarkers = [
            '~All Messages Dashboard',
            'android=new UiSelector().textContains("All Messages Dashboard")',
            'android=new UiSelector().descriptionContains("All Messages Dashboard")',
            '//*[contains(@text,"All Messages Dashboard") or contains(@content-desc,"All Messages Dashboard")]'
        ];

        this.chatsTab = [
            '~Chats',
            'android=new UiSelector().text("Chats")',
            'android=new UiSelector().description("Chats")',
            '//*[@clickable="true" and (@text="Chats" or @content-desc="Chats")]'
        ];

        this.newChatButton = [
            '~New Chat',
            '~+ New Chat',
            'android=new UiSelector().text("New Chat")',
            'android=new UiSelector().text("+ New Chat")',
            'android=new UiSelector().description("New Chat")',
            '//*[@clickable="true" and (contains(@text,"New Chat") or contains(@content-desc,"New Chat"))]'
        ];

        this.recipientInput = [
            'android=new UiSelector().resourceIdMatches("(?i).*(recipient|username).*")',
            'android=new UiSelector().descriptionContains("Recipient")',
            'android=new UiSelector().descriptionContains("recipient")',
            'android=new UiSelector().descriptionContains("username")',
            '(//android.widget.EditText)[1]'
        ];

        this.firstMessageInput = [
            'android=new UiSelector().resourceIdMatches("(?i).*(first.*message|message).*")',
            'android=new UiSelector().descriptionContains("First message")',
            'android=new UiSelector().descriptionContains("Message")',
            'android=new UiSelector().descriptionContains("message")',
            '(//android.widget.EditText)[2]'
        ];

        this.createChatButton = [
            '~Create Chat',
            '~Start Chat',
            'android=new UiSelector().text("Create Chat")',
            'android=new UiSelector().text("Start Chat")',
            'android=new UiSelector().description("Create Chat")',
            '//*[@clickable="true" and (@text="Create Chat" or @content-desc="Create Chat" or @text="Start Chat" or @content-desc="Start Chat")]'
        ];

        this.confirmButton = [
            '~Confirm',
            'android=new UiSelector().text("Confirm")',
            'android=new UiSelector().description("Confirm")',
            '//*[@clickable="true" and (@text="Confirm" or @content-desc="Confirm")]'
        ];

        this.messageComposer = [
            'android=new UiSelector().resourceIdMatches("(?i).*(message|composer|input).*")',
            'android=new UiSelector().descriptionContains("Type a message")',
            'android=new UiSelector().descriptionContains("Write a message")',
            'android=new UiSelector().descriptionContains("Message")',
            '(//android.widget.EditText)[last()]'
        ];

        this.sendButton = [
            '~Send',
            'android=new UiSelector().text("Send")',
            'android=new UiSelector().description("Send")',
            '//*[@clickable="true" and (@text="Send" or @content-desc="Send")]'
        ];
    }

    async openChats() {
        const dashboard = await this.findOptional(
            this.dashboardMarkers,
            2000,
            "All Messages Dashboard"
        );

        if (!dashboard) {
            await this.tap(this.chatsTab, "Chats tab");
        }

        await this.findFirst(this.dashboardMarkers, {
            timeout: 10000,
            name: "All Messages Dashboard"
        });
    }

    async getVisibleChats() {
        const selectorGroups = [
            'android=new UiSelector().resourceIdMatches("(?i).*(chat|message|conversation).*")',
            '//android.widget.ListView//*[@clickable="true"]',
            '//android.widget.ScrollView//*[@clickable="true"]',
            '//*[@clickable="true" and (@text!="" or @content-desc!="")]'
        ];

        const excludedLabels = [
            "all messages dashboard",
            "chats",
            "new chat",
            "+ new chat",
            "logout",
            "login",
            "register",
            "menu",
            "back",
            "admin",
            "password123"
        ];

        const results = [];
        const seen = new Set();

        for (const selector of selectorGroups) {
            let elements = [];

            try {
                elements = await this.driver.$$(selector);
            } catch (_) {
                continue;
            }

            for (const element of elements) {
                try {
                    if (!(await element.isDisplayed())) continue;

                    const label = (await this.getLabel(element)).trim();
                    const normalized = label.toLowerCase();

                    if (!label || excludedLabels.includes(normalized)) continue;
                    if (seen.has(normalized)) continue;

                    seen.add(normalized);
                    results.push(label);
                } catch (_) {}
            }

            if (results.length > 0) break;
        }

        console.log("\n========== ANDROID VISIBLE CHATS ==========");
        results.forEach((chat, index) => console.log(`${index + 1}. ${chat}`));

        return results;
    }

    async openNewChat() {
        await this.tap(this.newChatButton, "New Chat button");

        await this.findFirst(this.recipientInput, {
            timeout: 10000,
            name: "recipient field"
        });
    }

    async createNewChat(recipientUsername, firstMessage) {
        await this.setText(
            this.recipientInput,
            recipientUsername,
            "recipient username"
        );

        const firstMessageField = await this.findOptional(
            this.firstMessageInput,
            3000,
            "first message field"
        );

        if (firstMessageField) {
            try {
                await firstMessageField.clearValue();
            } catch (_) {}

            await firstMessageField.setValue(firstMessage);
        }

        await this.hideKeyboard();
        await this.tap(this.createChatButton, "Create Chat button");

        const confirm = await this.findOptional(
            this.confirmButton,
            4000,
            "confirmation button"
        );

        if (confirm) {
            await confirm.click();
            console.log("Android chat confirmation accepted");
        }

        await this.driver.pause(2500);

        if (!firstMessageField) {
            await this.sendMessage(firstMessage);
        }

        console.log(`Android chat created with: ${recipientUsername}`);
        return true;
    }

    async sendMessage(message) {
        const composer = await this.findFirst(this.messageComposer, {
            timeout: 10000,
            name: "message composer"
        });

        await composer.click();

        try {
            await composer.clearValue();
        } catch (_) {}

        await composer.setValue(message);
        await this.hideKeyboard();
        await this.tap(this.sendButton, "Send button");

        await this.findFirst(
            [
                `android=new UiSelector().textContains("${message.replace(/"/g, '\\"')}")`,
                `android=new UiSelector().descriptionContains("${message.replace(/"/g, '\\"')}")`,
                `//*[contains(@text,"${message.replace(/"/g, '\\"')}") or contains(@content-desc,"${message.replace(/"/g, '\\"')}")]`
            ],
            {
                timeout: 10000,
                name: `sent message '${message}'`
            }
        );

        console.log(`Android message sent: ${message}`);
        return true;
    }
}

module.exports = ChatPage;
