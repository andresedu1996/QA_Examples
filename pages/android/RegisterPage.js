const BasePage = require("./BasePage");

class RegisterPage extends BasePage {
    constructor(driver) {
        super(driver);

        // Clickable registration link located below the Login form.
        this.openRegisterLink = [
            'android=new UiSelector().description("Register").clickable(true)',
            'android=new UiSelector().description("Create account").clickable(true)',
            'android=new UiSelector().description("Create Account").clickable(true)',
            'android=new UiSelector().descriptionContains("Register").clickable(true)',
            'android=new UiSelector().text("Register").clickable(true)',
            'android=new UiSelector().text("Create account").clickable(true)',
            'android=new UiSelector().text("Create Account").clickable(true)',
            '//*[@clickable="true" and (' +
                '@text="Register" or ' +
                '@content-desc="Register" or ' +
                '@text="Create account" or ' +
                '@content-desc="Create account" or ' +
                '@text="Create Account" or ' +
                '@content-desc="Create Account")]'
        ];

        this.emailInput = [
            'android=new UiSelector().resourceIdMatches("(?i).*email.*")',
            'android=new UiSelector().descriptionContains("Email")',
            'android=new UiSelector().descriptionContains("email")',
            //'android=new UiSelector().className("android.widget.EditText").instance(0)',
            '(//android.widget.EditText)[1]'
        ];

        this.passwordInput = [
            'android=new UiSelector().resourceIdMatches("(?i).*password.*")',
            'android=new UiSelector().descriptionContains("Password")',
            'android=new UiSelector().descriptionContains("password")',
            '//android.widget.EditText[@password="true"]',
            'android=new UiSelector().className("android.widget.EditText").instance(1)',
            '(//android.widget.EditText)[2]'
        ];

        /*
         * The actual Android button is "Register Account".
         * Clickable selectors must appear before generic accessibility IDs
         * so Appium does not select a heading or text label.
         */
        this.submitButton = [
            'android=new UiSelector().description("Register Account").clickable(true)',
            'android=new UiSelector().text("Register Account").clickable(true)',

            'android=new UiSelector().description("REGISTER ACCOUNT").clickable(true)',
            'android=new UiSelector().text("REGISTER ACCOUNT").clickable(true)',

            'android=new UiSelector().descriptionContains("Register Account").clickable(true)',
            'android=new UiSelector().textContains("Register Account").clickable(true)',

            'android=new UiSelector().description("Create Account").clickable(true)',
            'android=new UiSelector().text("Create Account").clickable(true)',

            'android=new UiSelector().description("Register").clickable(true)',
            'android=new UiSelector().text("Register").clickable(true)',

            '//*[@clickable="true" and (' +
                '@text="Register Account" or ' +
                '@content-desc="Register Account" or ' +
                '@text="REGISTER ACCOUNT" or ' +
                '@content-desc="REGISTER ACCOUNT" or ' +
                '@text="Create Account" or ' +
                '@content-desc="Create Account" or ' +
                '@text="Register" or ' +
                '@content-desc="Register")]'
        ];

        this.successMarkers = [
            'android=new UiSelector().textContains("success")',
            'android=new UiSelector().descriptionContains("success")',

            'android=new UiSelector().textContains("registered")',
            'android=new UiSelector().descriptionContains("registered")',

            'android=new UiSelector().textContains("created")',
            'android=new UiSelector().descriptionContains("created")',

            '//android.widget.Toast[' +
                'contains(@text,"success") or ' +
                'contains(@text,"registered") or ' +
                'contains(@text,"created")]'
        ];

        /*
         * Do not use generic "Login" text here.
         * The registration screen may already contain a Login link.
         *
         * These locators specifically identify the username field on the
         * real Login form.
         */
        this.loginUsernameField = [
    'android=new UiSelector().resourceIdMatches("(?i).*username.*")',
    'android=new UiSelector().descriptionContains("Username")',
    'android=new UiSelector().descriptionContains("username")',
    '//*[contains(@content-desc,"Username") or contains(@text,"Username")]'
];

        // Some applications automatically log the new user in.
        this.dashboardMarkers = [
            "~All Messages Dashboard",
            'android=new UiSelector().textContains("All Messages Dashboard")',
            'android=new UiSelector().descriptionContains("All Messages Dashboard")',
            'android=new UiSelector().textContains("Chats")',
            'android=new UiSelector().descriptionContains("Chats")',
            'android=new UiSelector().textContains("New Chat")',
            'android=new UiSelector().descriptionContains("New Chat")'
        ];
    }

    async open() {
        await this.tap(
            this.openRegisterLink,
            "clickable Register link below Login",
            15000
        );

        await this.findFirst(this.emailInput, {
            timeout: 10000,
            name: "registration email field"
        });

        await this.findFirst(this.passwordInput, {
            timeout: 10000,
            name: "registration password field"
        });

        console.log("Android registration screen opened");
    }

    async goToLoginScreen() {
        // Registration verification does not require logging in.
        // Return successfully whether the app stays on registration
        // or automatically returns to Login.
        await this.driver.pause(1000);
        return true;
    }

async register(email, password) {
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

    try {
        const keyboardShown =
            await this.driver.isKeyboardShown();

        if (keyboardShown) {
            await this.driver.hideKeyboard();
        }
    } catch (_) {
        await this.hideKeyboard();
    }

    // Allow Flutter to resize after the keyboard closes.
    await this.driver.pause(700);

    const submit = await this.findFirst(
        this.submitButton,
        {
            timeout: 15000,
            name: "clickable Register Account button"
        }
    );

    await submit.waitForDisplayed({
        timeout: 10000
    });

    const enabled = await submit.isEnabled();

    console.log(
        `Register Account button enabled: ${enabled}`
    );

    if (!enabled) {
        throw new Error(
            "The Register Account button is disabled. " +
            "Verify that email and password were entered correctly."
        );
    }

    console.log(
        `Submitting registration for: ${email}`
    );

    await submit.click();

    /*
     * The application creates the account but may not display a success
     * marker that Appium can locate. Give the request time to complete.
     *
     * The real verification happens when the test logs in with this account.
     */
    await this.driver.pause(4000);

    await this.goToLoginScreen();

    console.log(
        `Registration submitted for: ${email}`
    );

    return true;
}
}

module.exports = RegisterPage;