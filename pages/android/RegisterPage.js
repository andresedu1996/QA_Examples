const BasePage = require("./BasePage");

class RegisterPage extends BasePage {
    constructor(driver) {
        super(driver);

        // Link displayed below the Login form.
        this.openRegisterLink = [
            "~Register",
            "~Create account",
            "~Sign Up",
            'android=new UiSelector().text("Register")',
            'android=new UiSelector().text("Create account")',
            'android=new UiSelector().text("Sign Up")',
            'android=new UiSelector().textContains("Register")',
            'android=new UiSelector().descriptionContains("Register")',
            '//*[contains(@text,"Register") or contains(@content-desc,"Register") or contains(@text,"Create account") or contains(@content-desc,"Create account") or contains(@text,"Sign Up") or contains(@content-desc,"Sign Up")]'
        ];

        // The Android registration form only has Email and Password.
        this.emailInput = [
            'android=new UiSelector().resourceIdMatches("(?i).*email.*")',
            'android=new UiSelector().descriptionContains("Email")',
            'android=new UiSelector().descriptionContains("email")',
            'android=new UiSelector().className("android.widget.EditText").instance(0)',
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

        this.submitButton = [
            "~Register",
            "~Create account",
            "~Create Account",
            "~Sign Up",
            'android=new UiSelector().text("Register")',
            'android=new UiSelector().text("Create account")',
            'android=new UiSelector().text("Create Account")',
            'android=new UiSelector().text("Sign Up")',
            'android=new UiSelector().description("Register")',
            'android=new UiSelector().description("Create account")',
            '//*[@clickable="true" and (@text="Register" or @content-desc="Register" or @text="Create account" or @content-desc="Create account" or @text="Create Account" or @content-desc="Create Account" or @text="Sign Up" or @content-desc="Sign Up")]'
        ];

        // A successful registration may show a message or return to Login.
        this.successMarkers = [
            'android=new UiSelector().textContains("success")',
            'android=new UiSelector().descriptionContains("success")',
            'android=new UiSelector().textContains("registered")',
            'android=new UiSelector().descriptionContains("registered")',
            'android=new UiSelector().textContains("created")',
            'android=new UiSelector().descriptionContains("created")',
            '//android.widget.Toast[contains(@text,"success") or contains(@text,"registered") or contains(@text,"created")]'
        ];

        this.loginScreenMarkers = [
            "~Login",
            'android=new UiSelector().text("Login")',
            'android=new UiSelector().description("Login")',
            'android=new UiSelector().descriptionContains("Username")',
            'android=new UiSelector().resourceIdMatches("(?i).*username.*")',
            '//*[(@text="Login" or @content-desc="Login") and @clickable="true"]'
        ];
    }

    async open() {
        // The app starts on Login; tap the registration link below its fields.
        await this.tap(
            this.openRegisterLink,
            "Register link below the Login form",
            15000
        );

        await this.findFirst(this.emailInput, {
            timeout: 10000,
            name: "registration email field"
        });

        console.log("Android registration screen opened");
    }

    async register(email, password) {
        await this.setText(this.emailInput, email, "registration email");
        await this.setText(
            this.passwordInput,
            password,
            "registration password"
        );

        await this.hideKeyboard();

        const submit = await this.findFirst(this.submitButton, {
            timeout: 10000,
            name: "registration submit button"
        });

        // Use a WebDriver pointer action because Flutter buttons can require
        // a genuine pointer event rather than a JavaScript-style click.
        try {
            await this.driver
                .action("pointer", { parameters: { pointerType: "touch" } })
                .move({ origin: submit })
                .down()
                .pause(100)
                .up()
                .perform();
        } catch (_) {
            await submit.click();
        }

        const completed = await this.driver.waitUntil(
            async () => {
                const successMessage = await this.findOptional(
                    this.successMarkers,
                    800,
                    "registration success message"
                );

                if (successMessage) {
                    return true;
                }

                const loginScreen = await this.findOptional(
                    this.loginScreenMarkers,
                    800,
                    "Login screen after registration"
                );

                return Boolean(loginScreen);
            },
            {
                timeout: 15000,
                interval: 500,
                timeoutMsg:
                    "Registration was submitted, but no success message or Login screen appeared."
            }
        );

        console.log(`Android registration successful: ${email}`);
        return completed;
    }
}

module.exports = RegisterPage;
