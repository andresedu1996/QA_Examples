const fs = require("fs");
const path = require("path");
const BasePage = require("./BasePage");

/**
 * Android login page object. It handles Flutter fields that may be rebuilt
 * during input and records evidence when authentication cannot complete.
 */
class LoginPage extends BasePage {
    constructor(driver) {
        super(driver);

        this.loginScreenTitle = [
            "~QA Core: Login",
            'android=new UiSelector().description("QA Core: Login")',
            '//*[@content-desc="QA Core: Login"]'
        ];

        // Prefer the UI hint; positional selectors are compatibility fallbacks.
        this.usernameInput = [
            '//android.widget.EditText[@hint="Username (use: admin)"]',
            'android=new UiSelector().className("android.widget.EditText").instance(0)',
            '(//android.widget.EditText)[1]'
        ];

        this.passwordInput = [
            '//android.widget.EditText[@hint="Password (use: password123)"]',
            '//android.widget.EditText[@password="true"]',
            'android=new UiSelector().className("android.widget.EditText").instance(1)',
            '(//android.widget.EditText)[2]'
        ];

        this.loginButton = [
            '//android.widget.Button[@content-desc="Login"]',
            'android=new UiSelector().className("android.widget.Button").description("Login")',
            "~Login"
        ];

        this.dashboardMarkers = [
            "~All Messages Dashboard",
            'android=new UiSelector().description("All Messages Dashboard")',
            '//*[@content-desc="All Messages Dashboard"]'
        ];
    }

    /** Non-throwing authentication-state check for reusable test setup. */
    async isDashboardDisplayed(timeout = 1200) {
        return Boolean(
            await this.findOptional(
                this.dashboardMarkers,
                timeout,
                "All Messages Dashboard"
            )
        );
    }

    async isLoginDisplayed(timeout = 1200) {
        return Boolean(
            await this.findOptional(
                this.loginScreenTitle,
                timeout,
                "QA Core Login screen"
            )
        );
    }

    /** Read a visible native-field value from the attributes Appium exposes. */
    async getPlainTextValue(element) {
        for (const attribute of ["text", "value"]) {
            try {
                const value = await element.getAttribute(attribute);
                if (value) return String(value).trim();
            } catch (_) {}
        }

        try {
            return String(await element.getText()).trim();
        } catch (_) {
            return "";
        }
    }

    /**
     * Replace a field's contents and reacquire it after clearing because
     * Flutter can recreate the underlying EditText.
     */
    async replaceField(selectors, value, name, verifyPlainText = false) {
        let field = await this.findFirst(selectors, {
            timeout: 15000,
            name
        });

        await field.click();
        await this.driver.pause(200);

        try {
            await field.clearValue();
        } catch (_) {
            // The login fields normally begin empty.
        }

        // Flutter can rebuild the native EditText after clearValue().
        field = await this.findFirst(selectors, {
            timeout: 10000,
            name
        });

        await field.click();
        await field.setValue(String(value));
        await this.driver.pause(350);

        if (verifyPlainText) {
            field = await this.findFirst(selectors, {
                timeout: 10000,
                name
            });

            const actualValue = await this.getPlainTextValue(field);

            console.log(
                `${name} contains: "${actualValue || "[empty]"}"`
            );

            if (actualValue !== String(value)) {
                throw new Error(
                    `${name} was not populated correctly. ` +
                    `Expected "${value}", but found ` +
                    `"${actualValue || "empty"}".`
                );
            }
        } else {
            // Secure Android fields may expose bullets or an empty value.
            // Do not compare a password field with its unmasked text.
            console.log(`${name} populated`);
        }
    }

    /** Dismiss the IME, using Android Back only if the standard command fails. */
    async dismissKeyboard() {
        try {
            if (await this.driver.isKeyboardShown()) {
                await this.driver.hideKeyboard();
            }
        } catch (_) {}

        await this.driver.pause(500);

        // Android Back is a safe fallback if Flutter keeps the IME open.
        try {
            if (await this.driver.isKeyboardShown()) {
                await this.driver.pressKeyCode(4);
                await this.driver.pause(500);
            }
        } catch (_) {}
    }

    /** Tap Login at its center; this bypasses unreliable Flutter element clicks. */
    async tapLoginButton() {
    const button =
        await this.findFirst(
            this.loginButton,
            {
                timeout: 10000,
                name: "Android Login button"
            }
        );

    if (!(await button.isDisplayed())) {
        throw new Error(
            "The Android Login button is not displayed."
        );
    }

    if (!(await button.isEnabled())) {
        throw new Error(
            "The Android Login button is disabled."
        );
    }

    /*
     * getRect() is not available in the installed
     * WebdriverIO element API.
     */
    const location =
        await button.getLocation();

    const size =
        await button.getSize();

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
        `Tapping Login at x=${x}, y=${y}`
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

    /** Save screenshot and UI XML beside other Android test evidence. */
    async saveLoginFailureArtifacts() {
        const directory = path.resolve(
            __dirname,
            "../../screenshots/android"
        );

        fs.mkdirSync(directory, { recursive: true });

        const stamp = Date.now();

        try {
            await this.driver.saveScreenshot(
                path.join(directory, `login-failure-${stamp}.png`)
            );
        } catch (_) {}

        try {
            fs.writeFileSync(
                path.join(directory, `login-failure-${stamp}.xml`),
                await this.driver.getPageSource(),
                "utf8"
            );
        } catch (_) {}
    }

    /**
     * Authenticate with the supplied credentials and wait for the dashboard.
     * One retry is intentional: it covers a missed physical tap, not bad data.
     */
    async login(username = "admin", password = "password123") {
        if (await this.isDashboardDisplayed()) {
            console.log("Android session is already authenticated");
            return true;
        }

        await this.findFirst(this.loginScreenTitle, {
            timeout: 15000,
            name: "QA Core Login screen"
        });

        await this.replaceField(
            this.usernameInput,
            username,
            "Android username field",
            true
        );

        await this.replaceField(
            this.passwordInput,
            password,
            "Android password field",
            false
        );

        await this.dismissKeyboard();
        await this.driver.pause(500);

        await this.tapLoginButton();

        let dashboard = await this.findOptional(
            this.dashboardMarkers,
            7000,
            "All Messages Dashboard after Login"
        );

        // Retry the physical tap once only if the Login page is still visible.
        if (!dashboard && await this.isLoginDisplayed(700)) {
            console.log("Login screen still visible; retrying tap once");
            await this.tapLoginButton();

            dashboard = await this.findOptional(
                this.dashboardMarkers,
                15000,
                "All Messages Dashboard after Login retry"
            );
        }

        if (!dashboard) {
            await this.saveLoginFailureArtifacts();

            throw new Error(
                "Credentials were entered and Login was tapped, but " +
                "All Messages Dashboard did not open."
            );
        }

        console.log(`Android login successful: ${username}`);
        return true;
    }

    // Kept only for compatibility with older tests.
    async loginWithNewAccount(email, password) {
        return this.login(email, password);
    }
}

module.exports = LoginPage;
