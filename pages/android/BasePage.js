class BasePage {
    constructor(driver) {
        this.driver = driver;
    }

    async findFirst(selectors, options = {}) {
        const {
            timeout = 15000,
            interval = 400,
            name = "mobile element",
            requireDisplayed = true
        } = options;

        const selectorList = Array.isArray(selectors)
            ? selectors
            : [selectors];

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

    async hideKeyboard() {
        try {
            if (await this.driver.isKeyboardShown()) {
                await this.driver.hideKeyboard();
            }
        } catch (_) {
            // A hidden keyboard is not a test failure.
        }
    }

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