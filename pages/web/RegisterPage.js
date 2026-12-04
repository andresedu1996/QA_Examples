const { webUrl } = require("../../config/web.config");
const { By, until } = require("selenium-webdriver");

/**
 * Selenium page object for the web account-registration form.
 * It keeps application-specific selectors and waits out of individual tests.
 */
class RegisterPage {

    /** @param {import("selenium-webdriver").WebDriver} driver - Browser session. */
    constructor(driver) {
        this.driver = driver;

        this.usernameInput = By.id("username");
        this.emailInput = By.id("email");
        this.passwordInput = By.id("password");
        this.createButton = By.id("register-submit");
    }

    /** Navigate directly to the registration route. */
    async open() {
        await this.driver.get(
            webUrl("register")
        );
    }

    /**
     * Populate the registration form and submit it through Angular's button.
     * @param {string} username
     * @param {string} email
     * @param {string} password
     */
    async register(username, email, password) {

        // The username field is the page-ready marker for this form.
        const usernameField = await this.driver.wait(
            until.elementLocated(this.usernameInput),
            10000
        );

        await this.driver.wait(
            until.elementIsVisible(usernameField),
            10000
        );

        // Fill username
        await usernameField.clear();
        await usernameField.sendKeys(username);

        // Fill email
        const emailField = await this.driver.findElement(this.emailInput);
        await emailField.clear();
        await emailField.sendKeys(email);

        // Fill password
        const passwordField = await this.driver.findElement(this.passwordInput);
        await passwordField.clear();
        await passwordField.sendKeys(password);

        // Find Create Account button
        const button = await this.driver.wait(
            until.elementLocated(this.createButton),
            10000
        );

        await this.driver.wait(
            until.elementIsVisible(button),
            10000
        );

        console.log("Button enabled:", await button.isEnabled());

        // This explicit DOM click is retained because it reliably reaches the
        // Angular submit handler for the current application version.
        await this.driver.executeScript(
            "document.getElementById('register-submit').click();"
        );

        console.log("Registration submitted");

        // Wait for redirect or success message
        await this.driver.sleep(3000);
    }
}

module.exports = RegisterPage;
