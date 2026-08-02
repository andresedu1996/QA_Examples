/**
 * Shared Android page-object helpers.
 *
 * Keep page-specific locators and workflows in child page objects; this class
 * centralizes the WebdriverIO/Appium behavior reused across the suite.
 */
class BasePage {
    /**
     * Initialize the base page with the provided driver.
     * @param {object} driver - WebDriver instance for the Android app.
     */
    constructor(driver) {
        this.driver = driver;
    }

    /**
     * Find the first matching element from one or more selectors.
     * Supports fallback locators and optional display checks.
     * @param {string|string[]} selectors - A selector or array of selectors.
     * @param {object} [options={}] - Options for waiting and visibility.
     * @param {number} [options.timeout=15000] - Maximum wait time in milliseconds.
     * @param {number} [options.interval=400] - Polling interval in milliseconds.
     * @param {string} [options.name="mobile element"] - Friendly name for error messages.
     * @param {boolean} [options.requireDisplayed=true] - Whether the element must be displayed.
     * @returns {Promise<object>} The first matching element.
     */
    async findFirst(selectors, options = {}) {
        const {
            timeout = 15000,
            interval = 400,
            name = "mobile element",
            requireDisplayed = true
        } = options;

        // Normalize a single selector so callers can supply fallback locators
        // in priority order without changing the lookup logic below.
        const selectorList = Array.isArray(selectors)
            ? selectors
            : [selectors];

        // `waitUntil` returns a boolean, so preserve the match to return once
        // the polling condition succeeds.
        let foundElement;

        await this.driver.waitUntil(
            async () => {
                for (const selector of selectorList) {
                    try {
                        const element =
                            await this.driver.$(selector);

                        if (!(await element.isExisting())) {
                            continue;
                        }

                        if (
                            requireDisplayed &&
                            !(await element.isDisplayed())
                        ) {
                            continue;
                        }

                        foundElement = element;
                        return true;
                    } catch (_) {
                        // Try the next fallback locator.
                    }
                }

                return false;
            },
            {
                timeout,
                interval,
                timeoutMsg:
                    `Could not find ${name}. Tried: ` +
                    selectorList.join(" | ")
            }
        );

        return foundElement;
    }

    /**
     * Attempt to find an optional element without failing if it is absent.
     * @param {string|string[]} selectors - A selector or array of selectors.
     * @param {number} [timeout=2500] - Maximum wait time in milliseconds.
     * @param {string} [name="optional element"] - Friendly name for error messages.
     * @returns {Promise<object|null>} The found element or null.
     */
    async findOptional(
        selectors,
        timeout = 2500,
        name = "optional element"
    ) {
        try {
            return await this.findFirst(selectors, {
                timeout,
                name
            });
        } catch (_) {
            return null;
        }
    }

    /**
     * Tap an element located by one or more selectors.
     * @param {string|string[]} selectors - A selector or array of selectors.
     * @param {string} [name="element"] - Friendly name for error messages.
     * @param {number} [timeout=15000] - Maximum wait time in milliseconds.
     * @returns {Promise<object>} The tapped element.
     */
    async tap(
        selectors,
        name = "element",
        timeout = 15000
    ) {
        const element = await this.findFirst(selectors, {
            timeout,
            name
        });

        await element.click();

        return element;
    }

    /**
     * Locate a field, clear its value when supported, and enter text.
     * @param {string|string[]} selectors - A selector or array of selectors.
     * @param {string|number} value - The text to set on the field.
     * @param {string} [name="text field"] - Friendly name for error messages.
     * @param {number} [timeout=15000] - Maximum wait time in milliseconds.
     * @returns {Promise<object>} The element with the entered text.
     */
    async setText(
        selectors,
        value,
        name = "text field",
        timeout = 15000
    ) {
        const element = await this.findFirst(selectors, {
            timeout,
            name
        });

        await element.click();

        try {
            await element.clearValue();
        } catch (_) {
            // Flutter may not consistently support clearValue.
        }

        await element.setValue(String(value));

        return element;
    }

    /**
     * Hide the on-screen keyboard if it is currently visible.
     * @returns {Promise<void>}
     */
    async hideKeyboard() {
        try {
            if (await this.driver.isKeyboardShown()) {
                await this.driver.hideKeyboard();
            }
        } catch (_) {
            // A hidden keyboard is not a test failure.
        }
    }

    /**
     * Get a meaningful label for an element.
     * Tries visible text first, then fallback attributes.
     * @param {object} element - The element to inspect.
     * @returns {Promise<string>} The best available label.
     */
    async getLabel(element) {
        const values = [];

        try {
            values.push(await element.getText());
        } catch (_) {}

        for (const attribute of [
            "text",
            "content-desc",
            "resource-id"
        ]) {
            try {
                values.push(
                    await element.getAttribute(attribute)
                );
            } catch (_) {}
        }

        return (
            values
                .filter(Boolean)
                .map(value => String(value).trim())
                .find(Boolean) || ""
        );
    }

    /**
     * Check whether the UI contains the given text.
     * Uses Android selectors and an XPath fallback.
     * @param {string} text - Text to search for.
     * @param {number} [timeout=3000] - Maximum wait time in milliseconds.
     * @returns {Promise<boolean>} True when the text is present.
     */
    async containsText(
        text,
        timeout = 3000
    ) {
        const escaped = String(text)
            .replace(/\\/g, "\\\\")
            .replace(/"/g, '\\"');

        const selectors = [
            `android=new UiSelector().textContains("${escaped}")`,
            `android=new UiSelector().descriptionContains("${escaped}")`,
            `//*[contains(@text,"${escaped}") or contains(@content-desc,"${escaped}")]`
        ];

        return Boolean(
            await this.findOptional(
                selectors,
                timeout,
                `text '${text}'`
            )
        );
    }
}

module.exports = BasePage;
