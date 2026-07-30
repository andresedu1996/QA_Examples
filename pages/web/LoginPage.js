const { By, until } = require("selenium-webdriver");

class LoginPage {

    constructor(driver) {
        this.driver = driver;

        this.usernameInput = By.id("login-username");
        this.passwordInput = By.id("login-password");
        this.captcha = By.id("captcha");
        this.loginButton = By.id("login-submit");
    }


    async open() {
        await this.driver.get(
            "https://server.peafowl-eagle.ts.net/furgechat/login"
        );
    }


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

            // Angular friendly checkbox click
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


        // Real browser click
        await this.driver.actions({ bridge: true })
            .move({ origin: loginButton })
            .click()
            .perform();


        console.log("Login button clicked");


        await this.driver.sleep(5000);
    }
}


module.exports = LoginPage;