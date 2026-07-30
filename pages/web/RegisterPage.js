const { By, until } = require("selenium-webdriver");

class RegisterPage {

    constructor(driver) {
        this.driver = driver;

        this.usernameInput = By.id("username");
        this.emailInput = By.id("email");
        this.passwordInput = By.id("password");
        this.createButton = By.id("register-submit");
    }

    async open() {
        await this.driver.get(
            "https://server.peafowl-eagle.ts.net/furgechat/register"
        );
    }

    async register(username, email, password) {

        // Wait for the page to load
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

        // Click using JavaScript (works well with Angular apps)
        await this.driver.executeScript(
            "document.getElementById('register-submit').click();"
        );

        console.log("Registration submitted");

        // Wait for redirect or success message
        await this.driver.sleep(3000);
    }
}

module.exports = RegisterPage;