const BasePage = require("./BasePage");

/**
 * Android registration page object for the Flutter registration journey.
 * Selector lists run from stable accessibility locators to layout fallbacks.
 */
class RegisterPage extends BasePage {
    constructor(driver) {
        super(driver);

        /*
         * Exact registration link from the Login screen.
         */
        this.openRegisterLink = [
            "~No account? Register here",

            'android=new UiSelector()' +
                '.description("No account? Register here")',

            '//android.widget.Button[' +
                '@content-desc="No account? Register here"]',

            'android=new UiSelector()' +
                '.descriptionContains("Register")' +
                '.clickable(true)'
        ];

        // Resource ID and accessibility labels are preferred before the input
        // position fallback used when Flutter omits native metadata.
        this.emailInput = [
            'android=new UiSelector()' +
                '.resourceIdMatches("(?i).*email.*")',

            'android=new UiSelector()' +
                '.descriptionContains("Email")',

            'android=new UiSelector()' +
                '.descriptionContains("email")',

            '(//android.widget.EditText)[1]'
        ];

        this.passwordInput = [
            'android=new UiSelector()' +
                '.resourceIdMatches("(?i).*password.*")',

            'android=new UiSelector()' +
                '.descriptionContains("Password")',

            'android=new UiSelector()' +
                '.descriptionContains("password")',

            '//android.widget.EditText[@password="true"]',

            'android=new UiSelector()' +
                '.className("android.widget.EditText")' +
                '.instance(1)',

            '(//android.widget.EditText)[2]'
        ];

        this.submitButton = [
            "~Register Account",

            'android=new UiSelector()' +
                '.className("android.widget.Button")' +
                '.description("Register Account")',

            'android=new UiSelector()' +
                '.description("Register Account")' +
                '.clickable(true)',

            '//android.widget.Button[' +
                '@content-desc="Register Account"]'
        ];

        this.successMarkers = [
            'android=new UiSelector()' +
                '.descriptionContains("success")',

            'android=new UiSelector()' +
                '.descriptionContains("registered")',

            'android=new UiSelector()' +
                '.descriptionContains("created")',

            'android=new UiSelector()' +
                '.textContains("success")',

            'android=new UiSelector()' +
                '.textContains("registered")',

            'android=new UiSelector()' +
                '.textContains("created")',

            '//*[contains(@content-desc,"success") or ' +
                'contains(@content-desc,"registered") or ' +
                'contains(@content-desc,"created") or ' +
                'contains(@text,"success") or ' +
                'contains(@text,"registered") or ' +
                'contains(@text,"created")]'
        ];

        this.loginScreenMarkers = [
            "~QA Core: Login",

            'android=new UiSelector()' +
                '.description("QA Core: Login")',

            '//*[@content-desc="QA Core: Login"]',

            '//android.widget.EditText[' +
                '@hint="Username (use: admin)"]'
        ];
    }

    /** Non-throwing state check to support noReset test runs. */
    async isRegistrationScreenDisplayed(
        timeout = 1200
    ) {
        return Boolean(
            await this.findOptional(
                this.submitButton,
                timeout,
                "Register Account button"
            )
        );
    }

    async isLoginScreenDisplayed(
        timeout = 1200
    ) {
        return Boolean(
            await this.findOptional(
                this.loginScreenMarkers,
                timeout,
                "QA Core Login screen"
            )
        );
    }

    /** Open registration from Login, unless it is already the current screen. */
    async open() {
        /*
         * This also supports noReset=true when the
         * application may already be on registration.
         */
        if (
            await this.isRegistrationScreenDisplayed()
        ) {
            console.log(
                "Android registration screen is already open"
            );

            return true;
        }

        await this.tap(
            this.openRegisterLink,
            "No account? Register here button",
            15000
        );

        await this.findFirst(
            this.submitButton,
            {
                timeout: 10000,
                name:
                    "Register Account button"
            }
        );

        await this.findFirst(
            this.emailInput,
            {
                timeout: 10000,
                name:
                    "registration email field"
            }
        );

        await this.findFirst(
            this.passwordInput,
            {
                timeout: 10000,
                name:
                    "registration password field"
            }
        );

        console.log(
            "Android registration screen opened"
        );

        return true;
    }

    /** Use a coordinate tap for controls whose Flutter callback ignores click(). */
    async tapElementCenter(
        element,
        name
    ) {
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

    /** Submit registration and observe accessible confirmation when available. */
    async register(
        email,
        password
    ) {
        await this.setText(
            this.emailInput,
            email,
            "registration email field"
        );

        await this.setText(
            this.passwordInput,
            password,
            "registration password field"
        );

        await this.hideKeyboard();

        /*
         * Wait for Flutter to resize the screen after
         * dismissing the software keyboard.
         */
        await this.driver.pause(700);

        const submit =
            await this.findFirst(
                this.submitButton,
                {
                    timeout: 15000,
                    name:
                        "Register Account button"
                }
            );

        await submit.waitForDisplayed({
            timeout: 10000
        });

        const enabled =
            await submit.isEnabled();

        console.log(
            `Register Account button enabled: ${enabled}`
        );

        if (!enabled) {
            throw new Error(
                "The Register Account button is disabled. " +
                "Verify that the email and password are valid."
            );
        }

        console.log(
            `Submitting registration for: ${email}`
        );

        /*
         * Use the physical center of the button because
         * Flutter sometimes accepts element.click()
         * without running its callback.
         */
        await this.tapElementCenter(
            submit,
            "Register Account button"
        );

        await this.driver.pause(4000);

        const successMarker =
            await this.findOptional(
                this.successMarkers,
                2500,
                "registration success marker"
            );

        const returnedToLogin =
            await this.isLoginScreenDisplayed(
                2500
            );

        if (successMarker) {
            console.log(
                "Registration success marker detected"
            );
        } else if (returnedToLogin) {
            console.log(
                "Registration completed and app returned to Login"
            );
        } else {
            /*
             * Some Flutter screens do not expose a
             * confirmation message to Appium.
             */
            console.log(
                "Registration was submitted, but no " +
                "accessible success marker was exposed"
            );
        }

        console.log(
            `Registration submitted for: ${email}`
        );

        return true;
    }
}

module.exports = RegisterPage;
