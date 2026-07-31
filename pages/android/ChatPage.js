const BasePage = require("./BasePage");

class ChatPage extends BasePage {
    constructor(driver) {
        super(driver);

        this.dashboardTitle = [
            "~All Messages Dashboard",

            'android=new UiSelector().description("All Messages Dashboard")',

            '//*[@content-desc="All Messages Dashboard"]'
        ];

        /*
         * This Flutter floating button has no label.
         * It is the final clickable Android Button on the dashboard.
         */
        this.newDmButton = [
            '(//android.widget.Button[@clickable="true"])[last()]',

            '//android.widget.Button[@bounds="[882,2010][1036,2164]"]'
        ];

        this.newDmModalTitle = [
            "~Start New DM",

            'android=new UiSelector().description("Start New DM")',

            '//*[@content-desc="Start New DM"]'
        ];

        this.contactNameInput = [
            '//android.widget.EditText[@hint="Enter contact name"]',

            'android=new UiSelector().className("android.widget.EditText").instance(0)'
        ];

        this.createButton = [
            "~Create",

            'android=new UiSelector().description("Create")',

            '//android.widget.Button[@content-desc="Create"]'
        ];

        this.cancelButton = [
            "~Cancel",

            'android=new UiSelector().description("Cancel")',

            '//android.widget.Button[@content-desc="Cancel"]'
        ];

        this.backButton = [
            "~Back",

            'android=new UiSelector().description("Back")',

            '//android.widget.Button[@content-desc="Back"]'
        ];

        this.messageComposer = [
            '//android.widget.EditText[@hint="Type a response..."]',

            'android=new UiSelector().className("android.widget.EditText")',

            '//android.widget.EditText'
        ];

        /*
         * The Send button has no label.
         * It is the Android Button immediately after the composer.
         */
        this.sendButton = [
            '//android.widget.EditText/following-sibling::android.widget.Button[1]',

            '(//android.widget.Button[@clickable="true"])[last()]',

            '//android.widget.Button[@bounds="[926,2054][1058,2186]"]'
        ];
    }

    escapeUiSelector(value) {
        return String(value)
            .replace(/\\/g, "\\\\")
            .replace(/"/g, '\\"');
    }

    escapeXPath(value) {
        const text = String(value);

        if (!text.includes('"')) {
            return `"${text}"`;
        }

        if (!text.includes("'")) {
            return `'${text}'`;
        }

        const parts = text.split('"');
        const expressions = [];

        parts.forEach((part, index) => {
            if (part) {
                expressions.push(`"${part}"`);
            }

            if (index < parts.length - 1) {
                expressions.push(`'"'`);
            }
        });

        return `concat(${expressions.join(",")})`;
    }

    getCreatedChatSelectors(contactName) {
        const uiValue =
            this.escapeUiSelector(contactName);

        const xpathValue =
            this.escapeXPath(contactName);

        return [
            `android=new UiSelector().className("android.widget.Button").descriptionContains("${uiValue}")`,

            `//android.widget.Button[contains(@content-desc,${xpathValue})]`
        ];
    }

    getDmSuccessSelectors(contactName) {
        const successMessage =
            `DM Creation Approved for '${contactName}'!`;

        const uiValue =
            this.escapeUiSelector(successMessage);

        const xpathValue =
            this.escapeXPath(successMessage);

        return [
            `android=new UiSelector().description("${uiValue}")`,

            `//*[@content-desc=${xpathValue}]`
        ];
    }

    async isDashboardDisplayed(
        timeout = 1200
    ) {
        return Boolean(
            await this.findOptional(
                this.dashboardTitle,
                timeout,
                "All Messages Dashboard"
            )
        );
    }

    /*
     * noReset may reopen the app on:
     * - the dashboard
     * - an open conversation
     * - the Start New DM modal
     * - the Login screen
     *
     * This method returns false only when Login is required.
     */
    async returnToDashboard() {
        if (await this.isDashboardDisplayed()) {
            return true;
        }

        const modal =
            await this.findOptional(
                this.newDmModalTitle,
                1000,
                "Start New DM modal"
            );

        if (modal) {
            const cancel =
                await this.findFirst(
                    this.cancelButton,
                    {
                        timeout: 5000,
                        name:
                            "Cancel New DM button"
                    }
                );

            await cancel.click();

            return this.waitForDashboard();
        }

        const back =
            await this.findOptional(
                this.backButton,
                1000,
                "conversation Back button"
            );

        if (back) {
            await back.click();

            return this.waitForDashboard();
        }

        return false;
    }

    async waitForDashboard(
        timeout = 15000
    ) {
        await this.findFirst(
            this.dashboardTitle,
            {
                timeout,
                name:
                    "All Messages Dashboard"
            }
        );

        return true;
    }

    /*
     * Maintains compatibility with chats.test.js.
     */
    async openChats() {
        return this.waitForDashboard();
    }

    /*
     * Prints all visible chats from the dashboard.
     *
     * Each chat is exposed as:
     * initial
     * contact name
     * message preview
     */
    async getVisibleChats() {
        await this.waitForDashboard();

        const rows =
            await this.driver.$$(
                '//android.widget.Button[@content-desc!=""]'
            );

        const visibleChats = [];

        for (const row of rows) {
            try {
                if (!(await row.isDisplayed())) {
                    continue;
                }

                const description =
                    await row.getAttribute(
                        "content-desc"
                    );

                if (!description) {
                    continue;
                }

                const parts =
                    String(description)
                        .split(/\r?\n/)
                        .map(value =>
                            value.trim()
                        )
                        .filter(Boolean);

                /*
                 * A chat row has at least:
                 * initial + contact name.
                 */
                if (parts.length < 2) {
                    continue;
                }

                visibleChats.push({
                    name: parts[1],

                    preview:
                        parts
                            .slice(2)
                            .join(" ")
                });
            } catch (_) {
                // Ignore stale or non-chat elements.
            }
        }

        console.log(
            "\n========== ANDROID VISIBLE CHATS =========="
        );

        visibleChats.forEach(
            (chat, index) => {
                console.log(
                    `${index + 1}. ${chat.name}` +
                    (
                        chat.preview
                            ? ` - ${chat.preview}`
                            : ""
                    )
                );
            }
        );

        return visibleChats;
    }

    async clickElement(
    element,
    name
) {
    try {
        await element.click();
        return true;
    } catch (_) {
        console.log(
            `${name}: regular click failed; ` +
            `using center coordinates`
        );
    }

    const location =
        await element.getLocation();

    const size =
        await element.getSize();

    const x =
        Math.round(
            location.x +
            size.width / 2
        );

    const y =
        Math.round(
            location.y +
            size.height / 2
        );

    console.log(
        `${name}: tapping at x=${x}, y=${y}`
    );

    await this.driver.execute(
        "mobile: clickGesture",
        {
            x,
            y
        }
    );

    return true;
}

    async openNewChat() {
        await this.waitForDashboard();

        const newDm =
            await this.findFirst(
                this.newDmButton,
                {
                    timeout: 10000,

                    name:
                        "lower-right New DM floating button"
                }
            );

        console.log(
            "Opening the Start New DM modal"
        );

        await this.clickElement(
            newDm,
            "New DM floating button"
        );

        await this.findFirst(
            this.newDmModalTitle,
            {
                timeout: 10000,
                name:
                    "Start New DM modal"
            }
        );

        console.log(
            "Start New DM modal opened"
        );

        return true;
    }

    async createDm(contactName) {
        await this.findFirst(
            this.newDmModalTitle,
            {
                timeout: 10000,
                name:
                    "Start New DM modal"
            }
        );

        await this.setText(
            this.contactNameInput,
            contactName,
            "Enter contact name field"
        );

        await this.hideKeyboard();

        await this.driver.pause(500);

        const create =
            await this.findFirst(
                this.createButton,
                {
                    timeout: 10000,
                    name:
                        "Create DM button"
                }
            );

        console.log(
            `Creating Android DM for: ${contactName}`
        );

        await this.clickElement(
            create,
            "Create DM button"
        );

        await this.waitForDashboard(15000);

        const chatSelectors =
            this.getCreatedChatSelectors(
                contactName
            );

        await this.driver.waitUntil(
            async () => {
                const chatRow =
                    await this.findOptional(
                        chatSelectors,
                        500,
                        `created chat '${contactName}'`
                    );

                if (chatRow) {
                    return true;
                }

                const success =
                    await this.findOptional(
                        this.getDmSuccessSelectors(
                            contactName
                        ),
                        500,
                        "DM creation success message"
                    );

                return Boolean(success);
            },
            {
                timeout: 15000,
                interval: 500,

                timeoutMsg:
                    `The new DM for "${contactName}" ` +
                    `did not appear on the dashboard.`
            }
        );

        console.log(
            `Android DM created: ${contactName}`
        );

        return true;
    }

    async openCreatedDm(contactName) {
        const chatRow =
            await this.findFirst(
                this.getCreatedChatSelectors(
                    contactName
                ),
                {
                    timeout: 15000,

                    name:
                        `chat row for '${contactName}'`
                }
            );

        console.log(
            `Opening Android DM: ${contactName}`
        );

        await this.clickElement(
            chatRow,
            `chat row '${contactName}'`
        );

        await this.findFirst(
            this.messageComposer,
            {
                timeout: 15000,

                name:
                    "Type a response message composer"
            }
        );

        console.log(
            `Android DM opened: ${contactName}`
        );

        return true;
    }

    /*
     * Maintains the method used by the current test.
     *
     * It:
     * 1. Creates the DM
     * 2. Opens the new chat row
     * 3. Sends the first message
     */
    async createNewChat(
        contactName,
        firstMessage
    ) {
        await this.createDm(contactName);

        await this.openCreatedDm(
            contactName
        );

        if (firstMessage) {
            await this.sendMessage(
                firstMessage
            );
        }

        return true;
    }

    async getComposerText() {
        const composer =
            await this.findOptional(
                this.messageComposer,
                700,
                "message composer"
            );

        if (!composer) {
            return null;
        }

        try {
            const text =
                await composer.getAttribute(
                    "text"
                );

            return text == null
                ? ""
                : String(text);
        } catch (_) {
            return "";
        }
    }

    async sendMessage(message) {
        const expected =
            String(message);

        await this.setText(
            this.messageComposer,
            expected,
            "message composer"
        );

        const typedText =
            await this.getComposerText();

        if (
            typedText !== null &&
            !typedText.includes(expected)
        ) {
            throw new Error(
                `The message composer did not contain ` +
                `"${expected}". It contained ` +
                `"${typedText}".`
            );
        }

        await this.hideKeyboard();

        await this.driver.pause(500);

        /*
         * This is the unlabeled button immediately
         * beside the message composer.
         */
        const send =
            await this.findFirst(
                this.sendButton,
                {
                    timeout: 10000,

                    name:
                        "unlabeled Send button beside the composer"
                }
            );

        console.log(
            `Sending Android message: ${expected}`
        );

        await this.clickElement(
            send,
            "Send message button"
        );

        const xpathMessage =
            this.escapeXPath(expected);

        /*
         * Do not count the EditText itself as a sent
         * message. Search only outside the composer.
         */
        const sentMessageSelectors = [
            `//*[not(self::android.widget.EditText) and contains(@text,${xpathMessage})]`,

            `//*[not(self::android.widget.EditText) and contains(@content-desc,${xpathMessage})]`
        ];

        await this.driver.waitUntil(
            async () => {
                const sentMessage =
                    await this.findOptional(
                        sentMessageSelectors,
                        500,
                        `sent message '${expected}'`
                    );

                if (sentMessage) {
                    return true;
                }

                /*
                 * The application may clear the composer
                 * immediately before exposing the bubble.
                 */
                const currentText =
                    await this.getComposerText();

                return (
                    currentText !== null &&
                    currentText !== expected
                );
            },
            {
                timeout: 10000,
                interval: 500,

                timeoutMsg:
                    `The Send button was clicked, but ` +
                    `"${expected}" remained in the composer ` +
                    `and no sent message appeared.`
            }
        );

        console.log(
            `Android message sent: ${expected}`
        );

        return true;
    }
}

module.exports = ChatPage;