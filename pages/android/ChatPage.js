const BasePage = require("./BasePage");

/**
 * Android page object for the DM dashboard and conversation flow.
 *
 * Locator arrays are ordered fallbacks: prefer semantic accessibility locators,
 * then use structural or captured-layout locators only for the current Flutter
 * implementation. Update the semantic locator first when the app changes.
 */
class ChatPage extends BasePage {
    constructor(driver) {
        super(driver);

        this.dashboardTitle = [
            "~All Messages Dashboard",
            'android=new UiSelector().description("All Messages Dashboard")',
            '//*[@content-desc="All Messages Dashboard"]'
        ];

        // The FAB currently has no stable accessibility label, hence the
        // positional fallback. Revisit this when the app exposes one.
        this.newDmButton = [
            '(//android.widget.Button[@clickable="true"])[last()]',
            '//android.widget.Button[@bounds="[882,2010][1036,2164]"]'
        ];

        this.newDmModalTitle = [
            "~Start New DM",
            'android=new UiSelector().description("Start New DM")',
            '//*[@content-desc="Start New DM"]'
        ];

        // Hint text is preferred; class/index selectors keep tests usable when
        // Flutter does not surface the hint through UiAutomator.
        this.contactNameInput = [
            '//android.widget.EditText[@hint="Enter contact name"]',

            'android=new UiSelector()' +
                '.className("android.widget.EditText")' +
                '.instance(0)',

            '(//android.widget.EditText)[1]'
        ];

        this.createButton = [
            '//android.widget.Button[' +
                '@content-desc="Create" and ' +
                '@clickable="true"]',

            'android=new UiSelector()' +
                '.className("android.widget.Button")' +
                '.description("Create")' +
                '.clickable(true)',

            "~Create",

            '//android.widget.Button[' +
                '@bounds="[612,1236][859,1368]"]'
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

        /*
         * This snackbar appears after a DM is created.
         *
         * It overlaps the bottom of the screen,
         * including the message composer.
         */
        this.dmSuccessBanner = [
            'android=new UiSelector()' +
                '.descriptionContains(' +
                '"DM Creation Approved for"' +
                ')',

            '//*[contains(' +
                '@content-desc,' +
                '"DM Creation Approved for"' +
                ')]'
        ];

        this.messageComposer = [
            '//android.widget.EditText[' +
                '@hint="Type a response..."]',

            '//android.widget.EditText[' +
                '@bounds="[22,2054][926,2186]"]',

            'android=new UiSelector()' +
                '.className("android.widget.EditText")' +
                '.instance(0)',

            '//android.widget.EditText'
        ];

        this.sendButton = [
            /*
             * Preferred:
             * the button beside the focused composer.
             */
            '//android.widget.EditText[' +
                '@focused="true"]/' +
                'following-sibling::' +
                'android.widget.Button[1]',

            /*
             * General direct-sibling selector.
             */
            '//android.widget.EditText/' +
                'following-sibling::' +
                'android.widget.Button[1]',

            /*
             * Exact indexes from the captured XML.
             */
            '//android.widget.EditText[' +
                '@index="2"]/' +
                'following-sibling::' +
                'android.widget.Button[' +
                '@index="3"]',

            /*
             * Exact bounds from the captured XML.
             */
            '//android.widget.Button[' +
                '@bounds="[926,2054][1058,2186]" and ' +
                '@clickable="true"]'
        ];
    }

    /** Escape dynamic text before embedding it in a UiSelector string. */
    escapeUiSelector(value) {
        return String(value)
            .replace(/\\/g, "\\\\")
            .replace(/"/g, '\\"');
    }

    /**
     * Return an XPath string literal for arbitrary text, including text that
     * contains both quote types.
     */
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

    /** Build fallback locators for a newly created DM row. */
    getCreatedChatSelectors(contactName) {
        const uiValue =
            this.escapeUiSelector(contactName);

        const xpathValue =
            this.escapeXPath(contactName);

        return [
            'android=new UiSelector()' +
                '.className("android.widget.Button")' +
                `.descriptionContains("${uiValue}")`,

            '//android.widget.Button[' +
                `contains(@content-desc,${xpathValue})]`
        ];
    }

    /** Build exact locators for the DM creation confirmation snackbar. */
    getDmSuccessSelectors(contactName) {
        const successMessage =
            `DM Creation Approved for '${contactName}'!`;

        const uiValue =
            this.escapeUiSelector(successMessage);

        const xpathValue =
            this.escapeXPath(successMessage);

        return [
            'android=new UiSelector()' +
                `.description("${uiValue}")`,

            `//*[@content-desc=${xpathValue}]`
        ];
    }

    /** Return whether the dashboard is already visible; does not throw. */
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

    /**
     * Normalize navigation before a test: cancel an open modal, leave a
     * conversation, or report that no known route was detected.
     */
    async returnToDashboard() {
        if (
            await this.isDashboardDisplayed()
        ) {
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

            await this.clickElement(
                cancel,
                "Cancel New DM button"
            );

            return this.waitForDashboard();
        }

        const back =
            await this.findOptional(
                this.backButton,
                1000,
                "conversation Back button"
            );

        if (back) {
            await this.clickElement(
                back,
                "conversation Back button"
            );

            return this.waitForDashboard();
        }

        return false;
    }

    /** Wait for the dashboard's stable title to become available. */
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

    async openChats() {
        return this.waitForDashboard();
    }

    /**
     * Read visible chat rows from their multi-line accessibility labels.
     * The label's second line is the contact name; later lines form preview.
     */
    async getVisibleChats() {
        await this.waitForDashboard();

        const rows =
            await this.driver.$$(
                '//android.widget.Button[' +
                    '@content-desc!=""]'
            );

        const visibleChats = [];

        for (const row of rows) {
            try {
                if (
                    !(await row.isDisplayed())
                ) {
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
                /*
                 * Ignore stale elements and controls
                 * that are not chat rows.
                 */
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

    /**
     * Tap a visible, enabled Android control. Coordinates work around Flutter
     * controls that reject WebdriverIO clicks; element.click is the fallback.
     */
    async clickElement(
        element,
        name
    ) {
        await element.waitForDisplayed({
            timeout: 10000
        });

        if (
            !(await element.isEnabled())
        ) {
            throw new Error(
                `${name} is disabled.`
            );
        }

        try {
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
                `${name}: tapping at ` +
                `x=${x}, y=${y}`
            );

            await this.driver.execute(
                "mobile: clickGesture",
                {
                    x,
                    y
                }
            );

            return true;
        } catch (error) {
            console.log(
                `${name}: coordinate tap failed; ` +
                `using element.click(): ` +
                `${error.message}`
            );

            await element.click();

            return true;
        }
    }

    async waitForBlockingBannerToDisappear(
        timeout = 15000
    ) {
        const initialBanner =
            await this.findOptional(
                this.dmSuccessBanner,
                700,
                "DM creation success banner"
            );

        if (!initialBanner) {
            return true;
        }

        console.log(
            "DM success banner is covering the " +
            "bottom of the screen. Waiting for " +
            "it to disappear."
        );

        await this.driver.waitUntil(
            async () => {
                const banner =
                    await this.findOptional(
                        this.dmSuccessBanner,
                        300,
                        "blocking DM success banner"
                    );

                if (!banner) {
                    return true;
                }

                try {
                    return !(
                        await banner.isDisplayed()
                    );
                } catch (_) {
                    /*
                     * A stale-element error means Flutter
                     * removed the snackbar.
                     */
                    return true;
                }
            },
            {
                timeout,
                interval: 400,

                timeoutMsg:
                    "The DM creation success banner " +
                    "remained over the message composer."
            }
        );

        /*
         * Allow the exit animation and Flutter layout
         * update to complete.
         */
        await this.driver.pause(600);

        console.log(
            "DM success banner disappeared"
        );

        return true;
    }

    /** Open the Start New DM modal from the dashboard. */
    async openNewChat() {
        await this.waitForDashboard();

        const newDm =
            await this.findFirst(
                this.newDmButton,
                {
                    timeout: 10000,

                    name:
                        "lower-right New DM " +
                        "floating button"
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

    /**
     * Create a DM and wait until either its row or success banner confirms it.
     * The banner must disappear before the composer can safely be used.
     */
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

        /*
         * Do not hide the keyboard here.
         *
         * Android Back may close the entire
         * Flutter modal.
         */
        await this.driver.pause(500);

        const modalStillOpen =
            await this.findOptional(
                this.newDmModalTitle,
                1500,
                "Start New DM modal after typing"
            );

        if (!modalStillOpen) {
            throw new Error(
                "The Start New DM modal closed " +
                `after entering "${contactName}".`
            );
        }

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

        await this.waitForDashboard(
            15000
        );

        const chatSelectors =
            this.getCreatedChatSelectors(
                contactName
            );

        await this.driver.waitUntil(
            async () => {
                const row =
                    await this.findOptional(
                        chatSelectors,
                        500,
                        `created chat '${contactName}'`
                    );

                if (row) {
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
                    "did not appear on the dashboard."
            }
        );

        console.log(
            `Android DM created: ${contactName}`
        );

        /*
         * Critical correction:
         *
         * Wait for the success snackbar before
         * opening and interacting with the chat.
         */
        await this.waitForBlockingBannerToDisappear(
            15000
        );

        return true;
    }

    /** Open an existing/just-created DM and wait for its message composer. */
    async openCreatedDm(contactName) {
        await this.waitForBlockingBannerToDisappear(
            15000
        );

        const row =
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
            row,
            `chat row '${contactName}'`
        );

        /*
         * Check again in case the snackbar remained
         * during the route transition.
         */
        await this.waitForBlockingBannerToDisappear(
            10000
        );

        const composer =
            await this.findFirst(
                this.messageComposer,
                {
                    timeout: 15000,

                    name:
                        "Type a response " +
                        "message composer"
                }
            );

        await composer.waitForDisplayed({
            timeout: 10000
        });

        await this.driver.pause(400);

        console.log(
            `Android DM opened: ${contactName}`
        );

        return true;
    }

    /** Convenience workflow used by tests to create, open, and optionally seed a DM. */
    async createNewChat(
        contactName,
        firstMessage
    ) {
        await this.createDm(
            contactName
        );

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

    async getComposerElement(
        timeout = 10000
    ) {
        return this.findFirst(
            this.messageComposer,
            {
                timeout,

                name:
                    "Android message composer"
            }
        );
    }

    async getComposerText() {
        const composer =
            await this.findOptional(
                this.messageComposer,
                1000,
                "message composer"
            );

        if (!composer) {
            return null;
        }

        for (
            const attribute of [
                "text",
                "value"
            ]
        ) {
            try {
                const value =
                    await composer.getAttribute(
                        attribute
                    );

                if (value != null) {
                    return String(value);
                }
            } catch (_) {}
        }

        try {
            return String(
                await composer.getText()
            );
        } catch (_) {
            return "";
        }
    }

    async tapComposerCenter(composer) {
        const location =
            await composer.getLocation();

        const size =
            await composer.getSize();

        /*
         * Tap near the left side where text begins.
         */
        const x =
            Math.round(
                location.x +
                Math.min(
                    120,
                    size.width / 3
                )
            );

        const y =
            Math.round(
                location.y +
                size.height / 2
            );

        console.log(
            `Focusing composer at x=${x}, y=${y}`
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

    async getComposerFocusState(composer) {
        let focused = false;
        let keyboardShown = false;

        try {
            focused =
                String(
                    await composer.getAttribute(
                        "focused"
                    )
                ) === "true";
        } catch (_) {}

        try {
            keyboardShown =
                await this.driver
                    .isKeyboardShown();
        } catch (_) {}

        return {
            focused,
            keyboardShown
        };
    }

    async focusComposer() {
        /*
         * Never try to focus while the snackbar
         * is covering the field.
         */
        await this.waitForBlockingBannerToDisappear(
            15000
        );

        let composer =
            await this.getComposerElement();

        await composer.waitForDisplayed({
            timeout: 10000
        });

        for (
            let attempt = 1;
            attempt <= 3;
            attempt += 1
        ) {
            composer =
                await this.getComposerElement(
                    5000
                );

            if (attempt === 1) {
                console.log(
                    "Composer focus attempt 1: " +
                    "element.click()"
                );

                try {
                    await composer.click();
                } catch (error) {
                    console.log(
                        "Composer element.click() " +
                        "failed: " +
                        error.message
                    );

                    await this.tapComposerCenter(
                        composer
                    );
                }
            } else {
                console.log(
                    `Composer focus attempt ${attempt}: ` +
                    "coordinate tap"
                );

                await this.tapComposerCenter(
                    composer
                );
            }

            await this.driver.pause(700);

            /*
             * Flutter may recreate the EditText after
             * receiving focus.
             */
            composer =
                await this.getComposerElement(
                    5000
                );

            const state =
                await this.getComposerFocusState(
                    composer
                );

            console.log(
                `Composer focused: ${state.focused}; ` +
                `keyboard shown: ` +
                `${state.keyboardShown}`
            );

            if (
                state.focused ||
                state.keyboardShown
            ) {
                return composer;
            }
        }

        /*
         * Do not fail only because UiAutomator2 does
         * not expose focused=true. The typing methods
         * below verify whether text was actually entered.
         */
        console.log(
            "Focus was not exposed by Android. " +
            "Proceeding to verified typing attempts."
        );

        return this.getComposerElement(
            5000
        );
    }

    async clearComposer() {
        let composer =
            await this.getComposerElement();

        const currentText =
            await this.getComposerText();

        if (!currentText) {
            return this.focusComposer();
        }

        composer =
            await this.focusComposer();

        try {
            await composer.clearValue();
        } catch (error) {
            console.log(
                "Composer clearValue() failed: " +
                error.message
            );
        }

        await this.driver.pause(500);

        /*
         * Clearing may cause Flutter to recreate
         * the field.
         */
        return this.focusComposer();
    }

    async verifyTypedMessage(
        expected,
        methodName
    ) {
        await this.driver.pause(900);

        const actualText =
            await this.getComposerText();

        console.log(
            `Composer after ${methodName}: ` +
            `"${actualText || "[empty]"}"`
        );

        return Boolean(
            actualText &&
            actualText.includes(expected)
        );
    }

    async typeUsingDriverKeys(expected) {
        await this.clearComposer();

        await this.focusComposer();

        console.log(
            `Typing with driver.keys(): ${expected}`
        );

        try {
            await this.driver.keys(
                expected
            );
        } catch (error) {
            console.log(
                "driver.keys() raised an error: " +
                error.message
            );

            return false;
        }

        return this.verifyTypedMessage(
            expected,
            "driver.keys()"
        );
    }

    async typeUsingMobileType(expected) {
        await this.clearComposer();

        await this.focusComposer();

        console.log(
            `Typing with mobile:type: ${expected}`
        );

        try {
            await this.driver.execute(
                "mobile: type",
                {
                    text: expected
                }
            );
        } catch (error) {
            console.log(
                "mobile:type raised an error: " +
                error.message
            );

            return false;
        }

        return this.verifyTypedMessage(
            expected,
            "mobile:type"
        );
    }

    async typeUsingAddValue(expected) {
        let composer =
            await this.clearComposer();

        composer =
            await this.focusComposer();

        console.log(
            `Typing with addValue(): ${expected}`
        );

        try {
            await composer.addValue(
                expected
            );
        } catch (error) {
            console.log(
                "addValue() raised an error: " +
                error.message
            );

            return false;
        }

        return this.verifyTypedMessage(
            expected,
            "addValue()"
        );
    }

    /**
     * Enter text using progressively lower-level Appium methods, verifying the
     * composer after each attempt because focus state is unreliable in Flutter.
     */
    async typeMessageLikeUser(message) {
        const expected =
            String(message);

        /*
         * Attempt 1:
         * Send keyboard input to the active field.
         */
        let typed =
            await this.typeUsingDriverKeys(
                expected
            );

        /*
         * Attempt 2:
         * Use UiAutomator2 mobile typing.
         */
        if (!typed) {
            typed =
                await this.typeUsingMobileType(
                    expected
                );
        }

        /*
         * Attempt 3:
         * Last field-level fallback.
         */
        if (!typed) {
            typed =
                await this.typeUsingAddValue(
                    expected
                );
        }

        const finalText =
            await this.getComposerText();

        if (
            !typed ||
            !finalText ||
            !finalText.includes(expected)
        ) {
            throw new Error(
                "The message could not be entered. " +
                `Expected "${expected}", but the ` +
                `composer contained ` +
                `"${finalText || "[empty]"}".`
            );
        }

        console.log(
            `Message entered successfully: ` +
            `"${finalText}"`
        );

        return true;
    }

    async findSentMessage(
        expected,
        timeout = 500
    ) {
        const xpathMessage =
            this.escapeXPath(expected);

        return this.findOptional(
            [
                `//*[not(` +
                    `self::android.widget.EditText` +
                    `) and contains(` +
                    `@text,${xpathMessage})]`,

                `//*[not(` +
                    `self::android.widget.EditText` +
                    `) and contains(` +
                    `@content-desc,${xpathMessage})]`
            ],
            timeout,
            `sent message '${expected}'`
        );
    }

    async wasMessageSent(expected) {
        const sentMessage =
            await this.findSentMessage(
                expected,
                500
            );

        if (sentMessage) {
            return true;
        }

        const currentText =
            await this.getComposerText();

        /*
         * A cleared composer is an acceptable
         * secondary confirmation while the message
         * bubble is rendering.
         */
        return (
            currentText !== null &&
            currentText.trim() === ""
        );
    }

    async waitForMessageSent(
        expected,
        timeout
    ) {
        try {
            await this.driver.waitUntil(
                async () =>
                    this.wasMessageSent(
                        expected
                    ),
                {
                    timeout,
                    interval: 350,

                    timeoutMsg:
                        "Message has not been sent yet."
                }
            );

            return true;
        } catch (_) {
            return false;
        }
    }

    async clickExactSendButton(expected) {
        let send =
            await this.findFirst(
                this.sendButton,
                {
                    timeout: 10000,

                    name:
                        "exact Send button " +
                        "beside composer"
                }
            );

        await send.waitForDisplayed({
            timeout: 10000
        });

        if (
            !(await send.isEnabled())
        ) {
            throw new Error(
                "The Send button is disabled."
            );
        }

        /*
         * First try the normal element command.
         */
        console.log(
            "Send attempt 1: element.click()"
        );

        try {
            await send.click();
        } catch (error) {
            console.log(
                "Send element.click() failed: " +
                error.message
            );
        }

        if (
            await this.waitForMessageSent(
                expected,
                2500
            )
        ) {
            return true;
        }

        /*
         * Flutter may rebuild the control after the
         * first click, so obtain a fresh reference.
         */
        send =
            await this.findFirst(
                this.sendButton,
                {
                    timeout: 5000,

                    name:
                        "Send button for " +
                        "coordinate tap"
                }
            );

        const location =
            await send.getLocation();

        const size =
            await send.getSize();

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
            `Send attempt 2: tapping at ` +
            `x=${x}, y=${y}`
        );

        await this.driver.execute(
            "mobile: clickGesture",
            {
                x,
                y
            }
        );

        if (
            await this.waitForMessageSent(
                expected,
                7000
            )
        ) {
            return true;
        }

        throw new Error(
            `Send was clicked, but "${expected}" ` +
            "remained in the composer and no " +
            "sent message appeared."
        );
    }

    /** Type, validate, and send a message, failing with useful diagnostics. */
    async sendMessage(message) {
        const expected =
            String(message);

        /*
         * Final protection in case the snackbar
         * remained during navigation.
         */
        await this.waitForBlockingBannerToDisappear(
            15000
        );

        await this.typeMessageLikeUser(
            expected
        );

        const beforeSend =
            await this.getComposerText();

        console.log(
            `Composer immediately before Send: ` +
            `"${beforeSend || "[empty]"}"`
        );

        if (
            !beforeSend ||
            !beforeSend.includes(expected)
        ) {
            throw new Error(
                "The message disappeared before " +
                "the Send button was clicked."
            );
        }

        console.log(
            `Sending Android message: ${expected}`
        );

        await this.clickExactSendButton(
            expected
        );

        console.log(
            `Android message sent: ${expected}`
        );

        return true;
    }
}

module.exports = ChatPage;
