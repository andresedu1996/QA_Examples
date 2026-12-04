const { webUrl } = require("../../config/web.config");
const { By, until } = require("selenium-webdriver");

/**
 * Selenium page object for the web login form. Angular controls need native
 * events and a real pointer click for their validation handlers to run.
 */
class LoginPage {

    /** @param {import("selenium-webdriver").WebDriver} driver - Browser session. */
    constructor(driver) {
        this.driver = driver;

        this.usernameInput = By.id("login-username");
        this.passwordInput = By.id("login-password");
        this.captcha = By.id("captcha");
        this.loginButton = By.id("login-submit");
    }


    /** Navigate directly to Login; callers can then use login(). */
    async open() {
        await this.driver.get(
            webUrl("login")
        );
    }


    /**
     * Complete the web login form, including the required CAPTCHA checkbox.
     * @param {string} username
     * @param {string} password
     */
    async login(username, password) {

        // ==========================
        // Username
        // ==========================

        const usernameField = await this.driver.wait(
            until.elementLocated(this.usernameInput),
            10000
        );

        await this.driver.wait(
            until.elementIsVisible(usernameField),
            10000
        );

        await usernameField.clear();
        await usernameField.sendKeys(username);


        // ==========================
        // Password
        // ==========================

        const passwordField = await this.driver.wait(
            until.elementLocated(this.passwordInput),
            10000
        );

        await passwordField.clear();
        await passwordField.sendKeys(password);


        // Allow Angular to update values
        await this.driver.sleep(1000);


        console.log(
            "Username value:",
            await usernameField.getAttribute("value")
        );

        console.log(
            "Password length:",
            (await passwordField.getAttribute("value")).length
        );


        // ==========================
        // Captcha checkbox
        // ==========================

        const checkbox = await this.driver.wait(
            until.elementLocated(this.captcha),
            10000
        );


        console.log(
            "Captcha before:",
            await checkbox.isSelected()
        );


        if (!(await checkbox.isSelected())) {

            // Dispatch input/change because Angular does not reliably detect a
            // JavaScript checkbox click by itself.
            await this.driver.executeScript(`
                const checkbox = arguments[0];

                checkbox.click();

                checkbox.dispatchEvent(
                    new Event('input', {
                        bubbles: true
                    })
                );

                checkbox.dispatchEvent(
                    new Event('change', {
                        bubbles: true
                    })
                );

            `, checkbox);


            await this.driver.sleep(1000);
        }


        console.log(
            "Captcha after:",
            await checkbox.isSelected()
        );


        // ==========================
        // Login button
        // ==========================

        const loginButton = await this.driver.wait(
            until.elementLocated(this.loginButton),
            10000
        );


        await this.driver.wait(
            until.elementIsVisible(loginButton),
            10000
        );


        console.log(
            "Login button enabled:",
            await loginButton.isEnabled()
        );


        // Wait for Angular validation
        await this.driver.wait(
            async () => {
                return await loginButton.isEnabled();
            },
            10000,
            "Login button did not become enabled"
        );


        // Pointer click mirrors user interaction and triggers Angular handlers.
        await this.driver.actions({ bridge: true })
            .move({ origin: loginButton })
            .click()
            .perform();


        console.log("Login button clicked");


        await this.driver.sleep(5000);
    }
}


module.exports = LoginPage;
